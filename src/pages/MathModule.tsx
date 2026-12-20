import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AnimalTeacher, TeacherAnimationState } from '../components/AnimalTeacher';
import { mathRabbitDialogue } from '../data/dialogueData';
import { ArrowLeft, Sparkles, CheckCircle2, Play, Lightbulb, RotateCcw, Award } from 'lucide-react';
import { audioService } from '../services/audioService';
import { dataService, MathDatasetItem } from '../services/dataService';

function getHintForQuestion(q: MathDatasetItem): string {
  const t = q.topic.toLowerCase();
  if (t.includes('count')) return 'Point to each item one by one as you count out loud!';
  if (t.includes('add')) return 'Start with the bigger number and count forward step by step!';
  if (t.includes('sub')) return 'Start from the first number and count backwards!';
  if (t.includes('mult')) return 'Think of equal groups — skip-count each group!';
  if (t.includes('div')) return 'Imagine sharing equally into fair groups!';
  if (t.includes('shape')) return 'Count the straight sides and corners carefully!';
  if (t.includes('pattern')) return 'Check how much the number changes from one step to the next!';
  if (t.includes('fraction')) return 'Half means splitting into 2 completely equal parts!';
  return 'Take your time and use the visual helper below!';
}

function renderVisualHelper(q: MathDatasetItem) {
  const text = q.question;
  // Detect simple A + B or A - B or A × B
  const addMatch = text.match(/(\d+)\s*\+\s*(\d+)/);
  if (addMatch) {
    const a = Math.min(12, Number(addMatch[1]));
    const b = Math.min(12, Number(addMatch[2]));
    if (a <= 12 && b <= 12 && Number(addMatch[1]) <= 15 && Number(addMatch[2]) <= 15) {
      return (
        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 text-center">
          <p className="text-xs font-black text-amber-800 mb-2">Visual Counters Helper</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="flex flex-wrap gap-1 bg-white px-2.5 py-1.5 rounded-xl border border-amber-200">
              {Array.from({ length: a }).map((_, i) => (
                <span key={i} className="w-4 h-4 rounded-full bg-sky-400 inline-block" />
              ))}
            </div>
            <span className="font-black text-lg text-slate-700">+</span>
            <div className="flex flex-wrap gap-1 bg-white px-2.5 py-1.5 rounded-xl border border-amber-200">
              {Array.from({ length: b }).map((_, i) => (
                <span key={i} className="w-4 h-4 rounded-full bg-emerald-400 inline-block" />
              ))}
            </div>
          </div>
        </div>
      );
    }
  }

  const multMatch = text.match(/(\d+)\s*[×x*]\s*(\d+)/);
  if (multMatch) {
    const rows = Math.min(6, Number(multMatch[1]));
    const cols = Math.min(8, Number(multMatch[2]));
    return (
      <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 text-center">
        <p className="text-xs font-black text-amber-800 mb-2">
          {rows} groups of {cols}
        </p>
        <div className="inline-flex flex-col gap-1 bg-white p-2 rounded-xl border border-amber-200">
          {Array.from({ length: rows }).map((_, r) => (
            <div key={r} className="flex gap-1.5 justify-center">
              {Array.from({ length: cols }).map((__, c) => (
                <span key={c} className="w-3.5 h-3.5 rounded-full bg-purple-400 inline-block" />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (q.topic.toLowerCase().includes('shape')) {
    return (
      <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 flex items-center justify-center gap-5">
        <div className="w-8 h-8 rounded-full bg-sky-400 border-2 border-sky-700" title="Circle" />
        <svg viewBox="0 0 40 40" className="w-9 h-9"><polygon points="20,4 36,36 4,36" fill="#fbbf24" stroke="#b45309" strokeWidth="2.5" /></svg>
        <div className="w-8 h-8 bg-emerald-400 border-2 border-emerald-700" title="Square" />
      </div>
    );
  }

  return null;
}

export const MathModule: React.FC = () => {
  const navigate = useNavigate();
  const { childProfile, addReward, parentSettings, triggerConfetti } = useApp();

  const [questions, setQuestions] = useState<MathDatasetItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [adaptiveLevel, setAdaptiveLevel] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [correctStreak, setCorrectStreak] = useState(0);
  const [mistakesOnCurrent, setMistakesOnCurrent] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [roundComplete, setRoundComplete] = useState(false);

  const [teacherDialogue, setTeacherDialogue] = useState<string>(mathRabbitDialogue.welcome);
  const [teacherAnimation, setTeacherAnimation] = useState<TeacherAnimationState>('enter');
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    const all = dataService.getMathQuestions();
    const ageFiltered = parentSettings.strictAgeFiltering
      ? all.filter(q => q.ageGroup === childProfile.ageGroup)
      : all;
    const pool = ageFiltered.length > 0 ? ageFiltered : all;

    // Sort so easy comes first, scaling naturally with adaptive performance
    const rank: Record<string, number> = { easy: 1, medium: 2, hard: 3 };
    const ordered = [...pool].sort((a, b) => (rank[a.difficulty] || 1) - (rank[b.difficulty] || 1));

    setQuestions(ordered);
    setCurrentIndex(0);
    setSelectedOption(null);
    setFeedback(null);
    setRoundComplete(false);
    setCorrectCount(0);
    setMistakesOnCurrent(0);
    setShowHint(false);
    startTimeRef.current = Date.now();
  }, [childProfile.ageGroup, parentSettings.strictAgeFiltering]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const currentQ = useMemo<MathDatasetItem>(
    () =>
      questions[currentIndex] || {
        id: 1,
        ageGroup: childProfile.ageGroup,
        question: '1 + 1 = ?',
        options: ['1', '2', '3', '4'],
        answer: '2',
        topic: 'addition',
        difficulty: 'easy',
      },
    [questions, currentIndex, childProfile.ageGroup]
  );

  const handleStartAdventure = () => {
    setHasStarted(true);
    startTimeRef.current = Date.now();
    setTeacherDialogue(`Let's hop into Number Mountain! ${mathRabbitDialogue.question}`);
    setTeacherAnimation('happy');
    audioService.playPop();
  };

  const handleNextQuestion = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSelectedOption(null);
    setFeedback(null);
    setShowHint(false);
    setMistakesOnCurrent(0);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setTeacherAnimation('talking');
      setTeacherDialogue(`Challenge ${currentIndex + 2}: You can do this!`);
    } else {
      setRoundComplete(true);
      setTeacherAnimation('celebrating');
      setTeacherDialogue(mathRabbitDialogue.completed);
      triggerConfetti();
    }
  };

  const handleRestartModule = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setCurrentIndex(0);
    setSelectedOption(null);
    setFeedback(null);
    setRoundComplete(false);
    setCorrectCount(0);
    setCorrectStreak(0);
    setMistakesOnCurrent(0);
    setShowHint(false);
    startTimeRef.current = Date.now();
    setTeacherAnimation('happy');
    setTeacherDialogue('Fresh adventure started! Hop along with me!');
  };

  const handleSelectAnswer = (ans: string) => {
    if (feedback?.isCorrect || roundComplete) return;
    setSelectedOption(ans);

    if (ans.trim().toLowerCase() === currentQ.answer.trim().toLowerCase()) {
      const nextStreak = correctStreak + 1;
      setCorrectStreak(nextStreak);
      setCorrectCount(prev => prev + 1);

      if (nextStreak >= 3) setAdaptiveLevel('hard');
      else if (nextStreak >= 2) setAdaptiveLevel('medium');

      const questionScore = Math.max(60, 100 - mistakesOnCurrent * 15);
      const elapsedMin = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));

      setTeacherAnimation('celebrating');
      setTeacherDialogue(`${mathRabbitDialogue.correct} The answer is ${currentQ.answer}!`);
      setFeedback({ isCorrect: true, text: `Awesome! ${currentQ.answer} is right!` });
      audioService.playSuccess();
      triggerConfetti();

      addReward(
        20,
        10,
        'math',
        `Maths: ${currentQ.topic}`,
        questionScore,
        elapsedMin,
        currentQ.topic,
        (currentQ.difficulty as 'easy' | 'medium' | 'hard') || adaptiveLevel
      );

      timerRef.current = setTimeout(() => {
        handleNextQuestion();
      }, 1900);
    } else {
      setCorrectStreak(0);
      setMistakesOnCurrent(prev => prev + 1);
      if (mistakesOnCurrent >= 1) {
        setShowHint(true);
        setAdaptiveLevel('easy');
      }
      setTeacherAnimation('encouraging');
      setTeacherDialogue("Good try! Let's look at the hint and try another choice!");
      setFeedback({ isCorrect: false, text: 'Not quite yet — check the hint or visual counters!' });
      audioService.playTryAgain();
    }
  };

  const handleVoiceAnswer = (transcript: string) => {
    const cleaned = transcript.trim().toLowerCase();
    const matched = currentQ.options.find(
      opt => cleaned.includes(opt.toLowerCase()) || opt.toLowerCase() === cleaned
    );
    if (matched) {
      handleSelectAnswer(matched);
    } else {
      setTeacherDialogue(`I heard "${transcript}". Try tapping one of the choices!`);
    }
  };

  return (
    <div className="min-h-[calc(100vh-110px)] bg-gradient-to-b from-amber-100 via-sky-100 to-emerald-100 p-4 sm:p-6 flex flex-col items-center">
      {/* Header */}
      <div className="w-full max-w-4xl flex flex-wrap items-center justify-between gap-2 mb-6">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="btn-cartoon bg-white hover:bg-sky-50 text-slate-800 font-bold px-4 py-2.5 rounded-2xl border-2 border-slate-300 flex items-center gap-2 text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </button>

        <div className="flex items-center gap-2">
          <div className="bg-amber-400 text-slate-900 font-black px-4 py-2 rounded-2xl border-2 border-amber-600 text-xs sm:text-sm flex items-center gap-2 shadow-sm">
            <span>🔢 Number Mountain</span>
            <span className="bg-white/90 px-2 py-0.5 rounded-full text-xs">
              {Math.min(currentIndex + 1, questions.length)}/{questions.length}
            </span>
          </div>
          <span className="bg-white/90 border border-amber-300 text-amber-900 font-black px-3 py-2 rounded-2xl text-xs capitalize">
            Level: {adaptiveLevel}
          </span>
        </div>
      </div>

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Barnaby Bunny Teacher */}
        <div className="md:col-span-5 flex flex-col items-center">
          <AnimalTeacher
            character="rabbit"
            dialogue={teacherDialogue}
            animation={teacherAnimation}
            onVoiceTranscript={handleVoiceAnswer}
            size="lg"
          />
        </div>

        {/* Interactive Stage */}
        <div className="md:col-span-7 bg-white rounded-3xl p-5 sm:p-8 border-4 border-amber-400 shadow-2xl space-y-5">
          {!hasStarted ? (
            <div className="text-center space-y-6 py-4">
              <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto text-4xl border-3 border-amber-400">
                🐰
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-800">
                  Welcome to Number Mountain!
                </h2>
                <p className="text-slate-600 font-semibold text-sm sm:text-base mt-2">
                  {questions.length} age-adaptive challenges prepared for Age Group{' '}
                  <span className="text-amber-700 font-black">{childProfile.ageGroup}</span>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleStartAdventure}
                className="btn-cartoon w-full bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-slate-900 font-black text-xl py-4 rounded-2xl border-3 border-emerald-700 flex items-center justify-center gap-3 cursor-pointer shadow-lg"
              >
                <Play className="w-6 h-6 fill-slate-900" /> Start Maths Adventure!
              </button>
            </div>
          ) : roundComplete ? (
            <div className="text-center space-y-5 py-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-yellow-100 border-4 border-yellow-400 flex items-center justify-center">
                <Award className="w-10 h-10 text-yellow-600" />
              </div>
              <h2 className="text-2xl font-black text-slate-800">Summit Reached! 🎉</h2>
              <p className="text-slate-600 font-semibold">
                You solved {correctCount} out of {questions.length} Number Mountain challenges!
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRestartModule}
                  className="btn-cartoon bg-amber-400 hover:bg-amber-500 text-slate-900 font-black px-6 py-3 rounded-2xl border-2 border-amber-700 flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> Play Again
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/island')}
                  className="btn-cartoon bg-sky-500 hover:bg-sky-600 text-white font-black px-6 py-3 rounded-2xl border-2 border-sky-700 cursor-pointer"
                >
                  Back to 3D Island
                </button>
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 bg-sky-100 text-sky-900 font-black px-3 py-1 rounded-full text-xs uppercase">
                    <Sparkles className="w-3.5 h-3.5 text-sky-600" /> {currentQ.topic}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      audioService.playPop();
                      setShowHint(prev => !prev);
                    }}
                    className="inline-flex items-center gap-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-900 font-black px-3 py-1 rounded-full text-xs border border-yellow-300 cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5" /> {showHint ? 'Hide Hint' : 'Need a Hint?'}
                  </button>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-slate-800 leading-snug">
                  {currentQ.question}
                </h2>

                {renderVisualHelper(currentQ)}

                {showHint && (
                  <div className="bg-yellow-50 border-2 border-yellow-300 rounded-2xl p-3 text-xs sm:text-sm font-bold text-yellow-900 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <span>{getHintForQuestion(currentQ)}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3.5">
                  {currentQ.options.map((opt, idx) => {
                    const isSelected = selectedOption === opt;
                    const isCorrect =
                      feedback?.isCorrect && opt.trim().toLowerCase() === currentQ.answer.trim().toLowerCase();
                    const isWrong = isSelected && feedback && !feedback.isCorrect;

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectAnswer(opt)}
                        className={`btn-cartoon py-4 px-3 rounded-2xl text-xl font-black border-3 transition-all cursor-pointer flex items-center justify-center gap-2 ${
                          isCorrect
                            ? 'bg-emerald-400 border-emerald-700 text-slate-900 ring-4 ring-emerald-200'
                            : isWrong
                            ? 'bg-rose-100 border-rose-400 text-rose-800'
                            : 'bg-sky-50 hover:bg-yellow-300 border-sky-300 hover:border-yellow-500 text-slate-800'
                        }`}
                      >
                        {opt}
                        {isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-900" />}
                      </button>
                    );
                  })}
                </div>

                {feedback && (
                  <div
                    className={`p-3.5 rounded-2xl font-bold text-sm text-center ${
                      feedback.isCorrect
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                    }`}
                  >
                    {feedback.text}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
};
