import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { AnimalCharacter } from './AnimalCharacter';
import { AnimalType } from '../types';
import { X, Sparkles, Check } from 'lucide-react';
import { audioService } from '../services/audioService';

interface AvatarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const buddiesList: { id: AnimalType; name: string; title: string; color: string; desc: string }[] = [
  { id: 'panda', name: 'Alex Panda', title: 'Main Friendly Companion', color: 'bg-emerald-100 border-emerald-400', desc: 'Always cheerful & loves bamboo snacks!' },
  { id: 'rabbit', name: 'Barnaby Bunny', title: 'Math Island Guide', color: 'bg-pink-100 border-pink-400', desc: 'Loves hopping around numbers & carrots!' },
  { id: 'elephant', name: 'Ellie Elephant', title: 'Abacus & Memory Guide', color: 'bg-cyan-100 border-cyan-400', desc: 'Never forgets a number or gesture!' },
  { id: 'fox', name: 'Felix Fox', title: 'Coding Castle Guide', color: 'bg-orange-100 border-orange-400', desc: 'Super clever with algorithms & puzzles!' },
  { id: 'owl', name: 'Ollie Owl', title: 'Logic Forest Guide', color: 'bg-purple-100 border-purple-400', desc: 'Wise master of riddles and patterns!' },
  { id: 'monkey', name: 'Milo Monkey', title: 'Story Kingdom Guide', color: 'bg-amber-100 border-amber-400', desc: 'Tells the most exciting fairytale adventures!' },
  { id: 'parrot', name: 'Pip Parrot', title: 'Music Valley Guide', color: 'bg-green-100 border-green-400', desc: 'Singing rockstar who loves catchy tunes!' },
];

export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({ isOpen, onClose }) => {
  const { childProfile, setBuddy, triggerConfetti, speakText } = useApp();

  if (!isOpen) return null;

  const handleSelectBuddy = (animal: AnimalType) => {
    setBuddy(animal);
    audioService.playStarChime();
    triggerConfetti();

    const buddyObj = buddiesList.find(b => b.id === animal);
    if (buddyObj) {
      speakText(`Hooray! I am ${buddyObj.name}, your new learning buddy!`);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          className="bg-sky-50 border-4 border-yellow-400 rounded-3xl p-5 sm:p-7 w-full max-w-2xl shadow-2xl relative max-h-[90vh] overflow-y-auto"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-rose-100 hover:bg-rose-200 rounded-2xl text-rose-700 border-2 border-rose-300 font-bold cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 bg-yellow-300 text-yellow-950 font-black px-4 py-1.5 rounded-full text-xs sm:text-sm shadow-xs border-2 border-yellow-500 mb-2">
              <Sparkles className="w-4 h-4 text-amber-800" /> Choose Your Learning Buddy!
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800">Who do you want to explore with?</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {buddiesList.map(b => {
              const isSelected = childProfile.buddy === b.id;
              return (
                <motion.div
                  key={b.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSelectBuddy(b.id)}
                  className={`p-4 rounded-3xl border-3 flex flex-col items-center text-center cursor-pointer transition-all relative ${b.color} ${
                    isSelected ? 'ring-4 ring-yellow-400 shadow-xl bg-white' : 'hover:bg-white shadow-md'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-3 right-3 bg-emerald-500 text-white p-1 rounded-full shadow-md">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  )}

                  <AnimalCharacter animal={b.id} size="lg" state={isSelected ? 'celebrate' : 'idle'} />

                  <h3 className="font-extrabold text-slate-800 text-base mt-2">{b.name}</h3>
                  <span className="text-[11px] font-bold text-slate-600 bg-white/80 px-2 py-0.5 rounded-full border border-slate-200 mt-1">
                    {b.title}
                  </span>
                  <p className="text-xs text-slate-500 mt-2 font-medium leading-snug">{b.desc}</p>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={onClose}
              className="btn-cartoon bg-emerald-500 hover:bg-emerald-600 text-white font-black px-8 py-3 rounded-2xl text-base border-2 border-emerald-700 cursor-pointer"
            >
              Ready to Play! 🚀
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
