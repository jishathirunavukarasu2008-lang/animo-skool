import React from 'react';
import { AvatarConfig } from '../types';
import { DEFAULT_AVATAR_CONFIG } from '../data/rewardsCatalog';

interface ChildAvatarPreviewProps {
  config?: AvatarConfig;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const bgMap: Record<string, string> = {
  sky: 'from-sky-300 via-cyan-200 to-emerald-200',
  meadow: 'from-emerald-300 via-lime-200 to-yellow-200',
  space: 'from-indigo-900 via-purple-800 to-fuchsia-700',
  rainbow: 'from-pink-300 via-yellow-200 to-sky-300',
  forest: 'from-teal-600 via-emerald-400 to-lime-300',
};

const sizeMap = {
  xs: 'w-9 h-9',
  sm: 'w-12 h-12',
  md: 'w-20 h-20',
  lg: 'w-28 h-28',
  xl: 'w-40 h-40',
};

export const ChildAvatarPreview: React.FC<ChildAvatarPreviewProps> = ({
  config,
  size = 'md',
  className = '',
}) => {
  const c = { ...DEFAULT_AVATAR_CONFIG, ...(config || {}) };
  const gradient = bgMap[c.background] || bgMap.sky;

  return (
    <div
      className={`relative rounded-full overflow-hidden bg-gradient-to-br ${gradient} border-3 border-white shadow-md flex items-center justify-center shrink-0 ${sizeMap[size]} ${className}`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full">
        {/* Cape behind */}
        {c.accessory === 'cape' && (
          <path d="M 24 85 L 14 120 L 106 120 L 96 85 Z" fill="#ef4444" opacity="0.9" />
        )}

        {/* Outfit / Torso */}
        <path
          d="M 28 120 C 28 88, 92 88, 92 120 Z"
          fill={c.outfit === 'astronaut' ? '#f8fafc' : c.outfit === 'wizard' ? '#7e22ce' : c.outfitColor}
          stroke="#1e293b"
          strokeWidth="3"
        />
        {c.outfit === 'astronaut' && (
          <rect x="46" y="98" width="28" height="14" rx="4" fill="#38bdf8" stroke="#1e293b" strokeWidth="2" />
        )}
        {c.outfit === 'explorer' && (
          <path d="M 48 92 L 60 108 L 72 92" fill="#fde047" stroke="#1e293b" strokeWidth="2" />
        )}
        {c.outfit === 'coder' && (
          <text x="60" y="110" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#fff">
            {'</>'}
          </text>
        )}

        {/* Hair Back */}
        {c.hairStyle === 'pigtails' && (
          <>
            <circle cx="24" cy="58" r="14" fill={c.hairColor} />
            <circle cx="96" cy="58" r="14" fill={c.hairColor} />
          </>
        )}
        {c.hairStyle === 'braids' && (
          <>
            <rect x="22" y="54" width="12" height="36" rx="6" fill={c.hairColor} />
            <rect x="86" y="54" width="12" height="36" rx="6" fill={c.hairColor} />
          </>
        )}
        {c.hairStyle === 'bob' && (
          <path d="M 26 56 C 24 22, 96 22, 94 56 L 94 82 L 26 82 Z" fill={c.hairColor} />
        )}

        {/* Head */}
        <circle cx="60" cy="58" r="28" fill={c.skinTone} stroke="#1e293b" strokeWidth="3" />

        {/* Hair Front */}
        {c.hairStyle === 'curly' && (
          <g fill={c.hairColor}>
            <circle cx="40" cy="36" r="12" />
            <circle cx="54" cy="30" r="13" />
            <circle cx="70" cy="31" r="13" />
            <circle cx="82" cy="38" r="11" />
          </g>
        )}
        {c.hairStyle === 'spiky' && (
          <polygon
            points="32,46 38,24 48,36 58,20 68,36 78,22 88,46 72,38 48,38"
            fill={c.hairColor}
          />
        )}
        {(c.hairStyle === 'short' || c.hairStyle === 'pigtails' || c.hairStyle === 'braids') && (
          <path d="M 32 52 C 34 26, 86 26, 88 52 C 76 40, 44 40, 32 52 Z" fill={c.hairColor} />
        )}
        {c.hairStyle === 'bob' && (
          <path d="M 32 50 C 36 28, 84 28, 88 50 C 74 42, 46 42, 32 50 Z" fill={c.hairColor} />
        )}

        {/* Eyes & Expression */}
        <circle cx="49" cy="58" r="3.6" fill="#1e293b" />
        {c.face === 'wink' ? (
          <path d="M 66 58 Q 71 54 76 58" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
        ) : (
          <circle cx="71" cy="58" r="3.6" fill="#1e293b" />
        )}

        {/* Cheeks */}
        <circle cx="41" cy="66" r="4.5" fill="#fb7185" opacity="0.45" />
        <circle cx="79" cy="66" r="4.5" fill="#fb7185" opacity="0.45" />

        {/* Mouth */}
        {c.face === 'curious' ? (
          <circle cx="60" cy="71" r="3.5" fill="#be123c" />
        ) : (
          <path d="M 51 69 Q 60 77 69 69" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
        )}

        {/* Accessories */}
        {c.accessory === 'glasses' && (
          <g fill="none" stroke="#0f172a" strokeWidth="2.5">
            <circle cx="49" cy="58" r="7.5" fill="#e0f2fe" fillOpacity="0.35" />
            <circle cx="71" cy="58" r="7.5" fill="#e0f2fe" fillOpacity="0.35" />
            <line x1="56.5" y1="58" x2="63.5" y2="58" />
          </g>
        )}
        {c.accessory === 'headphones' && (
          <g>
            <path d="M 28 58 C 28 22, 92 22, 92 58" fill="none" stroke="#334155" strokeWidth="4" />
            <rect x="23" y="50" width="8" height="16" rx="4" fill="#ec4899" />
            <rect x="89" y="50" width="8" height="16" rx="4" fill="#ec4899" />
          </g>
        )}
        {c.accessory === 'star_badge' && (
          <polygon
            points="75,98 77,103 82,103 78,106 80,111 75,108 70,111 72,106 68,103 73,103"
            fill="#facc15"
            stroke="#854d0e"
            strokeWidth="1"
          />
        )}

        {/* Hats */}
        {c.hat === 'crown' && (
          <polygon
            points="40,34 45,16 54,28 60,14 66,28 75,16 80,34"
            fill="#facc15"
            stroke="#ca8a04"
            strokeWidth="2.5"
          />
        )}
        {c.hat === 'cap' && (
          <g>
            <path d="M 32 38 C 36 18, 84 18, 88 38 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            <path d="M 32 38 L 96 38" stroke="#991b1b" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
        {c.hat === 'wizard_hat' && (
          <g>
            <polygon points="34,36 60,6 86,36" fill="#6366f1" stroke="#312e81" strokeWidth="2" />
            <ellipse cx="60" cy="36" rx="32" ry="6" fill="#4f46e5" stroke="#312e81" strokeWidth="2" />
          </g>
        )}
        {c.hat === 'beanie' && (
          <g>
            <path d="M 33 40 C 35 18, 85 18, 87 40 Z" fill="#14b8a6" stroke="#0f766e" strokeWidth="2" />
            <circle cx="60" cy="17" r="5" fill="#fde047" />
          </g>
        )}
      </svg>
    </div>
  );
};
