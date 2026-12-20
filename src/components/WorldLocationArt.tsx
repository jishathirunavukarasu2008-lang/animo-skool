import React from 'react';
import { motion } from 'motion/react';

export const MathIslandArt: React.FC = () => (
  <svg viewBox="0 0 200 160" className="w-full h-full drop-shadow-2xl">
    <defs>
      <linearGradient id="mathIslandTop" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="100%" stopColor="#FDE047" />
      </linearGradient>
      <linearGradient id="mathIslandSide" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#CA8A04" />
        <stop offset="100%" stopColor="#854D0E" />
      </linearGradient>
      <linearGradient id="mathSeaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
    </defs>

    {/* 3D Water Ripples */}
    <motion.path
      d="M 0 135 Q 25 125 50 135 Q 75 145 100 135 Q 125 125 150 135 Q 175 145 200 135 L 200 160 L 0 160 Z"
      fill="url(#mathSeaGrad)"
      animate={{
        d: [
          "M 0 135 Q 25 128 50 135 Q 75 142 100 135 Q 125 128 150 135 Q 175 142 200 135 L 200 160 L 0 160 Z",
          "M 0 128 Q 25 138 50 128 Q 75 118 100 128 Q 125 138 150 128 Q 175 118 200 128 L 200 160 L 0 160 Z",
          "M 0 135 Q 25 128 50 135 Q 75 142 100 135 Q 125 128 150 135 Q 175 142 200 135 L 200 160 L 0 160 Z"
        ]
      }}
      transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
    />

    {/* 3D Island Drop Shadow */}
    <ellipse cx="100" cy="142" rx="75" ry="18" fill="#0369A1" opacity="0.4" />

    {/* 3D Isometric Island Thickness Base */}
    <path d="M 25 118 Q 100 138 175 118 L 175 128 Q 100 148 25 128 Z" fill="url(#mathIslandSide)" />

    {/* 3D Island Top Surface */}
    <ellipse cx="100" cy="118" rx="75" ry="22" fill="url(#mathIslandTop)" stroke="#EAB308" strokeWidth="3" />

    {/* 3D Palm Tree */}
    <path d="M 135 118 Q 142 75 148 42 L 155 42 Q 147 75 141 118 Z" fill="#78350F" />
    <motion.g
      animate={{ rotate: [-4, 4, -4], y: [-1, 1, -1] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '150px 42px' }}
    >
      <path d="M 150 42 Q 110 25 90 50 Q 125 40 150 42 Z" fill="#15803D" />
      <path d="M 150 42 Q 190 25 205 50 Q 172 40 150 42 Z" fill="#16A34A" />
      <path d="M 150 42 Q 145 5 125 -5 Q 140 20 150 42 Z" fill="#22C55E" />
      <path d="M 150 42 Q 170 0 185 -5 Q 165 20 150 42 Z" fill="#4ADE80" />
    </motion.g>

    {/* 3D Rotating Math Cube "1" */}
    <motion.g
      animate={{ y: [0, -10, 0], rotateY: [0, 180, 360] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      transform="translate(42, 40)"
    >
      {/* Front Face */}
      <polygon points="10,15 25,5 40,15 40,35 25,45 10,35" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
      {/* Top Face */}
      <polygon points="10,15 25,5 40,15 25,25" fill="#FCA5A5" />
      {/* Number */}
      <text x="22" y="32" fill="#FFFFFF" fontSize="18" fontWeight="900">1</text>
    </motion.g>

    {/* 3D Rotating Math Gem "+" */}
    <motion.g
      animate={{ y: [0, -12, 0], rotate: [-10, 10, -10] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
      transform="translate(85, 20)"
    >
      <polygon points="15,0 30,15 15,30 0,15" fill="#3B82F6" stroke="#1E40AF" strokeWidth="2.5" />
      <text x="7" y="22" fill="#FFFFFF" fontSize="20" fontWeight="900">+</text>
    </motion.g>

    {/* 3D Rotating Math Cube "2" */}
    <motion.g
      animate={{ y: [0, -14, 0], rotateY: [360, 180, 0] }}
      transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
      transform="translate(115, 38)"
    >
      <polygon points="10,15 25,5 40,15 40,35 25,45 10,35" fill="#10B981" stroke="#065F46" strokeWidth="2" />
      <polygon points="10,15 25,5 40,15 25,25" fill="#6EE7B7" />
      <text x="20" y="32" fill="#FFFFFF" fontSize="18" fontWeight="900">2</text>
    </motion.g>

    {/* 3D Rabbit Guide */}
    <g transform="translate(68, 70) scale(0.48)">
      <ellipse cx="42" cy="20" rx="8" ry="24" fill="#FBCFE8" stroke="#BE185D" strokeWidth="3.5" />
      <ellipse cx="78" cy="20" rx="8" ry="24" fill="#FBCFE8" stroke="#BE185D" strokeWidth="3.5" />
      <circle cx="60" cy="65" r="32" fill="#FDF2F8" stroke="#BE185D" strokeWidth="4" />
      <circle cx="48" cy="60" r="5" fill="#BE185D" />
      <circle cx="72" cy="60" r="5" fill="#BE185D" />
      <polygon points="60,67 55,72 65,72" fill="#F43F5E" />
    </g>
  </svg>
);

export const AbacusJungleArt: React.FC = () => (
  <svg viewBox="0 0 200 160" className="w-full h-full drop-shadow-2xl">
    <defs>
      <linearGradient id="beadRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FCA5A5" />
        <stop offset="50%" stopColor="#EF4444" />
        <stop offset="100%" stopColor="#7F1D1D" />
      </linearGradient>
      <linearGradient id="beadBlue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#93C5FD" />
        <stop offset="50%" stopColor="#3B82F6" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
      <linearGradient id="beadGreen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6EE7B7" />
        <stop offset="50%" stopColor="#10B981" />
        <stop offset="100%" stopColor="#064E3B" />
      </linearGradient>
    </defs>

    {/* Jungle Vines */}
    <motion.path
      d="M 0 15 Q 50 45 100 15 Q 150 45 200 15"
      fill="none"
      stroke="#15803D"
      strokeWidth="7"
      animate={{ y: [0, 5, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    />
    <circle cx="35" cy="30" r="14" fill="#22C55E" />
    <circle cx="165" cy="30" r="14" fill="#22C55E" />

    {/* 3D Abacus Outer Box Shadow */}
    <rect x="30" y="45" width="140" height="92" rx="12" fill="#451A03" opacity="0.6" />

    {/* 3D Wooden Abacus Frame */}
    <rect x="25" y="40" width="140" height="90" rx="12" fill="#78350F" stroke="#451A03" strokeWidth="6" />
    <rect x="35" y="50" width="120" height="70" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />

    {/* 3D Shiny Metallic Wires */}
    <line x1="55" y1="50" x2="55" y2="120" stroke="#94A3B8" strokeWidth="4" />
    <line x1="95" y1="50" x2="95" y2="120" stroke="#94A3B8" strokeWidth="4" />
    <line x1="135" y1="50" x2="135" y2="120" stroke="#94A3B8" strokeWidth="4" />

    {/* 3D Animated Sliding Sphere Beads */}
    <motion.circle
      cx="55"
      cy="65"
      r="10"
      fill="url(#beadRed)"
      stroke="#B91C1C"
      strokeWidth="1.5"
      animate={{ cy: [65, 90, 65] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
    />
    <circle cx="55" cy="108" r="10" fill="url(#beadRed)" stroke="#B91C1C" strokeWidth="1.5" />

    <circle cx="95" cy="65" r="10" fill="url(#beadBlue)" stroke="#1D4ED8" strokeWidth="1.5" />
    <motion.circle
      cx="95"
      cy="108"
      r="10"
      fill="url(#beadBlue)"
      stroke="#1D4ED8"
      strokeWidth="1.5"
      animate={{ cy: [108, 85, 108] }}
      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
    />

    <motion.circle
      cx="135"
      cy="70"
      r="10"
      fill="url(#beadGreen)"
      stroke="#047857"
      strokeWidth="1.5"
      animate={{ cy: [70, 100, 70] }}
      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
    />

    {/* 3D Floating Hand Gesture Badge */}
    <motion.g
      animate={{ scale: [1, 1.15, 1], y: [0, -6, 0] }}
      transition={{ duration: 2.4, repeat: Infinity }}
      transform="translate(10, 80)"
    >
      <circle cx="15" cy="15" r="15" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.5" />
      <text x="5" y="22" fontSize="16">🖐️</text>
    </motion.g>

    {/* Elephant Character */}
    <g transform="translate(132, 80) scale(0.42)">
      <circle cx="22" cy="58" r="22" fill="#A5F3FC" stroke="#0891B2" strokeWidth="3.5" />
      <circle cx="60" cy="60" r="32" fill="#CFF4FC" stroke="#0891B2" strokeWidth="4" />
      <circle cx="48" cy="52" r="4.5" fill="#0891B2" />
      <path d="M 60 62 C 60 80, 74 84, 72 96" fill="none" stroke="#0891B2" strokeWidth="8" strokeLinecap="round" />
    </g>
  </svg>
);

export const CodingCastleArt: React.FC = () => (
  <svg viewBox="0 0 200 160" className="w-full h-full drop-shadow-2xl">
    <defs>
      <linearGradient id="castleRoof" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#60A5FA" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
      <linearGradient id="castleWall" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#94A3B8" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
    </defs>

    {/* Castle Ground Shadow */}
    <ellipse cx="100" cy="142" rx="80" ry="16" fill="#1E293B" opacity="0.4" />

    {/* Main Castle Center */}
    <rect x="45" y="55" width="110" height="85" rx="6" fill="url(#castleWall)" stroke="#334155" strokeWidth="5" />

    {/* 3D Side Towers */}
    <rect x="22" y="35" width="32" height="105" rx="6" fill="#64748B" stroke="#334155" strokeWidth="5" />
    <rect x="146" y="35" width="32" height="105" rx="6" fill="#64748B" stroke="#334155" strokeWidth="5" />

    {/* 3D Conical Roofs */}
    <polygon points="38,8 14,35 62,35" fill="url(#castleRoof)" stroke="#1E40AF" strokeWidth="3" />
    <polygon points="162,8 138,35 186,35" fill="url(#castleRoof)" stroke="#1E40AF" strokeWidth="3" />

    {/* Castle Archway */}
    <path d="M 85 140 L 85 100 Q 100 82 115 100 L 115 140 Z" fill="#78350F" stroke="#451A03" strokeWidth="4" />

    {/* Glowing Windows */}
    <motion.rect
      x="30"
      y="50"
      width="16"
      height="24"
      rx="8"
      fill="#FBBF24"
      animate={{ opacity: [0.4, 1, 0.4] }}
      transition={{ duration: 1.8, repeat: Infinity }}
    />
    <motion.rect
      x="154"
      y="50"
      width="16"
      height="24"
      rx="8"
      fill="#FBBF24"
      animate={{ opacity: [1, 0.4, 1] }}
      transition={{ duration: 1.8, repeat: Infinity }}
    />

    {/* 3D Holographic Code Blocks Floating */}
    <motion.g
      animate={{ y: [0, -10, 0], rotateY: [0, 360] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      transform="translate(68, 20)"
    >
      <rect x="0" y="0" width="36" height="22" rx="6" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
      <text x="6" y="16" fill="#FFFFFF" fontSize="13" fontWeight="900">{"</>"}</text>
    </motion.g>

    <motion.g
      animate={{ y: [0, -12, 0], rotate: [-8, 8, -8] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
      transform="translate(112, 12)"
    >
      <rect x="0" y="0" width="32" height="22" rx="6" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
      <text x="8" y="16" fill="#FFFFFF" fontSize="14" fontWeight="900">{"{}"}</text>
    </motion.g>

    {/* Fox Character */}
    <g transform="translate(10, 82) scale(0.42)">
      <polygon points="30,50 20,16 50,38" fill="#EA580C" stroke="#9A3412" strokeWidth="3.5" />
      <polygon points="90,50 100,16 70,38" fill="#EA580C" stroke="#9A3412" strokeWidth="3.5" />
      <path d="M 24 54 C 24 35, 96 35, 96 54 C 96 82, 60 98, 60 98 Z" fill="#F97316" stroke="#9A3412" strokeWidth="4.5" />
      <circle cx="60" cy="84" r="5" fill="#1E293B" />
    </g>
  </svg>
);

export const LogicForestArt: React.FC = () => (
  <svg viewBox="0 0 200 160" className="w-full h-full drop-shadow-2xl">
    {/* 3D Layered Trees */}
    <polygon points="60,20 20,95 100,95" fill="#15803D" stroke="#166534" strokeWidth="4" />
    <polygon points="60,40 32,112 88,112" fill="#16A34A" />

    <polygon points="142,30 108,105 176,105" fill="#047857" stroke="#065F46" strokeWidth="4" />
    <polygon points="142,50 120,118 164,118" fill="#059669" />

    {/* Tree Trunks */}
    <rect x="54" y="112" width="12" height="30" fill="#78350F" />
    <rect x="136" y="118" width="12" height="24" fill="#78350F" />

    {/* 3D Floating Puzzle Block */}
    <motion.g
      animate={{ y: [0, -14, 0], rotate: [-10, 10, -10] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      transform="translate(78, 32)"
    >
      <rect x="0" y="0" width="38" height="38" rx="8" fill="#C084FC" stroke="#7E22CE" strokeWidth="3" />
      <circle cx="19" cy="0" r="7" fill="#C084FC" stroke="#7E22CE" strokeWidth="3" />
      <circle cx="38" cy="19" r="7" fill="#C084FC" stroke="#7E22CE" strokeWidth="3" />
      <text x="12" y="26" fontSize="18">🧩</text>
    </motion.g>

    {/* Glowing Fireflies */}
    <motion.circle
      cx="40"
      cy="45"
      r="5"
      fill="#FDE047"
      animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.5, 0.8] }}
      transition={{ duration: 1.8, repeat: Infinity }}
    />
    <motion.circle
      cx="160"
      cy="55"
      r="5"
      fill="#FDE047"
      animate={{ opacity: [1, 0.2, 1], scale: [1.4, 0.8, 1.4] }}
      transition={{ duration: 2.2, repeat: Infinity, delay: 0.6 }}
    />

    {/* Owl Guide Character */}
    <g transform="translate(132, 85) scale(0.42)">
      <ellipse cx="60" cy="65" rx="38" ry="40" fill="#A855F7" stroke="#6B21A8" strokeWidth="4.5" />
      <circle cx="44" cy="50" r="14" fill="#FFFFFF" stroke="#6B21A8" strokeWidth="3" />
      <circle cx="76" cy="50" r="14" fill="#FFFFFF" stroke="#6B21A8" strokeWidth="3" />
      <polygon points="60,56 54,64 66,64" fill="#F97316" />
    </g>
  </svg>
);

export const StoryKingdomArt: React.FC = () => (
  <svg viewBox="0 0 200 160" className="w-full h-full drop-shadow-2xl">
    {/* 3D Storybook Platform Shadow */}
    <ellipse cx="100" cy="140" rx="85" ry="16" fill="#78350F" opacity="0.4" />

    {/* 3D Open Fairytale Book Base */}
    <path d="M 18 118 Q 100 142 182 118 L 182 132 Q 100 154 18 132 Z" fill="#78350F" />
    <path d="M 22 108 Q 100 132 178 108 L 178 124 Q 100 148 22 124 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />

    {/* Animated 3D Book Pages */}
    <motion.path
      d="M 22 102 Q 100 78 100 118 Q 100 78 178 102 L 178 114 Q 100 88 100 124 Q 100 88 22 114 Z"
      fill="#FFFFFF"
      stroke="#F59E0B"
      strokeWidth="3.5"
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    />

    {/* 3D Story Castle Emerging from Page */}
    <rect x="75" y="42" width="50" height="52" fill="#F472B6" stroke="#BE185D" strokeWidth="3.5" />
    <polygon points="100,12 62,42 138,42" fill="#EAB308" stroke="#CA8A04" strokeWidth="3.5" />
    <path d="M 90 94 L 90 68 Q 100 58 110 68 L 110 94 Z" fill="#78350F" />

    {/* 3D Floating Magic Dust */}
    <motion.text
      x="38"
      y="50"
      fill="#EAB308"
      fontSize="22"
      animate={{ y: [50, 32, 50], scale: [1, 1.25, 1] }}
      transition={{ duration: 2.6, repeat: Infinity }}
    >
      ✨
    </motion.text>
    <motion.text
      x="148"
      y="52"
      fill="#EC4899"
      fontSize="24"
      animate={{ y: [52, 35, 52], scale: [1.2, 1, 1.2] }}
      transition={{ duration: 2.8, repeat: Infinity, delay: 0.4 }}
    >
      🌟
    </motion.text>

    {/* Bear Character */}
    <g transform="translate(12, 60) scale(0.42)">
      <circle cx="60" cy="58" r="36" fill="#B45309" stroke="#78350F" strokeWidth="4.5" />
      <path d="M 36 50 C 36 38, 84 38, 84 50 C 84 76, 60 88, 60 88 Z" fill="#FDE68A" />
      <circle cx="48" cy="50" r="5" fill="#78350F" />
      <circle cx="72" cy="50" r="5" fill="#78350F" />
    </g>
  </svg>
);

export const MusicValleyArt: React.FC = () => (
  <svg viewBox="0 0 200 160" className="w-full h-full drop-shadow-2xl">
    {/* 3D Rainbow Arch Layer */}
    <path d="M 15 135 A 85 85 0 0 1 185 135" fill="none" stroke="#EF4444" strokeWidth="7" />
    <path d="M 24 135 A 76 76 0 0 1 176 135" fill="none" stroke="#F97316" strokeWidth="7" />
    <path d="M 33 135 A 67 67 0 0 1 167 135" fill="none" stroke="#FACC15" strokeWidth="7" />
    <path d="M 42 135 A 58 58 0 0 1 158 135" fill="none" stroke="#22C55E" strokeWidth="7" />
    <path d="M 51 135 A 49 49 0 0 1 149 135" fill="none" stroke="#3B82F6" strokeWidth="7" />

    {/* 3D Musical Notes Floating in Spiral */}
    <motion.g
      animate={{ y: [0, -20, 0], rotate: [-10, 10, -10] }}
      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
      transform="translate(42, 45)"
    >
      <text x="0" y="0" fill="#EC4899" fontSize="28" fontWeight="900">🎵</text>
    </motion.g>

    <motion.g
      animate={{ y: [0, -25, 0], rotate: [10, -10, 10] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
      transform="translate(90, 25)"
    >
      <text x="0" y="0" fill="#8B5CF6" fontSize="32" fontWeight="900">🎶</text>
    </motion.g>

    <motion.g
      animate={{ y: [0, -22, 0], rotate: [-12, 12, -12] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
      transform="translate(132, 48)"
    >
      <text x="0" y="0" fill="#10B981" fontSize="26" fontWeight="900">🎵</text>
    </motion.g>

    {/* Parrot Character */}
    <g transform="translate(68, 65) scale(0.42)">
      <circle cx="60" cy="58" r="36" fill="#22C55E" stroke="#15803D" strokeWidth="4.5" />
      <path d="M 60 54 Q 80 56 72 78 Q 60 70 60 54 Z" fill="#F97316" stroke="#C2410C" strokeWidth="2.5" />
      <circle cx="48" cy="48" r="6" fill="#FFFFFF" />
      <circle cx="48" cy="48" r="3" fill="#15803D" />
    </g>
  </svg>
);

export const RewardCastleArt: React.FC = () => (
  <svg viewBox="0 0 200 160" className="w-full h-full drop-shadow-2xl">
    {/* 3D Glowing Golden Pedestal */}
    <motion.ellipse
      cx="100"
      cy="138"
      rx="70"
      ry="20"
      fill="#FBBF24"
      animate={{ scale: [1, 1.08, 1], opacity: [0.8, 1, 0.8] }}
      transition={{ duration: 2, repeat: Infinity }}
    />

    {/* 3D Golden Trophy Cup */}
    <path d="M 48 38 L 152 38 L 136 92 Q 100 120 64 92 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="6" />
    <path d="M 58 44 L 142 44 L 128 86 Q 100 108 72 86 Z" fill="#FBBF24" />

    {/* 3D Handles */}
    <path d="M 48 44 C 15 44 15 82 64 88" fill="none" stroke="#B45309" strokeWidth="6" />
    <path d="M 152 44 C 185 44 185 82 136 88" fill="none" stroke="#B45309" strokeWidth="6" />

    {/* Overflowing 3D Crown & Stars */}
    <motion.g
      animate={{ y: [0, -12, 0], scale: [1, 1.15, 1] }}
      transition={{ duration: 2, repeat: Infinity }}
      transform="translate(72, 10)"
    >
      <text x="0" y="0" fontSize="32">⭐</text>
    </motion.g>

    <motion.g
      animate={{ y: [0, -15, 0], scale: [1.1, 1.25, 1.1] }}
      transition={{ duration: 2.2, repeat: Infinity, delay: 0.3 }}
      transform="translate(102, 5)"
    >
      <text x="0" y="0" fontSize="36">👑</text>
    </motion.g>
  </svg>
);
