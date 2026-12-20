import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Sparkles, Star, Award, CheckCircle } from 'lucide-react';
import { audioService } from '../services/audioService';

interface RewardPopupProps {
  isOpen: boolean;
  onClose: () => void;
  starsEarned: number;
  coinsEarned: number;
  title?: string;
  activityName?: string;
}

export const RewardPopup: React.FC<RewardPopupProps> = ({
  isOpen,
  onClose,
  starsEarned,
  coinsEarned,
  title = 'AMAZING! 🎉',
  activityName = 'Activity Complete',
}) => {
  useEffect(() => {
    if (isOpen) {
      audioService.playSuccess();

      // Trigger Confetti explosion
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#FF6B6B', '#4ADE80', '#38BDF8', '#C084FC'],
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.4, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ type: 'spring', bounce: 0.5 }}
          className="bg-gradient-to-b from-yellow-100 via-sky-50 to-emerald-100 border-4 border-yellow-400 rounded-3xl p-6 sm:p-8 w-full max-w-sm text-center shadow-2xl relative cartoon-shadow overflow-hidden"
        >
          {/* Animated Background Sparkles */}
          <div className="absolute inset-0 pointer-events-none opacity-30 animate-pulse">
            <div className="absolute top-4 left-6 text-2xl">✨</div>
            <div className="absolute top-10 right-8 text-2xl">🌟</div>
            <div className="absolute bottom-12 left-8 text-2xl">⭐</div>
            <div className="absolute bottom-6 right-6 text-2xl">✨</div>
          </div>

          {/* Crown / Trophy Icon */}
          <motion.div
            animate={{ rotate: [-8, 8, -8], scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-20 h-20 mx-auto bg-yellow-400 border-4 border-yellow-600 rounded-full flex items-center justify-center shadow-lg mb-3"
          >
            <Award className="w-12 h-12 text-slate-900" />
          </motion.div>

          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight leading-none mb-1">
            {title}
          </h2>
          <p className="text-xs sm:text-sm font-bold text-slate-600 mb-6">
            You completed <span className="text-emerald-700 font-extrabold">{activityName}</span>!
          </p>

          {/* Reward Badges */}
          <div className="flex justify-center gap-4 mb-6">
            {/* Stars */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="bg-white border-3 border-yellow-400 px-4 py-3 rounded-2xl shadow-md flex items-center gap-2"
            >
              <span className="text-2xl animate-bounce">⭐</span>
              <div className="text-left">
                <span className="block text-[10px] font-black text-yellow-600 uppercase">Stars</span>
                <span className="text-lg font-black text-slate-800">+{starsEarned}</span>
              </div>
            </motion.div>

            {/* Coins */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.35, type: 'spring' }}
              className="bg-white border-3 border-amber-400 px-4 py-3 rounded-2xl shadow-md flex items-center gap-2"
            >
              <span className="text-2xl animate-bounce">🪙</span>
              <div className="text-left">
                <span className="block text-[10px] font-black text-amber-600 uppercase">Coins</span>
                <span className="text-lg font-black text-slate-800">+{coinsEarned}</span>
              </div>
            </motion.div>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              audioService.playPop();
              onClose();
            }}
            className="btn-cartoon w-full bg-emerald-400 hover:bg-emerald-500 text-slate-900 font-black py-3 rounded-2xl text-base border-2 border-emerald-700 flex items-center justify-center gap-2 cursor-pointer shadow-lg"
          >
            <CheckCircle className="w-5 h-5" /> Collect Rewards! 🚀
          </motion.button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
