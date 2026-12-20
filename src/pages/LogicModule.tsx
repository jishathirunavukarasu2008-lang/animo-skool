import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AnimalTeacher, TeacherAnimationState } from '../components/AnimalTeacher';
import { logicOwlDialogue } from '../data/dialogueData';
import { ArrowLeft, Brain, Lightbulb, RotateCcw, Grid3X3, Shapes } from 'lucide-react';
import { audioService } from '../services/audioService';
import { dataService, LogicDatasetItem } from '../services/dataService';

interface MemoryCard {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const ALL_MEMORY_EMOJIS = ['🦊', '🐼', '🐘', '🐰', '🦉', '🐵', '🦜', '🌟'];

interface SpatialPuzzle {
  id: string;
  prompt: string;
  hint: string;
  explanation: string;
  targetShape: 'triangle' | 'square' | 'diamond' | 'star';
  options: { id: string; label: string; shape: string; rotate: number; color: string }[];
  answerId: string;
}

const SPATIAL_PUZZLES: SpatialPuzzle[] = [
  {
    id: 'sp1',
    prompt: 'Which shape matches the blue triangle turned upside down?',
    hint: 'Look for a blue triangle whose pointy tip points straight DOWN.',
    explanation: 'Turning a triangle 180 degrees makes its top corner point downward!',
    targetShape: 'triangle',
    options: [
      { id: 'a', label: 'Pointing Up', shape: '▲', rotate: 0, color: '#38BDF8' },
      { id: 'b', label: 'Pointing Down', shape: '▼', rotate: 0, color: '#38BDF8' },
      { id: 'c', label: 'Pink Circle', shape: '●', rotate: 0, color: '#F472B6' },
      { id: 'd', label: 'Green Square', shape: '■', rotate: 0, color: '#34D399' },
    ],
    answerId: 'b',
  },
  {
    id: 'sp2',
    prompt: 'If you fold a square paper straight down the middle, what shape do you get?',
    hint: 'Each half is half as wide, with 4 straight sides — longer than it is wide!',
    explanation: 'Cutting or folding a square in half creates a rectangle!',
    targetShape: 'square',
    options: [
      { id: 'a', label: 'Circle', shape: '●', rotate: 0, color: '#FBBF24' },
      { id: 'b', label: 'Rectangle', shape: '▬', rotate: 0, color: '#A855F7' },
      { id: 'c', label: 'Star', shape: '★', rotate: 0, color: '#F43F5E' },
      { id: 'd', label: 'Triangle', shape: '▲', rotate: 0, color: '#38BDF8' },
    ],
    answerId: 'b',
  },
  {
    id: 'sp3',
    prompt: 'A treasure map arrow points East (➡️). Rotate it one quarter-turn clockwise. Where does it point?',
    hint: 'Imagine a clock: 3 o’clock (East) turning clockwise moves toward 6 o’clock!',
    explanation: 'One 90° clockwise turn from East points South (⬇️)!',
    targetShape: 'diamond',
    options: [
      { id: 'a', label: 'North ⬆️', shape: '⬆️', rotate: 0, color: '#38BDF8' },
      { id: 'b', label: 'West ⬅️', shape: '⬅️', rotate: 0, color: '#F59E0B' },
      { id: 'c', label: 'South ⬇️', shape: '⬇️', rotate: 0, color: '#10B981' },
      { id: 'd', label: 'East ➡️', shape: '➡️', rotate: 0, color: '#EC4899' },
    ],
    answerId: 'c',
  },
];

function buildMemoryDeck(pairCount: number): MemoryCard[] {
  const chosen = ALL_MEMORY_EMOJIS.slice(0, pairCount);
  return [...chosen, ...chosen]
    .sort(() => Math.random() - 0.5)
    .map((emoji, idx) => ({ id: idx, emoji, isFlipped: false, isMatched: false }));
}

export const LogicModule: React.FC = () => {
  const navigate = useNavigate();
  const { childProfile, addReward, parentSettings, triggerConfetti } = useApp();

  const [activeTab, setActiveTab] = useState<'pattern' | 'memory' | 'spatial'>('pattern');
  const [teacherDialogue, setTeacherDialogue] = useState<string>(logicOwlDialogue.welcome);
  const [teacherAnimation, setTeacherAnimation] = useState<TeacherAnimationState>('enter');

  // Pattern / Reasoning state
  const [logicQuestions, setLogicQuestions] = useState<LogicDatasetItem[]>([]);
  const [currentLogicIdx, setCurrentLogicIdx] = useState(0);
  const [selectedLogicOption, setSelectedLogicOption] = useState<string | null>(null);
  const [logicSolved, setLogicSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [mistakes, setMistakes] = useState(0);

  // Memory Match state
  const pairCount = childProfile.ageGroup === '3-5' ? 4 : childProfile.ageGroup === '6-8' ? 6 : 8;
  const [cards, setCards] = useState<MemoryCard[]>(() => buildMemoryDeck(pairCount));
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [memoryMoves, setMemoryMoves] = useState(0);

  // Spatial state
  const [spatialIdx, setSpatialIdx] = useState(0);
  const [spatialSolved, setSpatialSolved] = useState(false);
  const [spatialHint, setSpatialHint] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    const all = dataService.getLogicQuestions();
    const filtered = parentSettings.strictAgeFiltering
      ? all.filter(q => q.ageGroup === childProfile.ageGroup)
      : all;
    setLogicQuestions(filtered.length > 0 ? filtered : all);
    setCurrentLogicIdx(0);
    setCards(buildMemoryDeck(pairCount));
    setFlippedIds([]);
    setMemoryMoves(0);
    startTimeRef.current = Date.now();
  }, [childProfile.ageGroup, parentSettings.strictAgeFiltering, pairCount]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const currentLogicQ = useMemo(
    () =>
      logicQuestions[currentLogicIdx] || {
        id: 1,
        ageGroup: childProfile.ageGroup,
        question: 'Loading puzzle...',
        options: ['A', 'B', 'C', 'D'],
        answer: 'A',
        type: 'pattern',
        difficulty: 'easy',
      },
    [logicQuestions, currentLogicIdx, childProfile.ageGroup]
  );

  const handleLogicChoice = (choice: string) => {
    if (logicSolved) return;
    setSelectedLogicOption(choice);

    if (choice.trim().toLowerCase() === currentLogicQ.answer.trim().toLowerCase()) {
      setLogicSolved(true);
      setTeacherAnimation('celebrating');
      setTeacherDialogue(`${logicOwlDialogue.correct} The answer is ${currentLogicQ.answer}!`);
      audioService.playSuccess();
      triggerConfetti();

      const score = Math.max(65, 100 - mistakes * 15);
      const elapsedMin = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));
      addReward(
        25,
        15,
        'logic',
        `Logic: ${currentLogicQ.type}`,
        score,
        elapsedMin,
        currentLogicQ.type,
        (currentLogicQ.difficulty as 'easy' | 'medium' | 'hard') || 'easy'
      );

      timerRef.current = setTimeout(() => {
        setSelectedLogicOption(null);
        setLogicSolved(false);
        setShowHint(false);
        setMistakes(0);
        setCurrentLogicIdx(prev => (prev < logicQuestions.length - 1 ? prev + 1 : 0));
        setTeacherAnimation('talking');
        setTeacherDialogue('Hoo-hoo! Ready for the next brain puzzle?');
      }, 1900);
    } else {
      setMistakes(prev => prev + 1);
      setShowHint(true);
      setTeacherAnimation('thinking');
      setTeacherDialogue('Look closely at the clues! I turned on a helpful hint for you.');
      audioService.playTryAgain();
    }
  };

  const resetMemoryGame = () => {
    setCards(buildMemoryDeck(pairCount));
    setFlippedIds([]);
    setMemoryMoves(0);
    startTimeRef.current = Date.now();
    setTeacherAnimation('happy');
    setTeacherDialogue('Memory cards shuffled! Find all matching animal pairs!');
  };

  const handleCardClick = (card: MemoryCard) => {
    if (card.isFlipped || card.isMatched || flippedIds.length >= 2) return;
    audioService.playPop();

    const updated = cards.map(c => (c.id === card.id ? { ...c, isFlipped: true } : c));
    setCards(updated);
    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = memoryMoves + 1;
      setMemoryMoves(nextMoves);
      const [id1, id2] = nextFlipped;
      const c1 = updated.find(c => c.id === id1)!;
      const c2 = updated.find(c => c.id === id2)!;

      if (c1.emoji === c2.emoji) {
        audioService.playStarChime();
        const matchedDeck = updated.map(c =>
          c.id === id1 || c.id === id2 ? { ...c, isMatched: true } : c
        );
        setCards(matchedDeck);
        setFlippedIds([]);

        if (matchedDeck.every(c => c.isMatched)) {
          const efficiencyScore = Math.max(60, Math.min(100, Math.round((pairCount / nextMoves) * 100)));
          const elapsedMin = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));
          setTeacherAnimation('celebrating');
          setTeacherDialogue(`Hoo-hoo! You matched all ${pairCount} pairs in ${nextMoves} moves!`);
          triggerConfetti();
          addReward(35, 20, 'logic', 'Logic: Memory Match', efficiencyScore, elapsedMin, 'memory', 'medium');
        }
      } else {
        setTimeout(() => {
          setCards(prev =>
            prev.map(c => (c.id === id1 || c.id === id2 ? { ...c, isFlipped: false } : c))
          );
          setFlippedIds([]);
        }, 850);
      }
    }
  };

  const currentSpatial = SPATIAL_PUZZLES[spatialIdx];
  const handleSpatialChoice = (optId: string) => {
    if (spatialSolved) return;
    if (optId === currentSpatial.answerId) {
      setSpatialSolved(true);
      audioService.playSuccess();
      triggerConfetti();
      setTeacherAnimation('celebrating');
      setTeacherDialogue(`Spot on! ${currentSpatial.explanation}`);
      addReward(30, 15, 'logic', 'Logic: Spatial Puzzle', 100, 2, 'spatial', 'medium');
      setTimeout(() => {
        setSpatialSolved(false);
        setSpatialHint(false);
        setSpatialIdx(prev => (prev + 1) % SPATIAL_PUZZLES.length);
      }, 2100);
    } else {
      setSpatialHint(true);
      audioService.playTryAgain();
      setTeacherAnimation('thinking');
      setTeacherDialogue('Good guess! Check the hint and imagine rotating the shape!');
    }
  };

  return (
    <div className="min-h-[calc(100vh-110px)] bg-gradient-to-b from-purple-100 via-indigo-100 to-sky-100 p-4 sm:p-6 flex flex-col items-center">
      {/* Header */}
      <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="btn-cartoon bg-white hover:bg-sky-50 text-slate-800 font-bold px-4 py-2.5 rounded-2xl border-2 border-slate-300 flex items-center gap-2 text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </button>

        <div className="flex flex-wrap gap-2 bg-white/80 p-1.5 rounded-2xl border-2 border-purple-200">
          <button
            type="button"
            onClick={() => setActiveTab('pattern')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'pattern' ? 'bg-purple-600 text-white' : 'text-slate-700 hover:bg-purple-50'
            }`}
          >
            <Brain className="w-4 h-4" /> Brain Puzzles
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('memory')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'memory' ? 'bg-purple-600 text-white' : 'text-slate-700 hover:bg-purple-50'
            }`}
          >
            <Grid3X3 className="w-4 h-4" /> Memory Match
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('spatial')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'spatial' ? 'bg-purple-600 text-white' : 'text-slate-700 hover:bg-purple-50'
            }`}
          >
            <Shapes className="w-4 h-4" /> Spatial Shapes
          </button>
        </div>
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-5 flex flex-col items-center">
          <AnimalTeacher character="owl" dialogue={teacherDialogue} animation={teacherAnimation} size="lg" />
        </div>

        <div className="md:col-span-7 bg-white rounded-3xl p-5 sm:p-8 border-4 border-purple-400 shadow-2xl">
          {activeTab === 'pattern' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="bg-purple-100 text-purple-900 px-3 py-1 rounded-full text-xs font-black uppercase">
                  {currentLogicQ.type.replace('_', ' ')} · {currentLogicIdx + 1}/{logicQuestions.length}
                </span>
                <button
                  type="button"
                  onClick={() => setShowHint(p => !p)}
                  className="bg-yellow-100 hover:bg-yellow-200 text-yellow-900 px-3 py-1 rounded-full text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" /> Hint
                </button>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-slate-800">{currentLogicQ.question}</h2>

              {showHint && (
                <div className="bg-yellow-50 border-2 border-yellow-300 rounded-2xl p-3 text-xs sm:text-sm font-bold text-yellow-900">
                  🦉 Ollie's Clue: Compare the order or rule carefully—look at what repeats or stays consistent!
                </div>
              )}

              <div className="grid grid-cols-2 gap-3.5">
                {currentLogicQ.options.map((opt, idx) => {
                  const isSelected = selectedLogicOption === opt;
                  const isCorrect =
                    logicSolved && opt.trim().toLowerCase() === currentLogicQ.answer.trim().toLowerCase();
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleLogicChoice(opt)}
                      className={`btn-cartoon py-4 px-3 rounded-2xl text-lg font-black border-3 cursor-pointer ${
                        isCorrect
                          ? 'bg-emerald-400 border-emerald-700 text-slate-900'
                          : isSelected
                          ? 'bg-rose-100 border-rose-400 text-rose-800'
                          : 'bg-purple-50 hover:bg-yellow-300 border-purple-200 text-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'memory' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-slate-700">
                  Moves: {memoryMoves} · Pairs: {cards.filter(c => c.isMatched).length / 2}/{pairCount}
                </span>
                <button
                  type="button"
                  onClick={resetMemoryGame}
                  className="bg-purple-100 hover:bg-purple-200 text-purple-900 px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Shuffle
                </button>
              </div>

              <div className={`grid gap-3 ${pairCount >= 8 ? 'grid-cols-4' : 'grid-cols-3 sm:grid-cols-4'}`}>
                {cards.map(card => (
                  <motion.button
                    key={card.id}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleCardClick(card)}
                    className={`aspect-square rounded-2xl border-3 text-3xl sm:text-4xl flex items-center justify-center cursor-pointer transition-all ${
                      card.isMatched
                        ? 'bg-emerald-100 border-emerald-400'
                        : card.isFlipped
                        ? 'bg-white border-purple-400'
                        : 'bg-gradient-to-br from-purple-500 to-indigo-600 border-purple-700 text-white'
                    }`}
                  >
                    {card.isFlipped || card.isMatched ? card.emoji : '❓'}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'spatial' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="bg-indigo-100 text-indigo-900 px-3 py-1 rounded-full text-xs font-black">
                  Spatial Puzzle {spatialIdx + 1}/{SPATIAL_PUZZLES.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSpatialHint(p => !p)}
                  className="bg-yellow-100 text-yellow-900 px-3 py-1 rounded-full text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" /> Hint
                </button>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-slate-800">{currentSpatial.prompt}</h2>

              {spatialHint && (
                <div className="bg-yellow-50 border border-yellow-300 rounded-2xl p-3 text-xs font-bold text-yellow-900">
                  💡 {currentSpatial.hint}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3.5">
                {currentSpatial.options.map(opt => {
                  const isCorrect = spatialSolved && opt.id === currentSpatial.answerId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSpatialChoice(opt.id)}
                      className={`btn-cartoon p-4 rounded-2xl border-3 flex flex-col items-center gap-2 cursor-pointer ${
                        isCorrect
                          ? 'bg-emerald-300 border-emerald-700'
                          : 'bg-slate-50 hover:bg-yellow-100 border-slate-200'
                      }`}
                    >
                      <span className="text-4xl" style={{ color: opt.color }}>
                        {opt.shape}
                      </span>
                      <span className="text-xs font-black text-slate-800">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
