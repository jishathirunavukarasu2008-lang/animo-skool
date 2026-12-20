import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ChildAvatarPreview } from './ChildAvatarPreview';
import {
  Volume2,
  VolumeX,
  ShieldCheck,
  Award,
  CheckCircle,
  Sparkles,
  X,
  Compass,
  LayoutDashboard,
  Palette,
  BookOpen,
  Trophy,
  Settings,
  Users,
  Clock,
} from 'lucide-react';
import { audioService } from '../services/audioService';

interface TopHUDProps {
  onOpenParentDashboard?: () => void;
  onOpenAvatarPicker?: () => void;
}

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: '3D Island', path: '/island', icon: Compass },
  { label: 'Stories & Songs', path: '/stories', icon: BookOpen },
  { label: 'Avatar Studio', path: '/avatar', icon: Palette },
  { label: 'Rewards', path: '/rewards', icon: Trophy },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export const TopHUD: React.FC<TopHUDProps> = ({ onOpenParentDashboard }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    childProfile,
    dailyMissions,
    claimMission,
    isMuted,
    toggleMute,
    parentSettings,
    screenTimeMinutesToday,
    reducedMotion,
  } = useApp();
  const [showMissionModal, setShowMissionModal] = useState(false);

  const unclaimedMissionsCount = dailyMissions.filter(m => m.completed && !m.claimed).length;

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/75 backdrop-blur-md border-b-4 border-sky-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 py-2 sm:px-6 flex flex-wrap items-center justify-between gap-2">
          {/* Child Avatar & Level */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioService.playPop();
                navigate('/avatar');
              }}
              className="flex items-center gap-2.5 bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 px-2.5 py-1.5 rounded-2xl cursor-pointer transition-all"
              title="Open Avatar Studio"
            >
              <ChildAvatarPreview config={childProfile.avatarConfig} size="xs" />
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-slate-800 text-sm leading-none">
                    {childProfile.name}
                  </span>
                  <span className="bg-purple-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                    Lv.{childProfile.level}
                  </span>
                </div>
                <p className="text-[10px] text-sky-700 font-bold mt-0.5">
                  Age {childProfile.ageGroup}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                audioService.playPop();
                navigate('/profile');
              }}
              className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 cursor-pointer"
              title="Switch Explorer"
              aria-label="Switch Explorer"
            >
              <Users className="w-4 h-4" />
            </button>
          </div>

          {/* Stats Counters */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1.5 rounded-xl border-2 border-amber-200">
              <span className="text-base">⭐</span>
              <span className="font-black text-slate-800 text-sm">{childProfile.stars}</span>
            </div>

            <div className="flex items-center gap-1 bg-yellow-50 px-2.5 py-1.5 rounded-xl border-2 border-yellow-200">
              <span className="text-base">🪙</span>
              <span className="font-black text-slate-800 text-sm">{childProfile.coins}</span>
            </div>

            <div className="hidden md:flex items-center gap-1 bg-orange-500 px-2.5 py-1.5 rounded-xl border-2 border-orange-600 text-white">
              <span className="text-sm">🔥</span>
              <span className="font-black text-xs">{childProfile.streakDays}d</span>
            </div>

            {parentSettings.screenTimeLimitMinutes > 0 && (
              <div
                className="hidden lg:flex items-center gap-1 bg-sky-50 px-2.5 py-1.5 rounded-xl border border-sky-200 text-xs font-bold text-sky-800"
                title="Today's screen time limit"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {screenTimeMinutesToday}/{parentSettings.screenTimeLimitMinutes}m
                </span>
              </div>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                audioService.playPop();
                setShowMissionModal(true);
              }}
              className="relative button-pop bg-emerald-500 hover:bg-emerald-600 text-white px-2.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 border-b-3 border-emerald-700 cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span className="hidden sm:inline font-black">Missions</span>
              {unclaimedMissionsCount > 0 && (
                <span
                  className={`absolute -top-2 -right-2 bg-rose-500 text-white font-black text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white ${
                    reducedMotion ? '' : 'animate-bounce'
                  }`}
                >
                  {unclaimedMissionsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 cursor-pointer"
              title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
              aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
            </button>

            <button
              type="button"
              onClick={onOpenParentDashboard}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-xl border-b-3 border-indigo-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              title="Parent Dashboard"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden md:inline font-bold">Parent</span>
            </button>
          </div>
        </div>

        {/* Clean Route Navigation Strip */}
        <nav
          aria-label="Main navigation"
          className="max-w-7xl mx-auto px-3 pb-2 sm:px-6 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  audioService.playPop();
                  navigate(item.path);
                }}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white/80 hover:bg-sky-100 text-slate-700 border border-sky-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Daily Missions Modal */}
      <AnimatePresence>
        {showMissionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              className="bg-sky-50 border-4 border-yellow-400 rounded-3xl p-5 sm:p-7 w-full max-w-md shadow-2xl relative max-h-[85vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setShowMissionModal(false)}
                className="absolute top-4 right-4 p-2 bg-rose-100 hover:bg-rose-200 rounded-2xl text-rose-700 border-2 border-rose-300 font-bold cursor-pointer"
                aria-label="Close missions"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 mb-3">
                <Award className="w-7 h-7 text-yellow-500 fill-yellow-400" />
                <h2 className="text-2xl font-black text-slate-800">Today's Missions</h2>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 font-medium mb-4">
                Complete learning adventures to earn extra Stars ⭐ and Coins 🪙!
              </p>

              <div className="space-y-3">
                {dailyMissions.map(m => {
                  const progressPct = Math.min(100, Math.round((m.currentCount / Math.max(1, m.targetCount)) * 100));
                  return (
                    <div
                      key={m.id}
                      className="bg-white border-2 border-sky-200 rounded-2xl p-3 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-sm text-slate-800">{m.title}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-xs font-black text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-full">
                            +{m.rewardStars} ⭐
                          </span>
                          <span className="text-xs font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                            +{m.rewardCoins} 🪙
                          </span>
                        </div>
                      </div>

                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200">
                        <div
                          className="bg-gradient-to-r from-emerald-400 to-teal-500 h-full transition-all duration-500 rounded-full"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                        <span>
                          {m.currentCount} / {m.targetCount}
                        </span>
                        {m.claimed ? (
                          <span className="flex items-center gap-1 text-emerald-600 font-black">
                            <CheckCircle className="w-4 h-4" /> Claimed
                          </span>
                        ) : m.completed ? (
                          <button
                            type="button"
                            onClick={() => claimMission(m.id)}
                            className="btn-cartoon bg-yellow-400 hover:bg-yellow-500 text-slate-900 px-3 py-1 rounded-xl text-xs font-black border border-yellow-600 flex items-center gap-1 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" /> Collect Reward!
                          </button>
                        ) : (
                          <span className="text-slate-400">In progress</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 text-center">
                <button
                  type="button"
                  onClick={() => setShowMissionModal(false)}
                  className="btn-cartoon bg-sky-500 hover:bg-sky-600 text-white font-black px-6 py-2.5 rounded-2xl text-sm border-2 border-sky-700 cursor-pointer"
                >
                  Keep Exploring! 🚀
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
