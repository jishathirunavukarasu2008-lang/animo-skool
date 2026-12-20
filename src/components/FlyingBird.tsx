import React from 'react';
import { motion } from 'motion/react';

interface FlyingBirdProps {
  top: string;
  duration?: number;
  delay?: number;
  scale?: number;
  color?: string;
}

export const FlyingBird: React.FC<FlyingBirdProps> = ({
  top,
  duration = 18,
  delay = 0,
  scale = 1,
  color = '#2563EB',
}) => {
  return (
    <motion.div
      initial={{ x: '-10vw', y: 0 }}
      animate={{
        x: '110vw',
        y: [0, -25, 10, -20, 0],
      }}
      transition={{
        x: { duration, repeat: Infinity, ease: 'linear', delay },
        y: { duration: duration / 2, repeat: Infinity, ease: 'easeInOut' },
      }}
      style={{ top, transform: `scale(${scale})` }}
      className="absolute pointer-events-none z-2 w-10 h-8"
    >
      <motion.svg
        viewBox="0 0 60 40"
        className="w-full h-full drop-shadow-xs"
        animate={{
          scaleY: [1, 0.4, 1, 0.4, 1],
        }}
        transition={{
          duration: 0.6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* Cartoon bird wings & body */}
        <path
          d="M 5,20 Q 20,5 30,20 Q 40,5 55,20 Q 30,30 5,20 Z"
          fill={color}
        />
        <circle cx="48" cy="18" r="3" fill="#FFFFFF" />
        <circle cx="49" cy="18" r="1.5" fill="#1E293B" />
        <polygon points="54,18 60,20 54,22" fill="#F97316" />
      </motion.svg>
    </motion.div>
  );
};
