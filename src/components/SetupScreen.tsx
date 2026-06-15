import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Award, GraduationCap, ChevronRight, Compass } from 'lucide-react';

interface SetupScreenProps {
  topic: string;
  setTopic: (t: string) => void;
  classLevel: number;
  setClassLevel: (c: number) => void;
  difficulty: 'easy' | 'medium' | 'hard';
  setDifficulty: (d: 'easy' | 'medium' | 'hard') => void;
  onStartQuiz: () => void;
}

const PRESET_TOPICS = [
  { name: 'Indian Freedom Struggle & Mahatma Gandhi', subject: 'History / Social Sci', icon: '🕊️' },
  { name: 'Photosynthesis, Plant Cells & Ecology', subject: 'Biology / Science', icon: '🌱' },
  { name: 'Decimals, Ratios & Percentages', subject: 'Mathematics', icon: '📐' },
  { name: 'Force, Gravity & Newton\'s Laws', subject: 'Physics', icon: '🍎' },
  { name: 'The Indian Constitution & Civic Rights', subject: 'Civics / Political Sci', icon: '📜' },
  { name: 'Ramanujan & Magic Squares', subject: 'Math & Logic', icon: '♾️' },
  { name: 'Rivers & Physical Geography of India', subject: 'Geography', icon: '🏞️' },
  { name: 'Structure of Atoms & Periodic Table', subject: 'Chemistry', icon: '🧪' }
];

export default function SetupScreen({
  topic,
  setTopic,
  classLevel,
  setClassLevel,
  difficulty,
  setDifficulty,
  onStartQuiz
}: SetupScreenProps) {
  const [customTopic, setCustomTopic] = useState('');
  const [activeTab, setActiveTab] = useState<'presets' | 'custom'>('presets');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'custom' && customTopic.trim()) {
      setTopic(customTopic.trim());
    }
    onStartQuiz();
  };

  const handleSelectPreset = (presetName: string) => {
    setTopic(presetName);
    setCustomTopic('');
    onStartQuiz();
  };

  const handleCustomTopicSubmit = () => {
    if (customTopic.trim()) {
      setTopic(customTopic.trim());
      onStartQuiz();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      {/* Decorative Brand Header */}
      <div className="text-center mb-10">
        <motion.div 
          initial={{ rotate: -2, scale: 0.9 }}
          animate={{ rotate: -1, scale: 1 }}
          className="inline-block bg-yellow-300 border-2 border-black text-black px-4 py-1.5 font-black font-mono tracking-wider text-xs mb-4 shadow-[3px_3px_0px_#000]"
        >
          ⚡ CBSE-ALIGNED ACADEMIC ARENA
        </motion.div>
        
        <h1 className="text-4xl md:text-5xl font-black text-black tracking-tighter uppercase leading-none mt-2">
          CHALLENGE YOUR BRAIN WITH <span className="text-orange-500 block sm:inline-block font-extrabold bg-white px-3 py-1 rotate-[-1deg] border-2 border-black tracking-tight ml-2">FactBlast AI</span>
        </h1>
        <p className="text-black font-bold mt-4 text-sm md:text-base max-w-xl mx-auto leading-snug">
          An interactive, high-impact educational quiz arena hosting school-curriculum battles for Classes 3–12. Choose your curriculum variables below!
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-white p-6 md:p-8 rounded-none border-2 border-black card-shadow">
        
        {/* Curricular Grade Grid */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-black text-black uppercase tracking-wide">
            <GraduationCap className="w-5 h-5 text-black" />
            1. Select Student Grade / Class:
          </label>
          <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
            {Array.from({ length: 10 }, (_, i) => i + 3).map((grade) => {
              const active = classLevel === grade;
              return (
                <button
                  key={grade}
                  type="button"
                  id={`grade-btn-${grade}`}
                  onClick={() => setClassLevel(grade)}
                  className={`py-3 px-1 rounded-none font-mono font-black text-xs border-2 border-black transition-all cursor-pointer ${
                    active
                      ? 'bg-orange-500 text-white shadow-[3px_3px_0px_#000] scale-105'
                      : 'bg-white text-black hover:bg-yellow-100'
                  }`}
                >
                  Cl. {grade}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-black font-semibold leading-relaxed italic">
            *Questions adapt dynamically to suit Class {classLevel} CBSC syllabus parameters.
          </p>
        </div>

        {/* Difficulty Selection */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-black text-black uppercase tracking-wide">
            <Award className="w-5 h-5 text-black" />
            2. Choose cognitive difficulty challenge:
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { id: 'easy', title: 'Easy Challenge', desc: 'Factual Recall (Retrieves dates, names, standard CBSE syllabus definitions)' },
              { id: 'medium', title: 'Medium Challenge', desc: 'Understanding (Tests deep comprehension, logic explanations & relationships)' },
              { id: 'hard', title: 'Hard Challenge', desc: 'Application / Analysis (Evaluates real-case application, active problem-solving scenario)' }
            ].map((lvl) => {
              const active = difficulty === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  id={`diff-btn-${lvl.id}`}
                  onClick={() => setDifficulty(lvl.id as any)}
                  className={`text-left p-4 rounded-none border-2 border-black transition-all cursor-pointer ${
                    active
                      ? 'bg-yellow-300 shadow-[4px_4px_0px_#000] scale-[1.01] font-bold'
                      : 'bg-white hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-3.5 h-3.5 border-2 border-black ${
                      lvl.id === 'easy' ? 'bg-emerald-500' : lvl.id === 'medium' ? 'bg-amber-500' : 'bg-rose-500'
                    }`} />
                    <span className="font-sans font-black text-xs uppercase text-black">
                      {lvl.title}
                    </span>
                  </div>
                  <p className="text-xs text-black font-bold mt-1.5 leading-relaxed">{lvl.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Topic Input Selector */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b-2 border-black pb-2">
            <label className="flex items-center gap-2 text-sm font-black text-black uppercase tracking-wide">
              <Compass className="w-5 h-5 text-black" />
              3. Specify Academic Quiz Topic:
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                className={`text-xs px-3 py-1 border-2 border-black font-black uppercase transition-colors cursor-pointer ${
                  activeTab === 'presets' ? 'bg-black text-white' : 'bg-white text-black hover:bg-yellow-101'
                }`}
                onClick={() => setActiveTab('presets')}
              >
                Presets
              </button>
              <button
                type="button"
                className={`text-xs px-3 py-1 border-2 border-black font-black uppercase transition-colors cursor-pointer ${
                  activeTab === 'custom' ? 'bg-black text-white' : 'bg-white text-black hover:bg-yellow-101'
                }`}
                onClick={() => setActiveTab('custom')}
              >
                Custom Topic
              </button>
            </div>
          </div>

          {activeTab === 'presets' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PRESET_TOPICS.map((pt) => (
                <button
                  key={pt.name}
                  type="button"
                  onClick={() => handleSelectPreset(pt.name)}
                  className="text-left flex items-start gap-3 p-4 rounded-none border-2 border-black bg-white hover:bg-yellow-100 hover:shadow-[4px_4px_0px_#000] hover:scale-101 transition-all cursor-pointer group"
                >
                  <span className="text-2xl mt-0.5">{pt.icon}</span>
                  <div>
                    <span className="block font-sans font-extrabold text-sm text-black group-hover:text-orange-650 transition-colors">
                      {pt.name}
                    </span>
                    <span className="block font-mono text-[9px] uppercase font-black text-gray-600 mt-0.5 tracking-wider">
                      {pt.subject}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                id="custom-topic-input"
                className="w-full bg-white border-2 border-black text-black px-4 py-3 rounded-none focus:ring-0 focus:outline-none placeholder-gray-500 font-bold text-sm shadow-[3px_3px_0px_#000]"
                placeholder="E.g., Chandrayaan Missions, Life Cycle of Frogs, Algebra equations, cell division..."
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
              />
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  id="custom-setup-submit-btn"
                  onClick={handleCustomTopicSubmit}
                  disabled={!customTopic.trim()}
                  className={`flex items-center gap-2 px-6 py-3 border-2 border-black rounded-none text-sm font-black uppercase tracking-wider transition-all ${
                    customTopic.trim()
                      ? 'bg-orange-500 text-white cursor-pointer shadow-[4px_4px_0px_#000] hover:bg-orange-600 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#000]'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Launch Quiz Arena
                  <ChevronRight className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
          )}
        </div>

      </form>
    </div>
  );
}
