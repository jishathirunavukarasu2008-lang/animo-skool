import React from 'react';
import { motion } from 'motion/react';
import { AnimalType, AnimalState } from '../types';

interface AnimalCharacterProps {
  animal: AnimalType;
  state?: AnimalState;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  speechBubble?: string;
  onClick?: () => void;
  className?: string;
}

export const AnimalCharacter: React.FC<AnimalCharacterProps> = ({
  animal,
  state = 'idle',
  size = 'md',
  speechBubble,
  onClick,
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-28 h-28',
    lg: 'w-40 h-40',
    xl: 'w-56 h-56',
  };

  const getAnimationProps = () => {
    switch (state) {
      case 'happy':
      case 'celebrate':
        return {
          y: [0, -16, 0, -8, 0],
          rotate: [0, -5, 5, -3, 0],
          scale: [1, 1.08, 1],
          transition: { duration: 0.8, repeat: Infinity, repeatType: 'loop' as const },
        };
      case 'talking':
        return {
          scale: [1, 1.03, 1],
          transition: { duration: 0.4, repeat: Infinity },
        };
      case 'encouraging':
        return {
          rotate: [-4, 4, -4],
          transition: { duration: 1.2, repeat: Infinity },
        };
      case 'thinking':
        return {
          rotate: [0, 8, 0],
          transition: { duration: 2, repeat: Infinity },
        };
      case 'idle':
      default:
        return {
          y: [0, -6, 0],
          transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' as const },
        };
    }
  };

  const renderSVG = () => {
    switch (animal) {
      case 'panda':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md">
            {/* Panda Ears */}
            <circle cx="28" cy="28" r="16" fill="#1e293b" />
            <circle cx="92" cy="28" r="16" fill="#1e293b" />
            <circle cx="28" cy="28" r="8" fill="#f43f5e" opacity="0.3" />
            <circle cx="92" cy="28" r="8" fill="#f43f5e" opacity="0.3" />
            {/* Panda Head */}
            <circle cx="60" cy="62" r="42" fill="#ffffff" stroke="#1e293b" strokeWidth="4" />
            {/* Eye Patches */}
            <ellipse cx="44" cy="56" rx="13" ry="16" fill="#1e293b" transform="rotate(-12 44 56)" />
            <ellipse cx="76" cy="56" rx="13" ry="16" fill="#1e293b" transform="rotate(12 76 56)" />
            {/* Eyes */}
            <circle cx="44" cy="54" r="5" fill="#ffffff" />
            <circle cx="76" cy="54" r="5" fill="#ffffff" />
            <circle cx="46" cy="53" r="2" fill="#1e293b" />
            <circle cx="78" cy="53" r="2" fill="#1e293b" />
            {/* Nose & Mouth */}
            <ellipse cx="60" cy="68" rx="7" ry="5" fill="#1e293b" />
            <path d="M 52 74 Q 60 82 68 74" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
            {/* Cheeks */}
            <circle cx="34" cy="68" r="7" fill="#fda4af" opacity="0.6" />
            <circle cx="86" cy="68" r="7" fill="#fda4af" opacity="0.6" />
            {/* Bamboo Scarf / Star Badge */}
            <path d="M 36 94 Q 60 106 84 94" fill="none" stroke="#22c55e" strokeWidth="8" strokeLinecap="round" />
            <polygon points="60,90 62,95 67,95 63,98 65,103 60,100 55,103 57,98 53,95 58,95" fill="#fbbf24" />
          </svg>
        );

      case 'rabbit':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md">
            {/* Rabbit Ears */}
            <ellipse cx="42" cy="22" rx="10" ry="28" fill="#fbcfe8" stroke="#be185d" strokeWidth="3.5" transform="rotate(-8 42 22)" />
            <ellipse cx="42" cy="22" rx="5" ry="18" fill="#f472b6" transform="rotate(-8 42 22)" />
            <ellipse cx="78" cy="22" rx="10" ry="28" fill="#fbcfe8" stroke="#be185d" strokeWidth="3.5" transform="rotate(8 78 22)" />
            <ellipse cx="78" cy="22" rx="5" ry="18" fill="#f472b6" transform="rotate(8 78 22)" />
            {/* Head */}
            <circle cx="60" cy="68" r="38" fill="#fdf2f8" stroke="#be185d" strokeWidth="4" />
            {/* Eyes */}
            <circle cx="45" cy="62" r="6" fill="#be185d" />
            <circle cx="75" cy="62" r="6" fill="#be185d" />
            <circle cx="47" cy="60" r="2.5" fill="#ffffff" />
            <circle cx="77" cy="60" r="2.5" fill="#ffffff" />
            {/* Nose & Mouth */}
            <polygon points="60,69 56,73 64,73" fill="#f43f5e" />
            <path d="M 54 77 Q 60 83 66 77" fill="none" stroke="#be185d" strokeWidth="3" strokeLinecap="round" />
            {/* Carrot accessory on ear */}
            <polygon points="82,28 92,34 84,40" fill="#f97316" />
            <path d="M 82 28 Q 80 24 78 26" stroke="#22c55e" strokeWidth="3" fill="none" />
          </svg>
        );

      case 'elephant':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md">
            {/* Large Ears */}
            <circle cx="22" cy="58" r="24" fill="#a5f3fc" stroke="#0891b2" strokeWidth="3.5" />
            <circle cx="98" cy="58" r="24" fill="#a5f3fc" stroke="#0891b2" strokeWidth="3.5" />
            <circle cx="22" cy="58" r="14" fill="#67e8f9" opacity="0.6" />
            <circle cx="98" cy="58" r="14" fill="#67e8f9" opacity="0.6" />
            {/* Head */}
            <circle cx="60" cy="60" r="36" fill="#cff4fc" stroke="#0891b2" strokeWidth="4" />
            {/* Eyes */}
            <circle cx="46" cy="52" r="5" fill="#0891b2" />
            <circle cx="74" cy="52" r="5" fill="#0891b2" />
            <circle cx="48" cy="50" r="2" fill="#ffffff" />
            <circle cx="76" cy="50" r="2" fill="#ffffff" />
            {/* Trunk */}
            <path d="M 60 62 C 60 78, 72 82, 70 92 C 68 98, 58 96, 56 90" fill="none" stroke="#0891b2" strokeWidth="8" strokeLinecap="round" />
            {/* Abacus Beads Hat */}
            <rect x="42" y="20" width="36" height="10" rx="3" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
            <circle cx="50" cy="25" r="3" fill="#ef4444" />
            <circle cx="60" cy="25" r="3" fill="#3b82f6" />
            <circle cx="70" cy="25" r="3" fill="#22c55e" />
          </svg>
        );

      case 'fox':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md">
            {/* Fox Ears */}
            <polygon points="30,50 20,16 50,38" fill="#ea580c" stroke="#9a3412" strokeWidth="3" />
            <polygon points="32,46 25,22 46,38" fill="#ffedd5" />
            <polygon points="90,50 100,16 70,38" fill="#ea580c" stroke="#9a3412" strokeWidth="3" />
            <polygon points="88,46 95,22 74,38" fill="#ffedd5" />
            {/* Head */}
            <path d="M 24 54 C 24 35, 96 35, 96 54 C 96 82, 60 98, 60 98 C 60 98, 24 82, 24 54 Z" fill="#f97316" stroke="#9a3412" strokeWidth="4" />
            {/* White Cheeks */}
            <path d="M 25 56 Q 48 85 60 95 Q 72 85 95 56 Q 60 70 25 56 Z" fill="#ffffff" />
            {/* Glasses / Coding Headset */}
            <rect x="36" y="46" width="20" height="14" rx="4" fill="#38bdf8" opacity="0.6" stroke="#0284c7" strokeWidth="2" />
            <rect x="64" y="46" width="20" height="14" rx="4" fill="#38bdf8" opacity="0.6" stroke="#0284c7" strokeWidth="2" />
            <line x1="56" y1="52" x2="64" y2="52" stroke="#0284c7" strokeWidth="3" />
            {/* Nose & Smile */}
            <circle cx="60" cy="84" r="5" fill="#1e293b" />
          </svg>
        );

      case 'owl':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md">
            {/* Body */}
            <ellipse cx="60" cy="65" rx="38" ry="40" fill="#a855f7" stroke="#6b21a8" strokeWidth="4" />
            {/* Belly feathers */}
            <ellipse cx="60" cy="74" rx="24" ry="24" fill="#f3e8ff" />
            <path d="M 50 68 Q 60 74 70 68" fill="none" stroke="#c084fc" strokeWidth="3" />
            <path d="M 52 76 Q 60 82 68 76" fill="none" stroke="#c084fc" strokeWidth="3" />
            {/* Large Wise Eyes */}
            <circle cx="44" cy="50" r="16" fill="#ffffff" stroke="#6b21a8" strokeWidth="3" />
            <circle cx="76" cy="50" r="16" fill="#ffffff" stroke="#6b21a8" strokeWidth="3" />
            <circle cx="44" cy="50" r="8" fill="#fbbf24" />
            <circle cx="76" cy="50" r="8" fill="#fbbf24" />
            <circle cx="46" cy="48" r="3" fill="#1e293b" />
            <circle cx="78" cy="48" r="3" fill="#1e293b" />
            {/* Beak */}
            <polygon points="60,56 54,64 66,64" fill="#f97316" />
            {/* Graduation Cap */}
            <polygon points="60,12 24,24 60,32 96,24" fill="#1e293b" />
            <rect x="46" y="24" width="28" height="8" fill="#1e293b" />
            <line x1="88" y1="26" x2="94" y2="38" stroke="#eab308" strokeWidth="3" />
            <circle cx="94" cy="39" r="3" fill="#eab308" />
          </svg>
        );

      case 'monkey':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md">
            {/* Ears */}
            <circle cx="22" cy="56" r="16" fill="#b45309" stroke="#78350f" strokeWidth="3" />
            <circle cx="22" cy="56" r="8" fill="#fde68a" />
            <circle cx="98" cy="56" r="16" fill="#b45309" stroke="#78350f" strokeWidth="3" />
            <circle cx="98" cy="56" r="8" fill="#fde68a" />
            {/* Head */}
            <circle cx="60" cy="58" r="36" fill="#b45309" stroke="#78350f" strokeWidth="4" />
            {/* Face mask */}
            <path d="M 36 50 C 36 38, 84 38, 84 50 C 84 76, 60 88, 60 88 C 60 88, 36 76, 36 50 Z" fill="#fde68a" />
            {/* Eyes */}
            <circle cx="48" cy="50" r="5" fill="#78350f" />
            <circle cx="72" cy="50" r="5" fill="#78350f" />
            <circle cx="50" cy="48" r="2" fill="#ffffff" />
            <circle cx="74" cy="48" r="2" fill="#ffffff" />
            {/* Nose & big grin */}
            <ellipse cx="60" cy="62" rx="5" ry="4" fill="#78350f" />
            <path d="M 46 68 Q 60 80 74 68" fill="none" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
            {/* Banana Hat */}
            <path d="M 44 24 Q 60 14 76 26 C 72 32, 48 32, 44 24 Z" fill="#eab308" stroke="#ca8a04" strokeWidth="2" />
          </svg>
        );

      case 'parrot':
      default:
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md">
            {/* Head & Body */}
            <circle cx="60" cy="58" r="36" fill="#22c55e" stroke="#15803d" strokeWidth="4" />
            <path d="M 28 60 Q 18 80 32 94" fill="none" stroke="#ef4444" strokeWidth="8" strokeLinecap="round" />
            <path d="M 92 60 Q 102 80 88 94" fill="none" stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" />
            {/* Cheeks */}
            <circle cx="42" cy="62" r="6" fill="#facc15" />
            <circle cx="78" cy="62" r="6" fill="#facc15" />
            {/* Big Parrot Beak */}
            <path d="M 60 54 Q 78 56 70 76 Q 60 68 60 54 Z" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
            {/* Eyes */}
            <circle cx="48" cy="48" r="7" fill="#ffffff" stroke="#15803d" strokeWidth="2" />
            <circle cx="48" cy="48" r="4" fill="#15803d" />
            <circle cx="50" cy="46" r="1.5" fill="#ffffff" />
            {/* Headphone DJ set */}
            <path d="M 28 50 C 28 20, 92 20, 92 50" fill="none" stroke="#1e293b" strokeWidth="5" />
            <rect x="20" y="44" width="12" height="20" rx="4" fill="#ec4899" />
            <rect x="88" y="44" width="12" height="20" rx="4" fill="#ec4899" />
          </svg>
        );
    }
  };

  return (
    <div className={`relative inline-flex flex-col items-center cursor-pointer select-none ${className}`} onClick={onClick}>
      {speechBubble && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          className="absolute -top-16 z-20 bg-white text-slate-800 text-xs sm:text-sm font-bold px-3.5 py-2 rounded-2xl shadow-xl border-2 border-yellow-400 whitespace-nowrap max-w-xs text-center"
        >
          {speechBubble}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-b-2 border-r-2 border-yellow-400 rotate-45" />
        </motion.div>
      )}

      <motion.div animate={getAnimationProps()} className={`${sizeClasses[size]} relative`}>
        {renderSVG()}
      </motion.div>
    </div>
  );
};
