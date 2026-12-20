import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AnimalType } from '../types';
import { voiceService, ANIMAL_PERSONALITIES } from '../services/voiceService';
import { audioService } from '../services/audioService';
import { useApp } from '../context/AppContext';
import { Volume2, VolumeX, Sparkles, RefreshCw, Mic } from 'lucide-react';

export type TeacherAnimationState =
  | 'idle'
  | 'enter'
  | 'talking'
  | 'thinking'
  | 'happy'
  | 'excited'
  | 'sad'
  | 'encouraging'
  | 'celebrating'
  | 'exit';

export interface AnimalTeacherProps {
  character: AnimalType;
  voice?: string;
  dialogue?: string;
  position?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right' | 'center' | 'inline';
  animation?: TeacherAnimationState;
  onSpeak?: () => void;
  onVoiceTranscript?: (text: string) => void;
  onCorrect?: () => void;
  onIncorrect?: () => void;
  autoSpeak?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const AnimalTeacher: React.FC<AnimalTeacherProps> = ({
  character,
  voice,
  dialogue,
  position = 'inline',
  animation = 'idle',
  onSpeak,
  onVoiceTranscript,
  autoSpeak = true,
  className = '',
  size = 'lg',
}) => {
  const { reducedMotion } = useApp();
  const [isTalking, setIsTalking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [currentSpeech, setCurrentSpeech] = useState<string | undefined>(dialogue);
  const [isMuted, setIsMuted] = useState<boolean>(voiceService.isMuted());
  const personality = ANIMAL_PERSONALITIES[character] || ANIMAL_PERSONALITIES.panda;

  // Function to speak dialogue with mouth-synced animation
  const handleSpeak = useCallback(
    (textToSpeak?: string) => {
      const text = textToSpeak || currentSpeech;
      if (!text) return;

      audioService.playPop();

      voiceService.speak(text, {
        voiceName: voice || character,
        animal: character,
        pitch: personality.pitch,
        rate: personality.rate,
        onStart: () => {
          setIsTalking(true);
          if (onSpeak) onSpeak();
        },
        onEnd: () => {
          setIsTalking(false);
        },
        onError: () => {
          setIsTalking(false);
        },
      });
    },
    [character, currentSpeech, onSpeak, personality.pitch, personality.rate, voice]
  );

  // Auto-speak when dialogue changes or on mount if autoSpeak is enabled
  useEffect(() => {
    setCurrentSpeech(dialogue);
    if (dialogue && autoSpeak) {
      // Short timeout to allow page transition to settle before speaking
      const timer = setTimeout(() => {
        handleSpeak(dialogue);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [dialogue, autoSpeak, handleSpeak]);

  const toggleMute = () => {
    const muted = voiceService.toggleMute();
    setIsMuted(muted);
    if (muted) {
      setIsTalking(false);
    } else if (currentSpeech) {
      handleSpeak(currentSpeech);
    }
  };

  const getSizingClass = () => {
    switch (size) {
      case 'sm':
        return 'w-20 h-20';
      case 'md':
        return 'w-32 h-32';
      case 'xl':
        return 'w-52 h-52 sm:w-64 sm:h-64';
      case 'lg':
      default:
        return 'w-40 h-40 sm:w-48 sm:h-48';
    }
  };

  const getPositionClasses = () => {
    switch (position) {
      case 'bottom-left':
        return 'fixed bottom-4 left-4 z-40';
      case 'bottom-right':
        return 'fixed bottom-4 right-4 z-40';
      case 'top-left':
        return 'fixed top-20 left-4 z-40';
      case 'top-right':
        return 'fixed top-20 right-4 z-40';
      case 'center':
        return 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40';
      case 'inline':
      default:
        return 'relative';
    }
  };

  // Dynamic animation motions based on state and isTalking
  const getMotionAnimation = () => {
    if (reducedMotion) {
      return { scale: 1, y: 0, rotate: 0 };
    }
    if (isTalking || animation === 'talking') {
      return {
        y: [0, -8, 0, -4, 0],
        rotate: [-3, 3, -3, 3, 0],
        scale: [1, 1.05, 1],
        transition: { duration: 0.5, repeat: Infinity, ease: 'easeInOut' as const },
      };
    }

    switch (animation) {
      case 'enter':
        return {
          scale: [0.3, 1.1, 1],
          y: [60, -10, 0],
          transition: { type: 'spring' as const, stiffness: 300, damping: 20 },
        };
      case 'happy':
      case 'celebrating':
      case 'excited':
        return {
          y: [0, -20, 0, -12, 0],
          rotate: [0, -8, 8, -5, 0],
          scale: [1, 1.12, 1],
          transition: { duration: 0.8, repeat: Infinity, repeatType: 'loop' as const },
        };
      case 'encouraging':
        return {
          rotate: [-6, 6, -6],
          scale: [1, 1.04, 1],
          transition: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' as const },
        };
      case 'thinking':
        return {
          rotate: [0, 10, 0, 10, 0],
          y: [0, -4, 0],
          transition: { duration: 2.5, repeat: Infinity, ease: 'easeInOut' as const },
        };
      case 'sad':
        return {
          y: [0, 4, 0],
          rotate: [-4, 4, -4],
          scale: [1, 0.96, 1],
          transition: { duration: 2, repeat: Infinity },
        };
      case 'idle':
      default:
        return {
          y: [0, -8, 0],
          transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' as const },
        };
    }
  };

  const renderAnimalSVG = () => {
    switch (character) {
      case 'rabbit':
        return (
          <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-xl">
            {/* Animated Rabbit Ears */}
            <motion.g
              animate={{ rotate: isTalking ? [-8, 2, -8] : [-3, 3, -3] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              style={{ transformOrigin: '42px 40px' }}
            >
              <ellipse cx="42" cy="22" rx="12" ry="32" fill="#fbcfe8" stroke="#be185d" strokeWidth="4" />
              <ellipse cx="42" cy="22" rx="6" ry="20" fill="#f472b6" />
            </motion.g>
            <motion.g
              animate={{ rotate: isTalking ? [8, -2, 8] : [3, -3, 3] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              style={{ transformOrigin: '98px 40px' }}
            >
              <ellipse cx="98" cy="22" rx="12" ry="32" fill="#fbcfe8" stroke="#be185d" strokeWidth="4" />
              <ellipse cx="98" cy="22" rx="6" ry="20" fill="#f472b6" />
            </motion.g>

            {/* Rabbit Head */}
            <circle cx="70" cy="75" r="44" fill="#fdf2f8" stroke="#be185d" strokeWidth="4.5" />

            {/* Cheerful Eyes */}
            <circle cx="52" cy="68" r="7" fill="#be185d" />
            <circle cx="88" cy="68" r="7" fill="#be185d" />
            <circle cx="54" cy="66" r="3" fill="#ffffff" />
            <circle cx="90" cy="66" r="3" fill="#ffffff" />

            {/* Rosy Cheeks */}
            <circle cx="40" cy="78" r="8" fill="#fda4af" opacity="0.6" />
            <circle cx="100" cy="78" r="8" fill="#fda4af" opacity="0.6" />

            {/* Nose */}
            <polygon points="70,76 65,81 75,81" fill="#f43f5e" />

            {/* Talking / Open Mouth */}
            {isTalking ? (
              <motion.ellipse
                cx="70"
                cy="88"
                rx="8"
                ry="9"
                fill="#be185d"
                animate={{ ry: [3, 10, 3] }}
                transition={{ duration: 0.2, repeat: Infinity }}
              >
                <path d="M 64 89 Q 70 94 76 89" fill="#f43f5e" />
              </motion.ellipse>
            ) : (
              <path d="M 62 84 Q 70 91 78 84" fill="none" stroke="#be185d" strokeWidth="3.5" strokeLinecap="round" />
            )}

            {/* Waving Paw */}
            <motion.circle
              cx="112"
              cy="95"
              r="10"
              fill="#fdf2f8"
              stroke="#be185d"
              strokeWidth="3"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 0.6, repeat: Infinity }}
            />
          </svg>
        );

      case 'elephant':
        return (
          <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-xl">
            {/* Elephant Ears */}
            <circle cx="25" cy="65" r="28" fill="#a5f3fc" stroke="#0891b2" strokeWidth="4" />
            <circle cx="115" cy="65" r="28" fill="#a5f3fc" stroke="#0891b2" strokeWidth="4" />
            <circle cx="25" cy="65" r="16" fill="#67e8f9" opacity="0.6" />
            <circle cx="115" cy="65" r="16" fill="#67e8f9" opacity="0.6" />

            {/* Head */}
            <circle cx="70" cy="68" r="42" fill="#cff4fc" stroke="#0891b2" strokeWidth="4.5" />

            {/* Eyes */}
            <circle cx="52" cy="58" r="6" fill="#0891b2" />
            <circle cx="88" cy="58" r="6" fill="#0891b2" />
            <circle cx="54" cy="56" r="2.5" fill="#ffffff" />
            <circle cx="90" cy="56" r="2.5" fill="#ffffff" />

            {/* Animated Trunk that sways when talking */}
            <motion.path
              d="M 70 70 C 70 90, 85 95, 82 108 C 78 116, 64 114, 62 105"
              fill="none"
              stroke="#0891b2"
              strokeWidth="10"
              strokeLinecap="round"
              animate={{
                d: isTalking
                  ? [
                      'M 70 70 C 70 90, 85 95, 82 108 C 78 116, 64 114, 62 105',
                      'M 70 70 C 70 85, 95 85, 92 100 C 88 112, 74 110, 72 100',
                      'M 70 70 C 70 90, 85 95, 82 108 C 78 116, 64 114, 62 105',
                    ]
                  : 'M 70 70 C 70 90, 85 95, 82 108 C 78 116, 64 114, 62 105',
              }}
              transition={{ duration: 0.6, repeat: Infinity }}
            />

            {/* Cute Abacus Teacher Hat */}
            <rect x="52" y="22" width="36" height="12" rx="4" fill="#fbbf24" stroke="#d97706" strokeWidth="2.5" />
            <circle cx="60" cy="28" r="3.5" fill="#ef4444" />
            <circle cx="70" cy="28" r="3.5" fill="#3b82f6" />
            <circle cx="80" cy="28" r="3.5" fill="#22c55e" />
          </svg>
        );

      case 'fox':
        return (
          <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-xl">
            {/* Fox Ears */}
            <polygon points="32,55 20,18 56,42" fill="#ea580c" stroke="#9a3412" strokeWidth="4" />
            <polygon points="35,50 26,26 52,42" fill="#ffedd5" />
            <polygon points="108,55 120,18 84,42" fill="#ea580c" stroke="#9a3412" strokeWidth="4" />
            <polygon points="105,50 114,26 88,42" fill="#ffedd5" />

            {/* Head */}
            <path
              d="M 28 60 C 28 38, 112 38, 112 60 C 112 92, 70 112, 70 112 C 70 112, 28 92, 28 60 Z"
              fill="#f97316"
              stroke="#9a3412"
              strokeWidth="4.5"
            />
            <path d="M 30 62 Q 56 96 70 108 Q 84 96 110 62 Q 70 78 30 62 Z" fill="#ffffff" />

            {/* Coding Headset / Glasses */}
            <rect x="42" y="52" width="22" height="16" rx="5" fill="#38bdf8" opacity="0.7" stroke="#0284c7" strokeWidth="2.5" />
            <rect x="76" y="52" width="22" height="16" rx="5" fill="#38bdf8" opacity="0.7" stroke="#0284c7" strokeWidth="2.5" />
            <line x1="64" y1="60" x2="76" y2="60" stroke="#0284c7" strokeWidth="3" />

            {/* Nose */}
            <circle cx="70" cy="95" r="6" fill="#1e293b" />

            {/* Mouth */}
            {isTalking ? (
              <motion.ellipse
                cx="70"
                cy="102"
                rx="6"
                ry="6"
                fill="#9a3412"
                animate={{ ry: [2, 7, 2] }}
                transition={{ duration: 0.25, repeat: Infinity }}
              />
            ) : (
              <path d="M 64 99 Q 70 104 76 99" fill="none" stroke="#9a3412" strokeWidth="3" strokeLinecap="round" />
            )}
          </svg>
        );

      case 'owl':
        return (
          <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-xl">
            {/* Owl Body */}
            <ellipse cx="70" cy="75" rx="42" ry="46" fill="#a855f7" stroke="#6b21a8" strokeWidth="4.5" />
            <ellipse cx="70" cy="85" rx="26" ry="28" fill="#f3e8ff" />

            {/* Flapping Wings when talking */}
            <motion.path
              d="M 28 75 Q 12 85 22 100"
              fill="none"
              stroke="#6b21a8"
              strokeWidth="8"
              strokeLinecap="round"
              animate={{ rotate: isTalking ? [-15, 10, -15] : [0, 5, 0] }}
              transition={{ duration: 0.4, repeat: Infinity }}
              style={{ transformOrigin: '28px 75px' }}
            />
            <motion.path
              d="M 112 75 Q 128 85 118 100"
              fill="none"
              stroke="#6b21a8"
              strokeWidth="8"
              strokeLinecap="round"
              animate={{ rotate: isTalking ? [15, -10, 15] : [0, -5, 0] }}
              transition={{ duration: 0.4, repeat: Infinity }}
              style={{ transformOrigin: '112px 75px' }}
            />

            {/* Eyes */}
            <circle cx="52" cy="58" r="18" fill="#ffffff" stroke="#6b21a8" strokeWidth="3.5" />
            <circle cx="88" cy="58" r="18" fill="#ffffff" stroke="#6b21a8" strokeWidth="3.5" />
            <circle cx="52" cy="58" r="9" fill="#fbbf24" />
            <circle cx="88" cy="58" r="9" fill="#fbbf24" />
            <circle cx="54" cy="56" r="3" fill="#1e293b" />
            <circle cx="90" cy="56" r="3" fill="#1e293b" />

            {/* Beak opening while talking */}
            {isTalking ? (
              <motion.polygon
                points="70,64 61,76 79,76"
                fill="#f97316"
                animate={{ scaleY: [1, 1.4, 1] }}
                transition={{ duration: 0.2, repeat: Infinity }}
              />
            ) : (
              <polygon points="70,64 63,72 77,72" fill="#f97316" />
            )}

            {/* Graduation Cap */}
            <polygon points="70,16 28,30 70,40 112,30" fill="#1e293b" />
            <rect x="54" y="30" width="32" height="10" fill="#1e293b" />
            <line x1="102" y1="32" x2="108" y2="46" stroke="#eab308" strokeWidth="3.5" />
            <circle cx="108" cy="48" r="4" fill="#eab308" />
          </svg>
        );

      case 'monkey':
        return (
          <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-xl">
            {/* Monkey Ears */}
            <circle cx="24" cy="68" r="18" fill="#92400e" stroke="#451a03" strokeWidth="4" />
            <circle cx="24" cy="68" r="10" fill="#fde68a" />
            <circle cx="116" cy="68" r="18" fill="#92400e" stroke="#451a03" strokeWidth="4" />
            <circle cx="116" cy="68" r="10" fill="#fde68a" />

            {/* Head */}
            <circle cx="70" cy="70" r="42" fill="#92400e" stroke="#451a03" strokeWidth="4.5" />
            {/* Hair Tuft */}
            <path d="M 60 28 Q 70 14 80 28" fill="none" stroke="#451a03" strokeWidth="5" strokeLinecap="round" />

            {/* Face Mask */}
            <circle cx="56" cy="60" r="18" fill="#fde68a" />
            <circle cx="84" cy="60" r="18" fill="#fde68a" />
            <ellipse cx="70" cy="84" rx="28" ry="20" fill="#fde68a" />

            {/* Eyes */}
            <circle cx="54" cy="58" r="5.5" fill="#451a03" />
            <circle cx="86" cy="58" r="5.5" fill="#451a03" />
            <circle cx="56" cy="56" r="2" fill="#ffffff" />
            <circle cx="88" cy="56" r="2" fill="#ffffff" />

            {/* Nostrils */}
            <circle cx="65" cy="74" r="2.5" fill="#451a03" />
            <circle cx="75" cy="74" r="2.5" fill="#451a03" />

            {/* Mouth */}
            {isTalking ? (
              <motion.ellipse
                cx="70"
                cy="88"
                rx="8"
                ry="8"
                fill="#451a03"
                animate={{ ry: [2, 8, 2] }}
                transition={{ duration: 0.25, repeat: Infinity }}
              />
            ) : (
              <path d="M 56 85 Q 70 96 84 85" fill="none" stroke="#451a03" strokeWidth="3.5" strokeLinecap="round" />
            )}
          </svg>
        );

      case 'parrot':
        return (
          <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-xl">
            {/* Head & Body */}
            <circle cx="70" cy="68" r="40" fill="#22c55e" stroke="#15803d" strokeWidth="4.5" />

            {/* Flapping Wings */}
            <motion.path
              d="M 30 70 Q 15 90 32 105"
              fill="none"
              stroke="#ef4444"
              strokeWidth="9"
              strokeLinecap="round"
              animate={{ rotate: isTalking ? [-20, 15, -20] : [0, 5, 0] }}
              transition={{ duration: 0.35, repeat: Infinity }}
            />
            <motion.path
              d="M 110 70 Q 125 90 108 105"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="9"
              strokeLinecap="round"
              animate={{ rotate: isTalking ? [20, -15, 20] : [0, -5, 0] }}
              transition={{ duration: 0.35, repeat: Infinity }}
            />

            {/* Parrot Beak Opening */}
            <motion.path
              d="M 70 62 Q 92 65 82 86 Q 70 76 70 62 Z"
              fill="#f97316"
              stroke="#c2410c"
              strokeWidth="2.5"
              animate={{ scale: isTalking ? [1, 1.15, 1] : 1 }}
              transition={{ duration: 0.2, repeat: Infinity }}
            />

            {/* Eyes */}
            <circle cx="56" cy="56" r="8" fill="#ffffff" stroke="#15803d" strokeWidth="2.5" />
            <circle cx="56" cy="56" r="4" fill="#15803d" />
            <circle cx="58" cy="54" r="1.5" fill="#ffffff" />

            {/* Headphone DJ set */}
            <path d="M 34 58 C 34 24, 106 24, 106 58" fill="none" stroke="#1e293b" strokeWidth="5" />
            <rect x="25" y="52" width="14" height="22" rx="5" fill="#ec4899" />
            <rect x="101" y="52" width="14" height="22" rx="5" fill="#ec4899" />
          </svg>
        );

      case 'panda':
      default:
        return (
          <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-xl">
            {/* Panda Ears */}
            <circle cx="32" cy="32" r="18" fill="#1e293b" />
            <circle cx="108" cy="32" r="18" fill="#1e293b" />
            <circle cx="32" cy="32" r="9" fill="#f43f5e" opacity="0.3" />
            <circle cx="108" cy="32" r="9" fill="#f43f5e" opacity="0.3" />

            {/* Head */}
            <circle cx="70" cy="72" r="44" fill="#ffffff" stroke="#1e293b" strokeWidth="4.5" />

            {/* Eye Patches */}
            <ellipse cx="52" cy="65" rx="14" ry="18" fill="#1e293b" transform="rotate(-12 52 65)" />
            <ellipse cx="88" cy="65" rx="14" ry="18" fill="#1e293b" transform="rotate(12 88 65)" />

            {/* Eyes */}
            <circle cx="52" cy="63" r="6" fill="#ffffff" />
            <circle cx="88" cy="63" r="6" fill="#ffffff" />
            <circle cx="54" cy="62" r="2.5" fill="#1e293b" />
            <circle cx="90" cy="62" r="2.5" fill="#1e293b" />

            {/* Cheeks */}
            <circle cx="40" cy="78" r="8" fill="#fda4af" opacity="0.6" />
            <circle cx="100" cy="78" r="8" fill="#fda4af" opacity="0.6" />

            {/* Nose & Mouth */}
            <ellipse cx="70" cy="78" rx="8" ry="6" fill="#1e293b" />
            {isTalking ? (
              <motion.ellipse
                cx="70"
                cy="88"
                rx="8"
                ry="8"
                fill="#1e293b"
                animate={{ ry: [3, 9, 3] }}
                transition={{ duration: 0.25, repeat: Infinity }}
              />
            ) : (
              <path d="M 62 85 Q 70 92 78 85" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
            )}
          </svg>
        );
    }
  };

  return (
    <div className={`${getPositionClasses()} ${className} flex flex-col items-center select-none z-30`}>
      {/* Interactive Animated Speech Bubble */}
      <AnimatePresence>
        {currentSpeech && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.8 }}
            className="mb-3 bg-white text-slate-800 p-4 rounded-3xl shadow-2xl border-4 border-amber-400 max-w-xs sm:max-w-sm relative text-center cartoon-shadow z-40"
          >
            {/* Voice Soundwave indicator when speaking */}
            {isTalking && (
              <div className="flex justify-center items-center gap-1 mb-1 text-amber-500 font-extrabold text-xs">
                <span className="animate-bounce">🔊</span>
                <span>Speaking...</span>
                <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              </div>
            )}

            <p className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
              {currentSpeech}
            </p>

            {/* Action Bar inside speech bubble */}
            <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => handleSpeak()}
                className="btn-cartoon bg-yellow-300 hover:bg-yellow-400 text-slate-900 font-black px-3 py-1 rounded-full text-xs flex items-center gap-1 border border-yellow-500 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Replay Voice
              </button>
              {onVoiceTranscript && voiceService.isSpeechRecognitionSupported() && (
                <button
                  type="button"
                  onClick={() => {
                    setIsListening(true);
                    voiceService.listenOnce(
                      txt => {
                        setIsListening(false);
                        onVoiceTranscript(txt);
                      },
                      () => setIsListening(false)
                    );
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-black flex items-center gap-1 border cursor-pointer ${
                    isListening
                      ? 'bg-rose-500 text-white border-rose-700 animate-pulse'
                      : 'bg-sky-100 hover:bg-sky-200 text-sky-900 border-sky-300'
                  }`}
                >
                  <Mic className="w-3 h-3" /> {isListening ? 'Listening...' : 'Speak'}
                </button>
              )}
              <button
                type="button"
                onClick={toggleMute}
                className="text-slate-500 hover:text-slate-800 text-xs flex items-center gap-1 font-bold cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-600" />}
                {isMuted ? 'Unmute' : 'Mute'}
              </button>
            </div>

            {/* Speech bubble pointer arrow */}
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-5 h-5 bg-white border-b-4 border-r-4 border-amber-400 rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Animated SVG Animal Character */}
      <motion.div
        animate={getMotionAnimation()}
        onClick={() => handleSpeak()}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className={`${getSizingClass()} cursor-pointer relative group flex items-center justify-center`}
      >
        {/* Glow halo when talking */}
        {isTalking && (
          <div className="absolute inset-0 rounded-full bg-amber-300/40 animate-ping pointer-events-none" />
        )}

        {renderAnimalSVG()}

        {/* Floating Sparkles indicator */}
        <div className="absolute -top-2 -right-2 bg-yellow-400 text-slate-900 rounded-full p-1.5 shadow-md border border-white group-hover:scale-125 transition-transform">
          <Sparkles className="w-4 h-4" />
        </div>
      </motion.div>

      <div className="mt-1.5 text-center">
        <span className="inline-block bg-white/90 border border-amber-300 px-3 py-0.5 rounded-full text-[11px] font-black text-slate-800 shadow-xs">
          {personality.name} · {personality.title}
        </span>
      </div>
    </div>
  );
};
