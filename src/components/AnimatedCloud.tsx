import React from 'react';
import { motion } from 'motion/react';

interface AnimatedCloudProps {
  top: string;
  left?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  duration?: number;
  reverse?: boolean;
  opacity?: number;
  className?: string;
}

export const AnimatedCloud: React.FC<AnimatedCloudProps> = ({
  top,
  size = 'md',
  duration = 25,
  reverse = false,
  opacity = 0.85,
  className = '',
}) => {
  const sizeMap = {
    sm: 'w-24 h-10',
    md: 'w-36 h-14',
    lg: 'w-52 h-20',
    xl: 'w-72 h-28',
  };

  return (
    <motion.div
      initial={{ x: reverse ? '100vw' : '-20vw' }}
      animate={{ x: reverse ? '-30vw' : '110vw' }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'linear',
      }}
      style={{ top, opacity }}
      className={`absolute pointer-events-none z-1 ${sizeMap[size]} ${className}`}
    >
      <svg viewBox="0 0 200 90" className="w-full h-full drop-shadow-sm">
        <path
          d="M 30,65 
             A 25,25 0 0,1 45,25 
             A 35,35 0 0,1 110,18 
             A 30,30 0 0,1 165,35 
             A 25,25 0 0,1 175,65 
             Z"
          fill="#FFFFFF"
        />
        {/* Soft highlight / shading layer inside cloud */}
        <path
          d="M 40,65 A 20,20 0 0,1 55,35 A 30,30 0 0,1 110,26 Z"
          fill="#F0F9FF"
          opacity="0.6"
        />
      </svg>
    </motion.div>
  );
};
