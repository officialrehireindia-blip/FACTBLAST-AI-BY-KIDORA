export interface Question {
  q: string;
  answer: string;
  hint: string;
}

export interface Evaluation {
  verdict: 'correct' | 'partial' | 'wrong';
  score: number; // 1 | 0.5 | 0
  explanation: string;
  example: string;
  encouragement: string;
}

export interface ScoreItem {
  question: string;
  correctAnswer: string;
  studentAnswer: string;
  verdict: 'correct' | 'partial' | 'wrong';
  score: number;
  explanation: string;
  example: string;
  encouragement: string;
}
