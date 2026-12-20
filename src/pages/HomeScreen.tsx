import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Star,
  Trophy,
  Sparkles,
  ArrowRight,
  Target,
  BookOpen,
  Gift,
  Coins,
  Flame,
  Award,
  CheckCircle2,
  Clock3,
  Volume2,
  ChevronRight,
  LockKeyhole,
  Compass,
  BarChart3,
  Zap,
  Heart,
  Crown,
  Palette,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

import { PandaCompanion } from '../components/PandaCompanion';
import { ChildAvatarPreview } from '../components/ChildAvatarPreview';
import { AnimalCharacter } from '../components/AnimalCharacter';
import { IslandWorld } from '../components/IslandWorld';
import { BADGE_DEFINITIONS } from '../data/rewardsCatalog';
import { computeLocalRecommendations } from '../services/learningEngine';
import { useApp } from '../context/AppContext';
import { AnimalType, ModuleType } from '../types';

const animalOptions: { id: AnimalType; emoji: string; name: string }[] = [
  { id: 'panda', emoji: '🐼', name: 'Panda' },
  { id: 'rabbit', emoji: '🐰', name: 'Rabbit' },
  { id: 'elephant', emoji: '🐘', name: 'Elephant' },
  { id: 'fox', emoji: '🦊', name: 'Fox' },
  { id: 'owl', emoji: '🦉', name: 'Owl' },
  { id: 'monkey', emoji: '🐵', name: 'Monkey' },
  { id: 'parrot', emoji: '🦜', name: 'Parrot' },
];

const moduleInfo: Record<ModuleType, { title: string; emoji: string; color: string; path: string; skill: string }> = {
  math: { title: 'Maths', emoji: '🔢', color: 'bg-blue-100 text-blue-700', path: '/math', skill: 'Number sense & arithmetic' },
  coding: { title: 'Coding', emoji: '💻', color: 'bg-purple-100 text-purple-700', path: '/coding', skill: 'Sequencing, loops & logic' },
  logic: { title: 'Logic', emoji: '🧩', color: 'bg-pink-100 text-pink-700', path: '/logic', skill: 'Patterns & spatial reasoning' },
  abacus: { title: 'Abacus', emoji: '🧮', color: 'bg-orange-100 text-orange-700', path: '/abacus', skill: 'Mental math & place value' },
  stories: { title: 'Stories', emoji: '📖', color: 'bg-green-100 text-green-700', path: '/stories', skill: 'Reading & comprehension' },
  songs: { title: 'Songs', emoji: '🎵', color: 'bg-yellow-100 text-yellow-700', path: '/songs', skill: 'Phonics, rhythm & memory' },
  rewards: { title: 'Rewards', emoji: '🎁', color: 'bg-rose-100 text-rose-700', path: '/rewards', skill: 'Goal setting' },
};

export const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const {
    childProfile,
    dailyMissions,
    activityRecords,
    claimMission,
    setBuddy,
    speakText,
    triggerConfetti,
    reducedMotion,
    isLoading,
  } = useApp();

  const [showBuddyPicker, setShowBuddyPicker] = useState(false);

  const xp = childProfile.xp ?? childProfile.stars;
  const nextLevelProgress = xp % 100;

  const completedActivities = activityRecords.filter(r => r.completed).length;
  const totalTimeMinutes = activityRecords.reduce((sum, r) => sum + (r.timeSpentMinutes || 0), 0);

  const averageScore =
    activityRecords.length > 0
      ? Math.round(activityRecords.reduce((sum, item) => sum + item.score, 0) / activityRecords.length)
      : 0;

  const recentActivities = useMemo(() => {
    return [...activityRecords].slice(0, 5);
  }, [activityRecords]);

  const subjectProgress = useMemo(() => {
    const subjects: ModuleType[] = ['math', 'coding', 'logic', 'abacus', 'stories', 'songs'];
    return subjects.map(module => {
      const records = activityRecords.filter(r => r.module === module);
      const completed = records.filter(r => r.completed).length;
      const score =
        records.length > 0 ? Math.round(records.reduce((sum, item) => sum + item.score, 0) / records.length) : 0;
      const minutes = records.reduce((sum, item) => sum + item.timeSpentMinutes, 0);
      return { module, completed, total: records.length, score, minutes };
    });
  }, [activityRecords]);

  // Real 7-day weekly activity chart derived from actual activityRecords
  const weeklyChartData = useMemo(() => {
    const days: { day: string; dateStr: string; minutes: number; activities: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
      const matching = activityRecords.filter(a => a.date === dateStr);
      days.push({
        day: dayLabel,
        dateStr,
        minutes: matching.reduce((s, m) => s + m.timeSpentMinutes, 0),
        activities: matching.length,
      });
    }
    return days;
  }, [activityRecords]);

  const completedMissions = dailyMissions.filter(m => m.completed).length;
  const claimedMissions = dailyMissions.filter(m => m.claimed).length;
  const unlockedBadges = childProfile.unlockedBadges || [];

  const recommendedNext = useMemo(
    () => computeLocalRecommendations(childProfile, activityRecords).recommendations.slice(0, 3),
    [childProfile, activityRecords]
  );

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const handleBuddyChange = (animal: AnimalType) => {
    setBuddy(animal);
    setShowBuddyPicker(false);
    triggerConfetti();
    speakText('Your new learning buddy is ready!');
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="bg-white rounded-3xl p-8 shadow-lg text-center border-4 border-sky-200">
          <div className="text-4xl mb-2">🐼</div>
          <p className="font-black text-slate-700">Loading {childProfile.name}'s Adventure Hub...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-sky-100 via-[#F1F7FF] to-emerald-50 px-3 py-5 sm:px-6 sm:py-8">
      <div className="relative mx-auto max-w-7xl space-y-8">
        {/* EXPLORER PROFILE CONTROL CENTRE */}
        <motion.section
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-[32px] bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 p-5 text-white shadow-xl sm:p-8 border-4 border-white/60"
        >
          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative shrink-0 w-fit">
                <ChildAvatarPreview config={childProfile.avatarConfig} size="lg" />
                <div className="absolute -bottom-2 -right-3 bg-white rounded-full p-1 border-2 border-yellow-300 shadow-lg">
                  <AnimalCharacter animal={childProfile.buddy} size="sm" className="!w-11 !h-11" />
                </div>
              </div>

              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    <Sparkles className="mr-1 inline" size={13} />
                    ANIMO EXPLORER
                  </span>
                  <span className="rounded-full bg-yellow-400 px-3 py-1 text-xs font-extrabold text-yellow-950">
                    LEVEL {childProfile.level}
                  </span>
                  <span className="rounded-full bg-emerald-400/90 px-3 py-1 text-xs font-extrabold text-emerald-950">
                    Age {childProfile.age} ({childProfile.ageGroup})
                  </span>
                </div>

                <h1 className="text-3xl font-extrabold sm:text-4xl">
                  Hey, {childProfile.name}! 👋
                </h1>
                <p className="mt-1 text-sm text-purple-100 sm:text-base">
                  {todayLabel} · Learn • Play • Explore • Grow
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBuddyPicker(!showBuddyPicker)}
                    className="rounded-xl bg-white px-4 py-2 text-xs sm:text-sm font-extrabold text-purple-700 transition hover:bg-purple-50 cursor-pointer"
                  >
                    ✨ Switch Buddy
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/avatar')}
                    className="rounded-xl bg-yellow-400 px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-900 transition hover:bg-yellow-300 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Palette size={15} /> Avatar Studio
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[430px]">
              <div className="rounded-2xl border border-white/25 bg-white/15 p-4 backdrop-blur-xs">
                <Star className="mb-1.5 fill-yellow-300 text-yellow-300" />
                <p className="text-2xl font-extrabold">{childProfile.stars}</p>
                <p className="text-xs text-purple-100">Total Stars</p>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/15 p-4 backdrop-blur-xs">
                <Coins className="mb-1.5 text-yellow-200" />
                <p className="text-2xl font-extrabold">{childProfile.coins}</p>
                <p className="text-xs text-purple-100">Coins</p>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/15 p-4 backdrop-blur-xs">
                <Flame className="mb-1.5 text-orange-300" />
                <p className="text-2xl font-extrabold">{childProfile.streakDays}</p>
                <p className="text-xs text-purple-100">Day Streak</p>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/15 p-4 backdrop-blur-xs">
                <Trophy className="mb-1.5 text-yellow-200" />
                <p className="text-2xl font-extrabold">{unlockedBadges.length}</p>
                <p className="text-xs text-purple-100">Badges</p>
              </div>
            </div>
          </div>

          {/* XP / Level Progress */}
          <div className="mt-6 rounded-2xl bg-black/20 p-4">
            <div className="mb-2 flex items-center justify-between text-sm font-bold">
              <span className="flex items-center gap-2">
                <Zap size={17} className="text-yellow-300" />
                Level {childProfile.level} Adventure Progress
              </span>
              <span>{nextLevelProgress} / 100 XP</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-gradient-to-r from-yellow-300 to-emerald-400 transition-all duration-500"
                style={{ width: `${nextLevelProgress}%` }}
              />
            </div>
          </div>

          {/* Inline Buddy Picker */}
          {showBuddyPicker && (
            <div className="mt-5 rounded-2xl bg-white p-4 text-slate-800">
              <h3 className="mb-3 font-extrabold">Choose your learning companion!</h3>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-7">
                {animalOptions.map(animal => (
                  <button
                    key={animal.id}
                    type="button"
                    onClick={() => handleBuddyChange(animal.id)}
                    className={`rounded-xl border-2 p-3 transition hover:-translate-y-1 cursor-pointer ${
                      childProfile.buddy === animal.id
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-slate-100 bg-slate-50'
                    }`}
                  >
                    <span className="block text-3xl">{animal.emoji}</span>
                    <span className="mt-1 block text-xs font-bold">{animal.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.section>

        {/* PERSONALIZED ADAPTIVE RECOMMENDATIONS */}
        {recommendedNext.length > 0 && (
          <section className="rounded-[28px] bg-white/90 border-2 border-white p-5 shadow-md">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" /> Recommended Next for {childProfile.name}
              </h2>
              <span className="text-[11px] font-bold text-slate-500">Adaptive Learning Path</span>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {recommendedNext.map(rec => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => navigate(rec.path)}
                  className="text-left p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-purple-50 border-2 border-sky-200 hover:border-purple-400 transition cursor-pointer flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black uppercase text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                        {rec.recommendedDifficulty}
                      </span>
                      <ArrowRight className="w-4 h-4 text-purple-600" />
                    </div>
                    <p className="font-extrabold text-slate-800 text-sm mt-2">{rec.title}</p>
                    <p className="text-xs text-slate-600 mt-1">{rec.reason}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* PROGRESS OVERVIEW METRICS (100% Real Data) */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-3xl border-2 border-white bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-2xl bg-blue-100 p-2.5 text-blue-700"><CheckCircle2 size={22} /></div>
              <span className="text-[11px] font-black text-blue-600">ACTIVITIES</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-800">{completedActivities}</p>
            <p className="text-xs font-semibold text-slate-500">Activities completed</p>
          </div>

          <div className="rounded-3xl border-2 border-white bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-2xl bg-purple-100 p-2.5 text-purple-700"><BarChart3 size={22} /></div>
              <span className="text-[11px] font-black text-purple-600">ACCURACY</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-800">{averageScore}%</p>
            <p className="text-xs font-semibold text-slate-500">Average performance</p>
          </div>

          <div className="rounded-3xl border-2 border-white bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-2xl bg-emerald-100 p-2.5 text-emerald-700"><Clock3 size={22} /></div>
              <span className="text-[11px] font-black text-emerald-600">TIME LEARNED</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-800">{totalTimeMinutes}m</p>
            <p className="text-xs font-semibold text-slate-500">Time spent learning</p>
          </div>

          <div className="rounded-3xl border-2 border-white bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-2xl bg-yellow-100 p-2.5 text-yellow-700"><Award size={22} /></div>
              <span className="text-[11px] font-black text-yellow-700">BADGES</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-800">
              {unlockedBadges.length}/{BADGE_DEFINITIONS.length}
            </p>
            <p className="text-xs font-semibold text-slate-500">Achievements unlocked</p>
          </div>

          <div className="rounded-3xl border-2 border-white bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-2xl bg-orange-100 p-2.5 text-orange-600"><Target size={22} /></div>
              <span className="text-[11px] font-black text-orange-600">MISSIONS</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-800">
              {completedMissions}/{dailyMissions.length}
            </p>
            <p className="text-xs font-semibold text-slate-500">Daily mission goal</p>
          </div>
        </section>

        {/* 3D ANIMO ISLAND */}
        <section id="island-world" className="scroll-mt-8">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2">
                <Compass className="text-purple-600" size={27} />
                <h2 className="text-2xl font-extrabold text-slate-800 sm:text-3xl">
                  Explore 3D ANIMO Island
                </h2>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Click any destination on the 3D floating island or jump straight in below!
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/island')}
              className="btn-cartoon w-fit rounded-2xl bg-sky-500 hover:bg-sky-600 px-4 py-2 text-xs sm:text-sm font-black text-white border-2 border-sky-700 cursor-pointer"
            >
              Open Full 3D Island World →
            </button>
          </div>

          <div className="overflow-hidden rounded-[30px] border-4 border-white bg-gradient-to-b from-sky-100 to-blue-100 p-2 shadow-xl sm:p-3">
            <IslandWorld
              onSelectDestination={destination => {
                navigate(`/${destination}`);
              }}
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { title: 'Number Mountain', emoji: '🔢', path: '/math', color: 'bg-amber-100 border-amber-300' },
              { title: 'Coding Forest', emoji: '💻', path: '/coding', color: 'bg-emerald-100 border-emerald-300' },
              { title: 'Puzzle Cave', emoji: '🧩', path: '/logic', color: 'bg-purple-100 border-purple-300' },
              { title: 'Abacus Garden', emoji: '🧮', path: '/abacus', color: 'bg-teal-100 border-teal-300' },
              { title: 'Stories & Songs', emoji: '📖', path: '/stories', color: 'bg-pink-100 border-pink-300' },
              { title: 'Rewards Castle', emoji: '🏆', path: '/rewards', color: 'bg-yellow-100 border-yellow-300' },
            ].map(place => (
              <button
                key={place.path}
                type="button"
                onClick={() => navigate(place.path)}
                className={`${place.color} border-2 button-pop flex items-center gap-2 rounded-2xl p-3 text-left cursor-pointer`}
              >
                <span className="text-2xl">{place.emoji}</span>
                <span className="text-xs font-extrabold text-slate-800">{place.title}</span>
                <ChevronRight size={15} className="ml-auto shrink-0" />
              </button>
            ))}
          </div>
        </section>

        {/* DAILY MISSIONS */}
        <section className="rounded-[30px] border-2 border-white bg-white p-5 shadow-lg sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Target className="text-orange-500" size={26} />
                <h2 className="text-2xl font-extrabold text-slate-800">Daily Missions</h2>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Complete today's quests to earn extra Stars & Coins!
              </p>
            </div>
            <span className="rounded-full bg-orange-100 px-4 py-1.5 text-xs font-black text-orange-800">
              {claimedMissions}/{dailyMissions.length} Claimed
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dailyMissions.map(mission => {
              const progress = Math.min(
                100,
                Math.round((mission.currentCount / Math.max(1, mission.targetCount)) * 100)
              );
              const info = moduleInfo[mission.module];

              return (
                <div
                  key={mission.id}
                  className="rounded-2xl border-2 border-slate-100 bg-slate-50 p-5 transition hover:border-purple-200"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className={`rounded-xl p-3 text-2xl ${info.color}`}>{info.emoji}</div>
                    {mission.claimed ? (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                        Claimed ✓
                      </span>
                    ) : mission.completed ? (
                      <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-800">
                        Reward ready!
                      </span>
                    ) : (
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                        In progress
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-extrabold text-slate-800">{mission.title}</h3>
                  <div className="mt-3 flex items-center justify-between text-xs font-bold text-slate-600">
                    <span>Progress</span>
                    <span>
                      {Math.min(mission.currentCount, mission.targetCount)}/{mission.targetCount}
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-400 to-yellow-400 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="mt-3 flex items-center gap-3 text-xs font-bold">
                    <span className="flex items-center gap-1 text-yellow-600">
                      <Star size={14} fill="currentColor" /> +{mission.rewardStars}
                    </span>
                    <span className="flex items-center gap-1 text-orange-600">
                      <Coins size={14} /> +{mission.rewardCoins}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (mission.completed && !mission.claimed) {
                        claimMission(mission.id);
                      } else if (!mission.completed) {
                        navigate(info.path);
                      }
                    }}
                    disabled={mission.claimed}
                    className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition cursor-pointer ${
                      mission.claimed
                        ? 'cursor-not-allowed bg-green-100 text-green-700'
                        : mission.completed
                        ? 'bg-gradient-to-r from-yellow-400 to-orange-400 text-orange-950 hover:brightness-105'
                        : 'bg-purple-600 text-white hover:bg-purple-700'
                    }`}
                  >
                    {mission.claimed ? (
                      <>
                        <CheckCircle2 size={16} /> Reward collected
                      </>
                    ) : mission.completed ? (
                      <>
                        <Gift size={16} /> Collect reward
                      </>
                    ) : (
                      <>
                        Go to {info.title} <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* ACHIEVEMENT COLLECTION (Locked & Unlocked) */}
        <section className="rounded-[30px] border-2 border-white bg-white p-5 shadow-lg sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Award className="text-yellow-500" size={27} />
                <h2 className="text-2xl font-extrabold text-slate-800">Achievement Collection</h2>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Earn badges by completing real activities across ANIMO SKOOL!
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/rewards')}
              className="rounded-full bg-yellow-100 hover:bg-yellow-200 px-4 py-2 text-xs font-extrabold text-yellow-900 cursor-pointer"
            >
              {unlockedBadges.length}/{BADGE_DEFINITIONS.length} Unlocked · View Rewards Shop →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {BADGE_DEFINITIONS.map(badge => {
              const isUnlocked = unlockedBadges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl border-2 p-4 text-center transition-all ${
                    isUnlocked
                      ? 'border-yellow-200 bg-gradient-to-br from-yellow-50 to-orange-50 shadow-xs'
                      : 'border-slate-100 bg-slate-50/70 opacity-75'
                  }`}
                >
                  <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-3xl shadow-xs ${
                      isUnlocked ? 'bg-white' : 'bg-slate-200 grayscale'
                    }`}
                  >
                    {badge.icon}
                  </div>
                  <p className="mt-2.5 text-sm font-extrabold text-slate-800">{badge.title}</p>
                  <p className="mt-1 text-[11px] text-slate-500 leading-snug">{badge.description}</p>
                  <span
                    className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                      isUnlocked ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isUnlocked ? (
                      <>
                        <CheckCircle2 size={11} /> Unlocked
                      </>
                    ) : (
                      <>
                        <LockKeyhole size={11} /> {badge.requirementLabel}
                      </>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* LEARNING PROGRESS & WEEKLY CHART + RECENT ADVENTURES */}
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-[30px] border-2 border-white bg-white p-5 shadow-lg sm:p-7 space-y-6">
            <div className="flex items-center gap-2">
              <BarChart3 className="text-blue-600" size={26} />
              <div>
                <h2 className="text-xl font-extrabold text-slate-800">Learning Progress & Weekly Activity</h2>
                <p className="text-xs text-slate-500">Live subject scores & minutes learned this week</p>
              </div>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyChartData}>
                  <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="minutes" name="Minutes" radius={[8, 8, 0, 0]}>
                    {weeklyChartData.map((_, idx) => (
                      <Cell key={idx} fill={idx === 6 ? '#7c3aed' : '#38bdf8'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-4">
              {subjectProgress.map(subject => {
                const info = moduleInfo[subject.module];
                return (
                  <div key={subject.module}>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{info.emoji}</span>
                        <div>
                          <span className="text-sm font-bold text-slate-800">{info.title}</span>
                          <span className="ml-2 text-[11px] text-slate-400">{info.skill}</span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-slate-600">
                        {subject.total > 0 ? `${subject.score}% avg · ${subject.completed} done` : 'Not started'}
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-400 to-purple-500 transition-all duration-500"
                        style={{ width: `${subject.score}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-[30px] border-2 border-white bg-white p-5 shadow-lg sm:p-7">
            <div className="mb-6 flex items-center gap-2">
              <Clock3 className="text-purple-600" size={26} />
              <div>
                <h2 className="text-xl font-extrabold text-slate-800">Recent Adventures</h2>
                <p className="text-xs text-slate-500">Your latest completed activities</p>
              </div>
            </div>

            {recentActivities.length > 0 ? (
              <div className="space-y-3">
                {recentActivities.map(activity => {
                  const info = moduleInfo[activity.module] || moduleInfo.math;
                  return (
                    <div
                      key={activity.id}
                      className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-100"
                    >
                      <div className={`rounded-xl p-2.5 text-xl ${info.color}`}>{info.emoji}</div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold text-slate-800">{activity.activityName}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {info.title} · {activity.timeSpentMinutes} min · {activity.date}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-purple-700">{activity.score}%</p>
                        <span className="text-[11px] font-bold text-emerald-600">
                          {activity.completed ? 'Completed' : 'Attempted'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-50 p-10 text-center">
                <BookOpen className="mx-auto text-slate-400" size={36} />
                <p className="mt-3 font-bold text-slate-700">Your adventure starts here!</p>
                <p className="mt-1 text-sm text-slate-500">
                  Pick a destination on ANIMO Island to record your first activity.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* PANDA COMPANION */}
        <section className="overflow-hidden rounded-[30px] bg-gradient-to-br from-sky-100 via-blue-100 to-purple-100 p-5 shadow-lg sm:p-8 border-2 border-white">
          <div className="grid items-center gap-5 md:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-purple-700">
                <Heart size={15} className="fill-pink-400 text-pink-400" />
                YOUR 3D LEARNING COMPANION
              </span>
              <h2 className="mt-4 text-2xl font-extrabold text-slate-800 sm:text-3xl">
                Pao Panda is cheering for you, {childProfile.name}!
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                Every puzzle solved, story read, and bead counted makes your explorer spirit stronger!
              </p>
              <button
                type="button"
                onClick={() =>
                  speakText(
                    `Hello ${childProfile.name}! You have ${childProfile.stars} stars and you are doing an awesome job!`
                  )
                }
                className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-purple-600 px-5 py-3 font-bold text-white shadow-md transition hover:bg-purple-700 cursor-pointer"
              >
                <Volume2 size={19} />
                Hear Encouragement
              </button>
            </div>
            <div className="mx-auto w-full max-w-sm">
              <PandaCompanion />
            </div>
          </div>
        </section>

        {/* SUMMARY BANNERS */}
        <section className="grid gap-4 sm:grid-cols-2 pb-6">
          <div className="flex items-center gap-4 rounded-[28px] bg-gradient-to-br from-amber-100 to-orange-200 p-5 shadow-sm sm:p-6">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
              🏆
            </div>
            <div>
              <h3 className="font-extrabold text-orange-950">Keep Shining!</h3>
              <p className="mt-1 text-sm text-orange-800">
                {completedActivities} adventures completed with a {averageScore}% average score.
              </p>
            </div>
            <Crown className="ml-auto shrink-0 text-orange-600" size={26} />
          </div>

          <div className="flex items-center gap-4 rounded-[28px] bg-gradient-to-br from-pink-100 to-purple-200 p-5 shadow-sm sm:p-6">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
              🎁
            </div>
            <div>
              <h3 className="font-extrabold text-purple-950">Rewards & Island Shop</h3>
              <p className="mt-1 text-sm text-purple-800">
                You have {childProfile.coins} coins ready to unlock outfits & island decorations!
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/rewards')}
              className="ml-auto shrink-0 rounded-xl bg-white px-3 py-2 text-xs font-black text-purple-800 shadow cursor-pointer"
            >
              Visit →
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};
