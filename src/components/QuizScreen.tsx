import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lightbulb, 
  Sparkles, 
  Send, 
  ChevronRight, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  RefreshCw, 
  HelpCircle,
  Award
} from 'lucide-react';
import { Question, Evaluation } from '../types';

interface QuizScreenProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onSubmitAnswer: (ans: string) => void;
  isEvaluating: boolean;
  evaluationResult: Evaluation | null;
  onNextQuestion: () => void;
  currentScore: number;
}

export default function QuizScreen({
  question,
  questionNumber,
  totalQuestions,
  onSubmitAnswer,
  isEvaluating,
  evaluationResult,
  onNextQuestion,
  currentScore
}: QuizScreenProps) {
  const [typedAnswer, setTypedAnswer] = useState('');
  const [hintRevealed, setHintRevealed] = useState(false);

  // Reset local inputs when question changes
  useEffect(() => {
    setTypedAnswer('');
    setHintRevealed(false);
  }, [questionNumber]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedAnswer.trim() || isEvaluating || evaluationResult) return;
    onSubmitAnswer(typedAnswer.trim());
  };

  const pct = (questionNumber / totalQuestions) * 100;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      
      {/* Progress Header and Current Dynamic Score */}
      <div className="bg-white border-2 border-black p-4 rounded-none card-shadow mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="w-full md:w-2/3">
          <div className="flex justify-between items-center text-xs font-mono font-black text-black mb-1.5 uppercase tracking-wider">
            <span>QUESTION {questionNumber} OF {totalQuestions}</span>
            <span>{Math.round(pct)}% COMPLETE</span>
          </div>
          {/* Progress Bar Container */}
          <div className="w-full bg-gray-200 border-2 border-black rounded-none h-4 overflow-hidden">
            <motion.div 
              className="bg-orange-500 h-full"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>

        {/* Score Counter Badge */}
        <div className="flex items-center gap-2 bg-yellow-300 border-2 border-black px-4 py-2 rounded-none shadow-[3px_3px_0px_#000]">
          <Award className="w-5 h-5 text-black" />
          <span className="text-xs font-mono font-black text-black uppercase tracking-wider">LIVE SCORE:</span>
          <span className="font-mono text-base font-black text-black">{currentScore.toFixed(1)} / {totalQuestions}</span>
        </div>
      </div>

      {/* Main Question Card Area */}
      <motion.div 
        key={questionNumber}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border-2 border-black rounded-none card-shadow p-6 md:p-8 space-y-6"
      >
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider uppercase font-black text-white bg-black border-2 border-black px-3 py-1 rounded-none w-fit">
            <HelpCircle className="w-3.5 h-3.5" /> CBSE Curriculum Challenge
          </div>
          <h2 className="text-xl md:text-2xl font-black text-black tracking-tight leading-snug uppercase">
            Q: {question.q}
          </h2>
        </div>

        {/* Expandable Subtle Hint Area */}
        <div className="border-2 border-black rounded-none bg-yellow-100 p-4 shadow-[3px_3px_0px_#000]">
          {!hintRevealed ? (
            <button
              type="button"
              id="reveal-hint-button"
              onClick={() => setHintRevealed(true)}
              className="flex items-center gap-2 text-xs font-black text-black uppercase tracking-wider transition-colors cursor-pointer hover:underline"
            >
              <Lightbulb className="w-5 h-5 animate-bounce text-amber-600" />
              FactBlast Hint: Tap to reveal conceptual clue...
            </button>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-1"
            >
              <span className="text-[10px] font-black font-mono text-orange-600 uppercase block tracking-widest">⭐ FACTBLAST INTEL / HINT:</span>
              <p className="text-sm text-black font-bold leading-relaxed font-sans">{question.hint}</p>
            </motion.div>
          )}
        </div>

        {/* Dynamic Student Answering Console */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-black text-black uppercase tracking-wide">
              Type your conceptual answer:
            </label>
            <textarea
              id="student-answer-textarea"
              rows={3}
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              disabled={isEvaluating || !!evaluationResult}
              placeholder="Explain response in simple sentences (Include key keywords, definitions or mechanisms)..."
              className={`w-full bg-white text-black border-2 border-black font-bold text-sm rounded-none p-3.5 focus:outline-none placeholder-gray-500 min-h-[44px] shadow-[3px_3px_0px_#000] focus:shadow-[5px_5px_0px_#000] transition-all duration-150 ${
                evaluationResult ? 'bg-gray-100 border-gray-400 text-gray-700 font-mono' : ''
              }`}
            />
          </div>

          <div className="flex justify-end">
            {!evaluationResult && !isEvaluating && (
              <button
                type="submit"
                id="submit-answer-btn"
                disabled={!typedAnswer.trim()}
                className={`flex items-center gap-2 px-6 py-3 border-2 border-black rounded-none text-xs font-black uppercase tracking-wider transition-all duration-150 ${
                  typedAnswer.trim()
                    ? 'bg-black text-white hover:bg-orange-500 cursor-pointer shadow-[4px_4px_0px_#000] hover:shadow-[5px_5px_0px_#FFF] active:translate-x-[2px] active:translate-y-[2px]'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                Submit Answer
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>

        {/* Evaluation Progress Loading Skeleton */}
        <AnimatePresence>
          {isEvaluating && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 border-t-2 border-black pt-6"
            >
              <div className="flex items-center gap-3">
                <RefreshCw className="w-5 h-5 animate-spin text-black" />
                <span className="text-sm font-black uppercase tracking-wider text-black">FactBlast AI is grading your logic...</span>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 border border-black rounded-none w-1/4"></div>
                <div className="h-3 bg-gray-200 border border-black rounded-none w-5/6"></div>
                <div className="h-3 bg-gray-200 border border-black rounded-none w-2/3"></div>
              </div>
            </motion.div>
          )}

          {/* Detailed Corrective Evaluation Result */}
          {evaluationResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 border-t-2 border-black pt-6"
            >
              {/* Verdict Header Badge banner Group */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#F1FDEE] border-2 border-black p-4 rounded-none shadow-[4px_4px_0px_#000]">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    {evaluationResult.verdict === 'correct' ? (
                      <span className="bg-green-500 text-white px-3 py-1 font-black text-xs uppercase border-2 border-black inline-block">
                        Verdict: Correct
                      </span>
                    ) : evaluationResult.verdict === 'partial' ? (
                      <span className="bg-amber-400 text-black px-3 py-1 font-black text-xs uppercase border-2 border-black inline-block">
                        Verdict: Partial
                      </span>
                    ) : (
                      <span className="bg-rose-500 text-white px-3 py-1 font-black text-xs uppercase border-2 border-black inline-block">
                        Verdict: Recall Needed
                      </span>
                    )}
                  </div>
                  <div className="text-3xl font-black text-black tracking-tight">
                    SCORE: {evaluationResult.score} / 1.0
                  </div>
                </div>

                <div className="text-xs font-black uppercase tracking-wider text-green-800 italic border-l-2 border-black pl-4 flex items-center justify-start">
                  "{evaluationResult.encouragement}"
                </div>
              </div>

              {/* Justification Explanation block */}
              <div className="bg-white border-2 border-black p-4 rounded-none shadow-[3px_3px_0px_#000]">
                <span className="text-[10px] font-black font-mono text-blue-600 uppercase block tracking-wider mb-1">Grading Feedback & Guidance:</span>
                <p className="text-sm font-bold text-black leading-relaxed">{evaluationResult.explanation}</p>
              </div>

              {/* Standard Correct Reference model block */}
              <div className="bg-yellow-50 border-2 border-black p-4 rounded-none">
                <span className="block font-mono text-[9px] uppercase font-black tracking-wider text-black mb-1">CBSE Academic model answer reference:</span>
                <p className="text-xs text-black font-bold leading-relaxed">{question.answer}</p>
              </div>

              {/* Indian daily life Metaphor/Analogy block! */}
              <div className="bg-white border-2 border-black p-4 rounded-none shadow-[4px_4px_0px_#000]">
                <div className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-black mb-1.5">
                  <Sparkles className="w-4 h-4 text-orange-500" />
                  <span>Daily Life Connection / Analogy:</span>
                </div>
                <p className="text-xs text-black leading-relaxed font-bold">
                  {evaluationResult.example}
                </p>
              </div>

              {/* Proceed Action block */}
              <div className="flex justify-end pt-3">
                <button
                  type="button"
                  id="next-question-button"
                  onClick={onNextQuestion}
                  className="flex items-center gap-3 bg-[#FDFCF0] border-2 border-black text-black font-black px-6 py-3 rounded-none text-xs uppercase tracking-widest transition-all shadow-[4px_4px_0px_#000] hover:shadow-[5px_5px_0px_#000] hover:bg-orange-500 hover:text-white cursor-pointer active:translate-x-[2px] active:translate-y-[2px]"
                >
                  {questionNumber < totalQuestions ? 'Next Question' : 'Finish & View Summary'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
