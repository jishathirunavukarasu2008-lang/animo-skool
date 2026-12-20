import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AnimalCharacter } from './AnimalCharacter';
import { Sparkles, Play } from 'lucide-react';
import { audioService } from '../services/audioService';
import { useApp } from '../context/AppContext';

interface SplashScreenProps {
  onStart: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onStart }) => {
  const { reducedMotion } = useApp();
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setIsReady(true);
          return 100;
        }
        return prev + 10;
      });
    }, 60);

    return () => clearInterval(timer);
  }, []);

  const handleStart = () => {
    audioService.playSuccess();
    audioService.speak("Welcome to ANIMO SKOOL! Let's learn, play, explore, and grow!");
    onStart();
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-b from-sky-300 via-lavender-100 via-purple-100 to-emerald-200 flex flex-col items-center justify-center p-4">
      {/* Soft Pastel Background Hills */}
      <div className="absolute -bottom-24 -left-24 w-[420px] h-[240px] rounded-full bg-emerald-300/60 blur-xs pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-[480px] h-[260px] rounded-full bg-teal-300/50 blur-xs pointer-events-none" />

      {!reducedMotion && (
        <>
          <div className="absolute top-10 left-12 w-28 h-12 bg-white/80 rounded-full blur-xs animate-cloud-drift opacity-90" />
          <div className="absolute top-24 right-16 w-36 h-14 bg-white/70 rounded-full blur-xs animate-cloud-drift opacity-80" />
          <div className="absolute top-16 right-1/4 text-yellow-300 animate-sparkle">
            <Sparkles className="w-8 h-8 fill-yellow-300" />
          </div>
        </>
      )}

      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { scale: 0.88, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.6, type: 'spring' }}
        className="z-10 flex flex-col items-center text-center max-w-xl w-full bg-white/85 backdrop-blur-md p-6 sm:p-10 rounded-[36px] border-4 border-yellow-300 shadow-2xl relative"
      >
        {/* Mascot Trio */}
        <div className="flex items-end justify-center gap-2 sm:gap-4 mb-3">
          <div className="hidden sm:block -rotate-6">
            <AnimalCharacter animal="rabbit" size="md" state={reducedMotion ? 'idle' : 'happy'} />
          </div>
          <AnimalCharacter
            animal="panda"
            size="lg"
            state={reducedMotion ? 'idle' : 'happy'}
            speechBubble="Let's Explore!"
          />
          <div className="hidden sm:block rotate-6">
            <AnimalCharacter animal="fox" size="md" state={reducedMotion ? 'idle' : 'happy'} />
          </div>
        </div>

        {/* Title & Tagline */}
        <h1 className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-600 via-purple-600 to-rose-500 tracking-tight font-baloo">
          ANIMO SKOOL
        </h1>

        <p className="text-sm sm:text-base font-black text-amber-800 tracking-widest mt-1 uppercase">
          Learn • Play • Explore • Grow
        </p>
        <p className="text-xs sm:text-sm text-slate-600 font-semibold mt-2 max-w-md">
          An interactive 3D adventure world with friendly animal teachers for young explorers aged 3–12.
        </p>

        {/* Loading Bar & Start Button */}
        <div className="w-full mt-6">
          {!isReady ? (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-black text-slate-600">
                <span>Preparing ANIMO Island...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-sky-100 h-4 rounded-full border-2 border-sky-300 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-yellow-400 via-emerald-400 to-sky-400 h-full transition-all duration-150 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <motion.button
              initial={{ scale: 0.95 }}
              animate={reducedMotion ? { scale: 1 } : { scale: [1, 1.04, 1] }}
              transition={reducedMotion ? undefined : { duration: 1.4, repeat: Infinity }}
              onClick={handleStart}
              className="w-full btn-cartoon bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-slate-900 font-black text-xl py-4 rounded-2xl border-3 border-emerald-600 flex items-center justify-center gap-3 cursor-pointer shadow-xl"
            >
              <Play className="w-7 h-7 fill-slate-900" /> Start Learning!
            </motion.button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
