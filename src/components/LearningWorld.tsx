import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import {
  MathIslandArt,
  AbacusJungleArt,
  CodingCastleArt,
  LogicForestArt,
} from './WorldLocationArt';
import { audioService } from '../services/audioService';
import { useApp } from '../context/AppContext';

interface MapLocation {
  id: string;
  title: string;
  subtitle: string;
  path: string;
  colorTheme: string;
  borderColor: string;
  badge: string;
  artComponent: React.ReactNode;
}

export const LearningWorld: React.FC = () => {
  const navigate = useNavigate();
  const { speakText } = useApp();
  const [hoveredLocationId, setHoveredLocationId] = useState<string | null>(null);
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  
const locations: MapLocation[] = [
  {
    id: 'math',
    title: 'Math Island',
    subtitle: "Let's play with numbers & shapes! 🔢",
    path: '/math',
    colorTheme: 'bg-gradient-to-br from-yellow-300 to-amber-400',
    borderColor: 'border-yellow-600',
    badge: '🏝️ Numbers',
    artComponent: <MathIslandArt />,
  },
  {
    id: 'abacus',
    title: 'Abacus Jungle',
    subtitle: 'Hand gesture bead counting! ✋',
    path: '/abacus',
    colorTheme: 'bg-gradient-to-br from-emerald-300 to-teal-400',
    borderColor: 'border-emerald-700',
    badge: '🐘 Gestures',
    artComponent: <AbacusJungleArt />,
  },
  {
    id: 'coding',
    title: 'Coding Castle',
    subtitle: 'Guide Felix Fox with block logic! 🦊',
    path: '/coding',
    colorTheme: 'bg-gradient-to-br from-sky-300 to-blue-500',
    borderColor: 'border-blue-700',
    badge: '🏰 Code',
    artComponent: <CodingCastleArt />,
  },
  {
    id: 'logic',
    title: 'Logic Forest',
    subtitle: 'Patterns, puzzles & memory cards! 🧩',
    path: '/logic',
    colorTheme: 'bg-gradient-to-br from-purple-300 to-indigo-500',
    borderColor: 'border-purple-700',
    badge: '🌳 Puzzles',
    artComponent: <LogicForestArt />,
  },
];

  const handleLocationHover = (loc: MapLocation) => {
    setHoveredLocationId(loc.id);
    audioService.playPop();
  };

  const handleLocationClick = (loc: MapLocation) => {
    audioService.playSuccess();
    setSelectedLocationId(loc.id);
    speakText(`Welcome to ${loc.title}!`);

    // Bounce & sparkle transition before navigation
    setTimeout(() => {
      navigate(loc.path);
    }, 400);
  };

  return (
    <div className="w-full max-w-6xl mx-auto py-4 px-2 sm:px-6 [perspective:1200px]">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {locations.map((loc, idx) => {
          const isHovered = hoveredLocationId === loc.id;
          const isSelected = selectedLocationId === loc.id;

          return (
            <motion.div
              key={loc.id}
              initial={{ scale: 0.8, opacity: 0, y: 30, rotateX: 10 }}
              animate={{
                scale: isSelected ? 1.15 : isHovered ? 1.06 : 1,
                opacity: 1,
                y: isHovered ? -8 : 0,
                rotateX: isHovered ? 6 : [0, 3, 0, -3, 0],
                rotateY: isHovered ? -6 : [0, -3, 0, 3, 0],
              }}
              transition={{
                delay: idx * 0.08,
                type: 'spring',
                stiffness: 260,
                damping: 20,
                rotateX: isHovered ? { duration: 0.2 } : { duration: 6, repeat: Infinity, ease: 'easeInOut' },
                rotateY: isHovered ? { duration: 0.2 } : { duration: 7, repeat: Infinity, ease: 'easeInOut' },
              }}
              onMouseEnter={() => handleLocationHover(loc)}
              onMouseLeave={() => setHoveredLocationId(null)}
              onClick={() => handleLocationClick(loc)}
              className={`relative rounded-3xl p-4 sm:p-5 border-4 ${loc.borderColor} ${loc.colorTheme} cursor-pointer shadow-2xl button-pop cartoon-shadow group select-none overflow-hidden [transform-style:preserve-3d] transition-shadow duration-300`}
            >
              {/* 3D Depth Layer Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/20 pointer-events-none rounded-3xl" />

              {/* Sparkle Overlay on Hover / Click */}
              {(isHovered || isSelected) && (
                <div className="absolute inset-0 pointer-events-none bg-white/20 animate-pulse z-20 flex items-center justify-center text-4xl">
                  ✨
                </div>
              )}

              {/* Location Badge */}
              <div className="flex items-center justify-between mb-2 [transform:translateZ(20px)]">
                <span className="bg-white/95 text-slate-900 font-black text-xs px-3.5 py-1 rounded-full shadow-lg border-2 border-white uppercase tracking-wider">
                  {loc.badge}
                </span>
                <span className="text-2xl group-hover:scale-130 transition-transform [transform:translateZ(30px)]">
                  🚀
                </span>
              </div>

              {/* 3D Art Illustration Stage */}
              <div className="w-full h-36 sm:h-44 my-2 flex items-center justify-center bg-white/40 backdrop-blur-xs rounded-2xl p-2 border-2 border-white/80 shadow-inner [transform:translateZ(25px)] group-hover:[transform:translateZ(40px)] transition-transform duration-300">
                {loc.artComponent}
              </div>

              {/* Title & Subtitle */}
              <div className="mt-3 text-center [transform:translateZ(20px)]">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight group-hover:text-white transition-colors drop-shadow-xs">
                  {loc.title}
                </h3>
                <p className="text-xs sm:text-sm font-extrabold text-slate-800/90 mt-1 line-clamp-1">
                  {loc.subtitle}
                </p>
              </div>

              {/* Action Button */}
              <div className="mt-3 text-center [transform:translateZ(30px)]">
                <button className="btn-cartoon bg-white hover:bg-yellow-300 text-slate-900 font-black text-xs sm:text-sm px-5 py-2 rounded-2xl border-2 border-slate-800 shadow-lg">
                  Enter Adventure 🌟
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
