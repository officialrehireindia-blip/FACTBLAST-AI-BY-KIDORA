import { GoogleGenAI, Type } from "@google/genai";
import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize GoogleGenAI SDK server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// JSON Schema for Quiz Generation (exactly 5 questions)
const generateSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      q: {
        type: Type.STRING,
        description: "The specific school quiz question, CBSE-aligned. Must end with a question mark."
      },
      answer: {
        type: Type.STRING,
        description: "The correct answer in 1-2 simple educational sentences."
      },
      hint: {
        type: Type.STRING,
        description: "A subtle hint or clue for the student that guides them without giving away the answer keywords."
      }
    },
    required: ["q", "answer", "hint"]
  }
};

// JSON Schema for Answer Evaluation
const evaluateSchema = {
  type: Type.OBJECT,
  properties: {
    verdict: {
      type: Type.STRING,
      description: "Must be exactly 'correct', 'partial' or 'wrong'."
    },
    score: {
      type: Type.NUMBER,
      description: "Awarded score. Must be exactly 1 (for correct), 0.5 (for partial) or 0 (for wrong)."
    },
    explanation: {
      type: Type.STRING,
      description: "Why the student's answer is right, partially right, or wrong, explained in simple supporting language (Class 8 standard, 2-3 sentences)."
    },
    example: {
      type: Type.STRING,
      description: "A real-world example or easy analogy based on daily Indian life (e.g., cricket, railways, festival foods, school assemblies, local markets) to make the academic concept memorable."
    },
    encouragement: {
      type: Type.STRING,
      description: "One short motivating, empathetic line for the student to keep learning."
    }
  },
  required: ["verdict", "score", "explanation", "example", "encouragement"]
};

// Handle both standard JSON bodies and raw text requests for automated testers/modes
app.use(express.json());
app.use(express.text({ type: '*/*' }));

// Helper to extract message content from various request formats (JSON, text)
function parseInputMessage(req: express.Request): string {
  if (typeof req.body === "string") {
    return req.body;
  }
  if (req.body && typeof req.body === "object") {
    return req.body.message || req.body.prompt || req.body.text || JSON.stringify(req.body);
  }
  return "";
}

// Universal API endpoints to handle direct string queries in requested modes
app.post(["/api", "/api/message"], async (req, res) => {
  try {
    const rawMessage = parseInputMessage(req);
    console.log("Raw API request received:", rawMessage);

    if (!rawMessage || rawMessage.trim() === "") {
      return res.status(400).json({ error: "Empty or invalid system payload" });
    }

    const generateMatch = rawMessage.match(/GENERATE\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|\s*([^|]+)/i);
    const evaluateMatch = rawMessage.match(/EVALUATE\s*\|\s*([^|]+)\s*\|\s*([^|]+)\s*\|\s*([^|]+)/i);

    if (generateMatch) {
      const topic = generateMatch[1].trim();
      const classLevel = generateMatch[2].trim();
      const difficulty = generateMatch[3].trim().toLowerCase();

      let difficultyDesc = "factual recall (simple recall of facts, dates, definitions)";
      if (difficulty === "medium") {
        difficultyDesc = "understanding (demonstrating comprehension, explaining concepts)";
      } else if (difficulty === "hard") {
        difficultyDesc = "application/analysis (applying concepts, reasoning, analysis)";
      }

      const prompt = `GENERATE | ${topic} | ${classLevel} | ${difficulty}`;
      const systemInstruction = `You are FactBlast, an AI-powered educational quiz host for Indian school students (Classes 3–12).
Generate exactly 5 questions. Make them specific, interesting, and CBSE-aligned.
Difficulty levels definitions:
- easy: factual recall
- medium: understanding
- hard: application/analysis
Current target: Topic is "${topic}", Class level is "${classLevel}", Difficulty level is "${difficulty}" (${difficultyDesc}).
Keep language simplified (Class 8 reading level). Respond with ONLY a valid JSON array matching the requested schema. No explanation, no markdown, no backticks.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: generateSchema,
        },
      });

      const responseText = response.text || "[]";
      res.setHeader("Content-Type", "application/json");
      return res.send(responseText);

    } else if (evaluateMatch) {
      const question = evaluateMatch[1].trim();
      const correctAnswer = evaluateMatch[2].trim();
      const studentAnswer = evaluateMatch[3].trim();

      const prompt = `EVALUATE | ${question} | ${correctAnswer} | ${studentAnswer}`;
      const systemInstruction = `You are FactBlast, an AI-powered educational quiz host for Indian school students (Classes 3–12).
Evaluate the student's answer against the correct answer reference.
Be encouraging even when the answer is wrong.
Keep the explanation language simple (Class 8 level).
Provide a real-world example/analogy related to Indian daily life where possible (e.g. cricket, train voyages, tea stalls, local markets, monsoon, kites, street foods like pani puri or samosas) to help the concept stick.
Respond with ONLY valid JSON matching the requested schema. No markdown, no backticks.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: evaluateSchema,
        },
      });

      const responseText = response.text || "{}";
      res.setHeader("Content-Type", "application/json");
      return res.send(responseText);

    } else {
      // General educational Q&A fallback
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: rawMessage,
        config: {
          systemInstruction: "You are FactBlast, an AI education expert. Give short, simplified and highly encouraging answers suitable for Indian school students."
        }
      });
      return res.json({ response: response.text });
    }
  } catch (error: any) {
    console.error("FactBlast API handler error:", error);
    return res.status(500).json({ error: error?.message || "Internal server error" });
  }
});

// Explicit API endpoints designed for optimal client-side integration
app.post("/api/quiz/generate", async (req, res) => {
  try {
    const { topic, classLevel, difficulty } = req.body;
    if (!topic || !classLevel || !difficulty) {
      return res.status(400).json({ error: "Missing topic, classLevel, or difficulty levels" });
    }

    let difficultyDesc = "factual recall (simple factual recall of core definitions, names, events)";
    if (difficulty === "medium") {
      difficultyDesc = "understanding (questions checking explaining concepts, comprehension of formulas or behaviors)";
    } else if (difficulty === "hard") {
      difficultyDesc = "application/analysis (demanding logical application to scenario questions, problem-solving)";
    }

    const prompt = `GENERATE | ${topic} | ${classLevel} | ${difficulty}`;
    const systemInstruction = `You are FactBlast, an AI-powered educational quiz host for Indian school students (Classes 3–12).
Generate exactly 5 questions. Make them specific, interesting, and CBSE-aligned.
Difficulty level details:
- easy: factual recall
- medium: understanding
- hard: application/analysis
Current request: Topic is "${topic}", targets Class/Grade "${classLevel}", difficulty level is "${difficulty}" (${difficultyDesc}).
Ensure language is simple, supportive, and perfectly readable (Class 8 standard). Ensure questions are relevant to the Indian CBSE curriculum. Respond in pure JSON format only.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: generateSchema,
      },
    });

    const list = JSON.parse(response.text || "[]");
    return res.json({ questions: list });
  } catch (error: any) {
    console.error("API /api/quiz/generate error:", error);
    return res.status(500).json({ error: error?.message || "Server failed to generate quiz questions" });
  }
});

app.post("/api/quiz/evaluate", async (req, res) => {
  try {
    const { question, correctAnswer, studentAnswer } = req.body;
    if (!question || !correctAnswer || studentAnswer === undefined) {
      return res.status(400).json({ error: "Missing question, correctAnswer, or studentAnswer" });
    }

    const prompt = `EVALUATE | ${question} | ${correctAnswer} | ${studentAnswer}`;
    const systemInstruction = `You are FactBlast, an AI-powered educational quiz host for Indian school students (Classes 3–12).
Evaluate the student's answer against the correct answer reference.
Be encouraging even when the answer is wrong.
Keep the explanation language simple (Class 8 reading level).
The real-world example or analogy should relate to Indian daily life where possible (for example, cricket matches, local markets, metro stations, school assemblies, kitchen helpers, national festivals) to make the concept stick.
Respond in pure JSON format only.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: evaluateSchema,
      },
    });

    const evaluation = JSON.parse(response.text || "{}");
    return res.json(evaluation);
  } catch (error: any) {
    console.error("API /api/quiz/evaluate error:", error);
    return res.status(500).json({ error: error?.message || "Server failed to evaluate the answer" });
  }
});

// Mount Vite middleware / Production asset server
async function bootServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FactBlast custom server running on http://0.0.0.0:${PORT}`);
  });
}

bootServer();
