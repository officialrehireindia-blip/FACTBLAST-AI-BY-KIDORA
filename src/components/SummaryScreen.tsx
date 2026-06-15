import { motion } from 'motion/react';
import { 
  Trophy, 
  Award, 
  Star, 
  BookOpen, 
  ChevronRight, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  ArrowLeft,
  Sparkles
} from 'lucide-react';
import { ScoreItem } from '../types';

interface SummaryScreenProps {
  scoreHistory: ScoreItem[];
  totalQuestions: number;
  onRestart: () => void;
}

export default function SummaryScreen({
  scoreHistory,
  totalQuestions,
  onRestart
}: SummaryScreenProps) {
  const totalScore = scoreHistory.reduce((sum, item) => sum + item.score, 0);

  // Performance Classifications
  let medalIcon = <Star className="w-16 h-16 text-black" />;
  let awardTitle = "Curious Scholar!";
  let medalDesc = "You are doing great! Let's review the step-by-step guides below and start another curriculum challenge to raise your accuracy level.";
  let bannerBgClass = "bg-yellow-300";

  if (totalScore === totalQuestions) {
    medalIcon = <Trophy className="w-16 h-16 text-black" />;
    awardTitle = "🏆 CBSE Champion (Flawless Score!)";
    medalDesc = "Splendid! You demonstrated complete conceptual mastery. You are fully capable of explaining these complex syllabus fundamentals to your peers!";
    bannerBgClass = "bg-emerald-400";
  } else if (totalScore >= 4) {
    medalIcon = <Award className="w-16 h-16 text-black" />;
    awardTitle = "🥇 FactBlast Master!";
    medalDesc = "Excellent CBSE performance! You have very clear foundational grasp. Review any partial answers below to secure full credit next time.";
    bannerBgClass = "bg-orange-400";
  } else if (totalScore >= 2.5) {
    medalIcon = <Star className="w-16 h-16 text-black" />;
    awardTitle = "🌟 Budding Genius!";
    medalDesc = "Solid answers! You showed elegant baseline performance for Middle School syllabus requirements. Keep charging forward!";
    bannerBgClass = "bg-yellow-300";
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 space-y-8">
      
      {/* Visual Medal Card Banner */}
      <motion.div 
        initial={{ rotate: -1, scale: 0.98 }}
        animate={{ rotate: 0, scale: 1 }}
        className={`border-4 border-black p-6 md:p-8 rounded-none text-center shadow-[8px_8px_0px_#000] ${bannerBgClass} flex flex-col items-center space-y-4`}
      >
        <div className="p-4 bg-white border-4 border-black inline-block rotate-[3deg] shadow-[4px_4px_0px_#000]">
          {medalIcon}
        </div>
        
        <h2 className="text-3xl md:text-4xl font-black tracking-tight text-black uppercase">
          {awardTitle}
        </h2>
        
        <div className="bg-black text-white px-6 py-2 border-2 border-black text-3xl font-mono font-black rotate-[-1deg] inline-block shadow-[4px_4px_0px_#FFF]">
          TOTAL SCORE: {totalScore.toFixed(1)} / {totalQuestions}
        </div>

        <p className="text-sm text-black font-bold leading-snug max-w-xl mx-auto">
          {medalDesc}
        </p>

        <button
          type="button"
          id="summary-restart-btn"
          onClick={onRestart}
          className="flex items-center gap-2 bg-black text-white border-2 border-black font-black uppercase text-xs tracking-widest px-6 py-3 rounded-none transition-all shadow-[4px_4px_0px_#FFF] hover:bg-white hover:text-black hover:shadow-[4px_4px_0px_#000] cursor-pointer mt-4"
        >
          Take Another Quiz
          <ChevronRight className="w-4 h-4" />
        </button>
      </motion.div>

      {/* Revision Notebook Listing Title */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <h3 className="text-xl font-black text-black tracking-tight uppercase flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-black" />
            Adaptive CBSE Syllabus Revision Pad
          </h3>
          <span className="bg-black text-white px-3 py-1 font-mono text-[10px] uppercase font-black border-2 border-black">
            Class Notebook
          </span>
        </div>
        <p className="text-xs text-black font-bold leading-relaxed">
          Recollect target definitions, master complex concepts, and memorize essential daily life analogies.
        </p>

        <div className="space-y-6">
          {scoreHistory.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white border-2 border-black rounded-none p-5 shadow-[4px_4px_0px_#000] space-y-4 relative overflow-hidden"
            >
              {/* Question Number Banner */}
              <div className="flex items-center justify-between border-b-2 border-black pb-3">
                <span className="text-xs font-mono font-black text-black uppercase tracking-wider">
                  QUESTION {index + 1} OF {totalQuestions}
                </span>

                {item.verdict === 'correct' ? (
                  <span className="flex items-center gap-1 text-xs font-black text-black bg-emerald-400 border-2 border-black px-3 py-1">
                    <CheckCircle className="w-4 h-4" /> CORRECT (+1.0)
                  </span>
                ) : item.verdict === 'partial' ? (
                  <span className="flex items-center gap-1 text-xs font-black text-black bg-amber-400 border-2 border-black px-3 py-1">
                    <AlertTriangle className="w-4 h-4" /> PARTIAL (+0.5)
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-black text-white bg-rose-500 border-2 border-black px-3 py-1">
                    <XCircle className="w-4 h-4" /> STUDY RECALL (+0.0)
                  </span>
                )}
              </div>

              {/* Question text */}
              <p className="text-lg font-black text-black leading-snug uppercase">
                Q: {item.question}
              </p>

              {/* Student Answer vs. Reference answer */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-[#FAF9F5] border-2 border-black p-4 rounded-none shadow-[2px_2px_0px_#000] space-y-1">
                  <span className="block font-mono font-black text-black text-[9px] uppercase tracking-wider">Your Submitted Answer:</span>
                  <p className="text-black italic leading-relaxed font-bold">
                    "{item.studentAnswer || '[No Answer]'}"
                  </p>
                </div>
                <div className="bg-yellow-105 border-2 border-black p-4 rounded-none shadow-[2px_2px_0px_#000] space-y-1">
                  <span className="block font-mono font-black text-black text-[9px] uppercase tracking-wider">Syllabus Model Standard:</span>
                  <p className="text-black leading-relaxed font-bold">
                    {item.correctAnswer}
                  </p>
                </div>
              </div>

              {/* Verdict analysis explanation panel */}
              <div className="space-y-1 text-xs">
                <span className="font-mono font-black text-blue-600 uppercase tracking-widest text-[9px]">CBSE Guidance & Score Correction:</span>
                <p className="text-black font-bold leading-relaxed">{item.explanation}</p>
              </div>

              {/* Indian daily-life metaphor */}
              <div className="bg-white border-2 border-black p-4 rounded-none text-xs space-y-1.5 shadow-[2px_2px_0px_#000]">
                <div className="flex items-center gap-1.5 text-black font-black uppercase tracking-wider text-[10px]">
                  <Sparkles className="w-4 h-4 text-orange-505" />
                  <span>Interactive Real-World Analogy:</span>
                </div>
                <p className="text-black leading-relaxed font-bold">
                  {item.example}
                </p>
              </div>

            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer Back button */}
      <div className="flex justify-center pt-4">
        <button
          type="button"
          onClick={onRestart}
          className="flex items-center gap-2 text-xs text-black hover:text-orange-600 font-black uppercase tracking-wider transition-all cursor-pointer font-sans"
        >
          <ArrowLeft className="w-4 h-4" />
          Choose another Grade parameters
        </button>
      </div>

    </div>
  );
}
