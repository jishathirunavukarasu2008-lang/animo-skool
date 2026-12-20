import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { audioService } from '../services/audioService';

interface AnimatedOwlProps {
  className?: string;
}

const OWL_SPEECHES = [
  'Hi little explorer! 👋 Welcome to ANIMO SKOOL!',
  'Where shall we go today? Choose an adventure! 🚀',
  "Let's learn something amazing together!",
  'Try Math Island or Coding Castle today! 🏰',
  'You get stars ⭐ every time you complete a puzzle!',
];

export const AnimatedOwl: React.FC<AnimatedOwlProps> = ({ className = '' }) => {
  const { speakText } = useApp();
  const [speechIdx, setSpeechIdx] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isFlapping, setIsFlapping] = useState(false);
  const [showSpeech, setShowSpeech] = useState(true);

  useEffect(() => {
    // Initial welcome voice
    const timer = setTimeout(() => {
      speakText('Hi little explorer! Welcome to ANIMO SKOOL!');
    }, 1200);

    // Periodic blinking & speech rotation
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 250);
    }, 3500);

    const speechInterval = setInterval(() => {
      setSpeechIdx(prev => (prev + 1) % OWL_SPEECHES.length);
    }, 8000);

    return () => {
      clearTimeout(timer);
      clearInterval(blinkInterval);
      clearInterval(speechInterval);
    };
  }, []);

  const handleOwlClick = () => {
    audioService.playPop();
    setIsFlapping(true);
    setTimeout(() => setIsFlapping(false), 1200);

    const nextIdx = (speechIdx + 1) % OWL_SPEECHES.length;
    setSpeechIdx(nextIdx);
    setShowSpeech(true);
    speakText(OWL_SPEECHES[nextIdx]);
  };

  return (
    <motion.div
      initial={{ y: -150, x: -80, opacity: 0, scale: 0.5 }}
      animate={{ y: 0, x: 0, opacity: 1, scale: 1 }}
      transition={{ duration: 1.2, type: 'spring', bounce: 0.4 }}
      className={`relative inline-flex flex-col items-center cursor-pointer select-none ${className}`}
      onClick={handleOwlClick}
    >
      {/* Speech Bubble */}
      <AnimatePresence mode="wait">
        {showSpeech && (
          <motion.div
            key={speechIdx}
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute -top-20 z-30 bg-white text-slate-800 text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-2xl shadow-2xl border-3 border-purple-400 max-w-xs text-center cartoon-shadow"
          >
            {OWL_SPEECHES[speechIdx]}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white border-b-3 border-r-3 border-purple-400 rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Owl Idle Bobbing & Flapping Body */}
      <motion.div
        animate={{
          y: [0, -10, 0],
          rotate: [0, 2, -2, 0],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="w-28 h-28 sm:w-36 sm:h-36 relative filter drop-shadow-xl button-pop"
      >
        <svg viewBox="0 0 140 140" className="w-full h-full">
          {/* Left Wing Flapping */}
          <motion.g
            animate={isFlapping ? { rotate: [-35, 10, -35] } : { rotate: [-5, 5, -5] }}
            transition={isFlapping ? { duration: 0.3, repeat: 4 } : { duration: 2, repeat: Infinity }}
            style={{ transformOrigin: '35px 70px' }}
          >
            <path d="M 35 65 Q 5 50 15 85 Q 35 85 35 65 Z" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="3" />
          </motion.g>

          {/* Right Wing Flapping */}
          <motion.g
            animate={isFlapping ? { rotate: [35, -10, 35] } : { rotate: [5, -5, 5] }}
            transition={isFlapping ? { duration: 0.3, repeat: 4 } : { duration: 2, repeat: Infinity }}
            style={{ transformOrigin: '105px 70px' }}
          >
            <path d="M 105 65 Q 135 50 125 85 Q 105 85 105 65 Z" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="3" />
          </motion.g>

          {/* Owl Body */}
          <ellipse cx="70" cy="75" rx="42" ry="46" fill="#A855F7" stroke="#5B21B6" strokeWidth="4" />
          
          {/* Belly Feathers */}
          <ellipse cx="70" cy="85" rx="28" ry="28" fill="#F3E8FF" />
          <path d="M 58 78 Q 70 85 82 78" fill="none" stroke="#C084FC" strokeWidth="3" strokeLinecap="round" />
          <path d="M 60 88 Q 70 95 80 88" fill="none" stroke="#C084FC" strokeWidth="3" strokeLinecap="round" />

          {/* Big Owl Eyes */}
          <circle cx="52" cy="58" r="18" fill="#FFFFFF" stroke="#5B21B6" strokeWidth="3" />
          <circle cx="88" cy="58" r="18" fill="#FFFFFF" stroke="#5B21B6" strokeWidth="3" />

          {isBlinking ? (
            <>
              {/* Blinking Eyelids */}
              <line x1="38" y1="58" x2="66" y2="58" stroke="#5B21B6" strokeWidth="4" strokeLinecap="round" />
              <line x1="74" y1="58" x2="102" y2="58" stroke="#5B21B6" strokeWidth="4" strokeLinecap="round" />
            </>
          ) : (
            <>
              {/* Pupils */}
              <circle cx="52" cy="58" r="9" fill="#FBBF24" />
              <circle cx="88" cy="58" r="9" fill="#FBBF24" />
              <circle cx="54" cy="56" r="4" fill="#1E293B" />
              <circle cx="90" cy="56" r="4" fill="#1E293B" />
              <circle cx="51" cy="54" r="1.5" fill="#FFFFFF" />
              <circle cx="87" cy="54" r="1.5" fill="#FFFFFF" />
            </>
          )}

          {/* Beak */}
          <polygon points="70,64 63,74 77,74" fill="#F97316" />

          {/* Graduation Cap */}
          <polygon points="70,16 28,30 70,40 112,30" fill="#1E293B" />
          <rect x="54" y="28" width="32" height="10" fill="#1E293B" />
          <line x1="102" y1="32" x2="108" y2="48" stroke="#EAB308" strokeWidth="3.5" />
          <circle cx="108" cy="49" r="3.5" fill="#EAB308" />
        </svg>
      </motion.div>
    </motion.div>
  );
};
