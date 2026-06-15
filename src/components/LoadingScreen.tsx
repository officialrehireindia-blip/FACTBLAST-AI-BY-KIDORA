import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Sparkles, GraduationCap } from 'lucide-react';

interface LoadingScreenProps {
  topic: string;
  classLevel: number;
}

const PHRASES = [
  "Consulting FactBlast's virtual CBSE textbooks...",
  "Brainstorming adaptive grade questions...",
  "Coaching the local educational tutor models...",
  "Formulating relatable Indian real-world analogies...",
  "Calibrating correct answers for CBSE standards...",
  "Writing subtle hints for critical analysis...",
  "Double checking question safety and readability level..."
];

export default function LoadingScreen({ topic, classLevel }: LoadingScreenProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] w-full max-w-xl mx-auto px-4 py-16 text-center">
      {/* Animated Orbiting Ring Loader */}
      <div className="relative mb-8 w-24 h-24 flex items-center justify-center bg-white border-4 border-black card-shadow rotate-3">
        {/* outer rapid pulsing glow ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-2 rounded-none border-2 border-dashed border-black opacity-60"
        />
        {/* inner core spinning indicator */}
        <motion.div
          animate={{ scale: [0.9, 1.2, 0.9] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="z-10"
        >
          <GraduationCap className="w-10 h-10 text-orange-600" />
        </motion.div>
      </div>

      {/* Loading Progress Information */}
      <h3 className="text-3xl font-black text-black tracking-tight uppercase">
        Drafting Class {classLevel} Quiz
      </h3>
      
      <div className="bg-black text-white px-3 py-1 font-mono text-xs uppercase font-extrabold mt-3 border-2 border-black inline-block">
        Subject Arena: "{topic}"
      </div>

      {/* Dynamic Phrase Carousel */}
      <div className="mt-8 h-12 flex items-center justify-center">
        <motion.p
          key={phraseIndex}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="text-orange-650 font-mono text-xs font-black tracking-wider uppercase bg-white border-2 border-black px-4 py-2 shadow-[2px_2px_0px_#000] flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-orange-500 animate-spin" />
          {PHRASES[phraseIndex]}
        </motion.p>
      </div>

      {/* Decorative Tips */}
      <div className="mt-12 bg-yellow-300 border-2 border-black card-shadow p-6 text-left max-w-md w-full">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="w-4 h-4 text-black" />
          <span className="text-xs font-black text-black uppercase tracking-wider font-mono">FactBlast Pro-Tip</span>
        </div>
        <p className="text-xs text-black font-bold leading-relaxed">
          Questions are designed to promote critical deduction and real conceptual validation. Look at the <strong className="underline uppercase">hints</strong> if you get stuck, and write descriptive logic-driven answers to earn ideal scores!
        </p>
      </div>
    </div>
  );
}
