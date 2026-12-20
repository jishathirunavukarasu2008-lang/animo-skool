import React from 'react';
import { motion } from 'motion/react';

interface AnimatedTreeProps {
  type?: 'oak' | 'pine' | 'palm' | 'flowering';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const AnimatedTree: React.FC<AnimatedTreeProps> = ({
  type = 'oak',
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-16 h-24',
    md: 'w-24 h-36',
    lg: 'w-32 h-48',
  };

  const renderTreeSVG = () => {
    switch (type) {
      case 'palm':
        return (
          <svg viewBox="0 0 100 140" className="w-full h-full drop-shadow-md">
            {/* Trunk */}
            <path d="M 45 130 Q 40 80 50 40 L 58 40 Q 52 80 55 130 Z" fill="#9A3412" />
            <path d="M 46 120 Q 42 80 51 50" fill="none" stroke="#78350F" strokeWidth="2" />
            
            {/* Palm Leaves Swaying */}
            <motion.g
              animate={{ rotate: [-3, 3, -3] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '52px 40px' }}
            >
              <path d="M 52 40 Q 20 20 5 45 Q 30 35 52 40 Z" fill="#15803D" />
              <path d="M 52 40 Q 85 20 98 45 Q 70 35 52 40 Z" fill="#16A34A" />
              <path d="M 52 40 Q 50 0 35 -10 Q 48 15 52 40 Z" fill="#22C55E" />
              <path d="M 52 40 Q 65 -5 78 -10 Q 62 15 52 40 Z" fill="#4ADE80" />
            </motion.g>

            {/* Coconuts */}
            <circle cx="48" cy="42" r="5" fill="#78350F" />
            <circle cx="56" cy="43" r="5" fill="#78350F" />
          </svg>
        );

      case 'pine':
        return (
          <svg viewBox="0 0 100 140" className="w-full h-full drop-shadow-md">
            {/* Trunk */}
            <rect x="44" y="90" width="12" height="40" rx="3" fill="#78350F" />
            
            {/* Pine Canopy */}
            <motion.g
              animate={{ rotate: [-2, 2, -2] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '50px 100px' }}
            >
              <polygon points="50,10 15,65 85,65" fill="#14532D" />
              <polygon points="50,30 20,80 80,80" fill="#15803D" />
              <polygon points="50,50 25,95 75,95" fill="#16A34A" />
            </motion.g>
          </svg>
        );

      case 'flowering':
        return (
          <svg viewBox="0 0 100 140" className="w-full h-full drop-shadow-md">
            {/* Trunk */}
            <path d="M 44 130 Q 46 80 50 60 L 58 60 Q 54 80 56 130 Z" fill="#78350F" />
            
            {/* Canopy */}
            <motion.g
              animate={{ rotate: [-3, 3, -3], scale: [1, 1.02, 1] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '50px 70px' }}
            >
              <circle cx="50" cy="50" r="38" fill="#EC4899" />
              <circle cx="30" cy="55" r="24" fill="#F472B6" />
              <circle cx="70" cy="55" r="24" fill="#F472B6" />
              <circle cx="50" cy="30" r="24" fill="#F472B6" />

              {/* Flowers */}
              <circle cx="42" cy="40" r="6" fill="#FFFFFF" />
              <circle cx="42" cy="40" r="2.5" fill="#FBBF24" />
              <circle cx="62" cy="58" r="6" fill="#FFFFFF" />
              <circle cx="62" cy="58" r="2.5" fill="#FBBF24" />
              <circle cx="34" cy="62" r="5" fill="#FFFFFF" />
              <circle cx="34" cy="62" r="2" fill="#FBBF24" />
            </motion.g>
          </svg>
        );

      case 'oak':
      default:
        return (
          <svg viewBox="0 0 100 140" className="w-full h-full drop-shadow-md">
            {/* Trunk */}
            <path d="M 42 135 Q 46 85 50 55 L 58 55 Q 54 85 58 135 Z" fill="#78350F" />
            
            {/* Leaves */}
            <motion.g
              animate={{ rotate: [-2.5, 2.5, -2.5], y: [0, -2, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '50px 80px' }}
            >
              <circle cx="50" cy="50" r="36" fill="#15803D" />
              <circle cx="32" cy="58" r="25" fill="#16A34A" />
              <circle cx="68" cy="58" r="25" fill="#16A34A" />
              <circle cx="50" cy="32" r="25" fill="#22C55E" />
              <circle cx="42" cy="48" r="16" fill="#4ADE80" opacity="0.4" />
            </motion.g>
          </svg>
        );
    }
  };

  return (
    <div className={`relative inline-block ${sizeClasses[size]} ${className}`}>
      {renderTreeSVG()}
    </div>
  );
};

export const AnimatedButterfly: React.FC<{ top: string; left: string }> = ({ top, left }) => {
  return (
    <motion.div
      animate={{
        x: [0, 15, -10, 20, 0],
        y: [0, -20, -10, -30, 0],
        rotate: [-10, 15, -15, 10, -10],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      style={{ top, left }}
      className="absolute z-10 w-6 h-6 pointer-events-none"
    >
      <motion.svg
        viewBox="0 0 40 40"
        animate={{ scaleX: [1, 0.2, 1, 0.2, 1] }}
        transition={{ duration: 0.3, repeat: Infinity }}
      >
        <path d="M 20 20 Q 5 5 5 20 Q 5 35 20 20 Z" fill="#FF4081" />
        <path d="M 20 20 Q 35 5 35 20 Q 35 35 20 20 Z" fill="#FFEB3B" />
        <line x1="20" y1="12" x2="20" y2="28" stroke="#1E293B" strokeWidth="2" />
      </motion.svg>
    </motion.div>
  );
};
