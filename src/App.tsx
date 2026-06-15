import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, AlertCircle, Sparkles } from 'lucide-react';
import SetupScreen from './components/SetupScreen';
import LoadingScreen from './components/LoadingScreen';
import QuizScreen from './components/QuizScreen';
import SummaryScreen from './components/SummaryScreen';
import { Question, Evaluation, ScoreItem } from './types';

export default function App() {
  const [step, setStep] = useState<'setup' | 'loading' | 'quiz' | 'summary'>('setup');
  const [topic, setTopic] = useState('');
  const [classLevel, setClassLevel] = useState<number>(8); // Default state targets middle school CBSE standard
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [scoreHistory, setScoreHistory] = useState<ScoreItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const currentScore = scoreHistory.reduce((sum, item) => sum + item.score, 0);

  // Triggers generating CBSE-aligned questions via Express
  const handleStartQuiz = async () => {
    if (!topic || topic.trim() === '') return;
    setErrorMsg('');
    setStep('loading');
    setQuestions([]);
    setCurrentIdx(0);
    setScoreHistory([]);

    try {
      const res = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: topic.trim(),
          classLevel,
          difficulty,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to generate CBSE questions. Please double check server connections and retry.');
      }

      const data = await res.json();
      if (!data.questions || !Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error('The AI model produced an unexpected syllabus format. Try refining your topic or grade selections.');
      }

      setQuestions(data.questions);
      setStep('quiz');
    } catch (err: any) {
      console.error("Quiz startup error:", err);
      setErrorMsg(err?.message || 'Server connection timed out. Please try generating again.');
      setStep('setup');
    }
  };

  // Sends active student answers to server evaluation engine
  const handleSubmitAnswer = async (typedAns: string) => {
    if (!typedAns.trim()) return;
    setIsEvaluating(true);
    setEvaluation(null);

    const activeQuestion = questions[currentIdx];

    try {
      const res = await fetch('/api/quiz/evaluate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: activeQuestion.q,
          correctAnswer: activeQuestion.answer,
          studentAnswer: typedAns,
        }),
      });

      if (!res.ok) {
        throw new Error('Server scoring failed. Please retry checking your answer.');
      }

      const evaluationResult: Evaluation = await res.json();
      setEvaluation(evaluationResult);

      const scoreDetail: ScoreItem = {
        question: activeQuestion.q,
        correctAnswer: activeQuestion.answer,
        studentAnswer: typedAns,
        verdict: evaluationResult.verdict,
        score: evaluationResult.score,
        explanation: evaluationResult.explanation,
        example: evaluationResult.example,
        encouragement: evaluationResult.encouragement,
      };

      setScoreHistory((prev) => [...prev, scoreDetail]);
    } catch (err: any) {
      console.error("Evaluation error:", err);
      alert(err?.message || 'Answer scoring failed. Please feel free to resubmit.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    setEvaluation(null);
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setStep('summary');
    }
  };

  const handleRestart = () => {
    setStep('setup');
    setQuestions([]);
    setCurrentIdx(0);
    setScoreHistory([]);
    setEvaluation(null);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-canvas text-black font-sans flex flex-col antialiased selection:bg-yellow-300 selection:text-black">
      
      {/* Universal Sticky Top Header Bar */}
      <header className="sticky top-0 z-50 bg-[#FDFCF0] border-b-4 border-black px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div 
          onClick={handleRestart}
          className="flex items-center gap-2.5 cursor-pointer select-none group"
        >
          <div className="bg-orange-500 card-shadow-sm px-4 py-2 rotate-[-2deg] text-white hover:rotate-0 transition-transform">
            <span className="text-xl md:text-2xl font-black uppercase tracking-tighter text-white">FactBlast AI</span>
          </div>
          <div>
            <span className="font-mono text-[9px] text-black tracking-widest uppercase font-black block mt-2 ml-2">
              • CLASSROOM ENGINE •
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold text-black mt-2 sm:mt-0">
          <span className="border-2 border-black px-3 py-1 font-bold text-xs uppercase bg-[#FDFCF0]">
            CBSE Standards
          </span>
          <span className="border-2 border-black px-3 py-1 font-bold text-xs uppercase bg-black text-white">
            Class {classLevel}
          </span>
          <span className="border-2 border-black px-3 py-1 font-bold text-xs uppercase bg-yellow-300">
            {difficulty}
          </span>
        </div>
      </header>

      {/* Main Container Viewport Stage */}
      <main className="flex-1 flex flex-col justify-start py-8">
        
        {/* Error Alert Overlay */}
        {errorMsg && (
          <div className="w-full max-w-xl mx-auto px-4 mb-6">
            <div className="bg-red-50 border-2 border-black card-shadow p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-red-800 uppercase tracking-wider block font-mono">Curricular Setup Fault</span>
                <p className="text-xs text-red-700 mt-0.5 font-medium leading-relaxed">{errorMsg}</p>
              </div>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 'setup' && (
            <motion.div
              key="setup"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <SetupScreen
                topic={topic}
                setTopic={setTopic}
                classLevel={classLevel}
                setClassLevel={setClassLevel}
                difficulty={difficulty}
                setDifficulty={setDifficulty}
                onStartQuiz={handleStartQuiz}
              />
            </motion.div>
          )}

          {step === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <LoadingScreen topic={topic} classLevel={classLevel} />
            </motion.div>
          )}

          {step === 'quiz' && questions.length > 0 && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <QuizScreen
                question={questions[currentIdx]}
                questionNumber={currentIdx + 1}
                totalQuestions={questions.length}
                onSubmitAnswer={handleSubmitAnswer}
                isEvaluating={isEvaluating}
                evaluationResult={evaluation}
                onNextQuestion={handleNextQuestion}
                currentScore={currentScore}
              />
            </motion.div>
          )}

          {step === 'summary' && (
            <motion.div
              key="summary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <SummaryScreen
                scoreHistory={scoreHistory}
                totalQuestions={questions.length}
                onRestart={handleRestart}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Simplified, Humble Footer  */}
      <footer className="py-6 mt-8 border-t-4 border-black bg-white flex flex-col sm:flex-row justify-between items-center px-8 gap-4">
        <div className="flex items-center gap-6">
          <span className="text-[10.5px] font-black uppercase tracking-widest text-black">FACTBLAST AI BY KIDORA &copy; 2026</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">National Curriculum Framework Compliant</span>
          <div className="w-8 h-8 bg-black flex items-center justify-center rounded-full text-white font-black text-xs">KD</div>
        </div>
      </footer>

    </div>
  );
}
