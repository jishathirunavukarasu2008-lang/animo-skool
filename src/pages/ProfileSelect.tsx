import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { AnimalCharacter } from '../components/AnimalCharacter';
import { ChildAvatarPreview } from '../components/ChildAvatarPreview';
import { DEFAULT_AVATAR_CONFIG } from '../data/rewardsCatalog';
import { AgeGroup, AnimalType, AvatarConfig } from '../types';
import { ShieldCheck, ArrowRight, Plus, Users, Sparkles, Star, ArrowLeft } from 'lucide-react';
import { audioService } from '../services/audioService';

interface ProfileSelectProps {
  onSelectChild: () => void;
  onSelectParent: () => void;
}

const ALL_ANIMALS: { id: AnimalType; name: string; role: string }[] = [
  { id: 'panda', name: 'Panda', role: 'Main Companion' },
  { id: 'rabbit', name: 'Rabbit', role: 'Maths Guide' },
  { id: 'elephant', name: 'Elephant', role: 'Abacus Guide' },
  { id: 'fox', name: 'Fox', role: 'Coding Guide' },
  { id: 'owl', name: 'Owl', role: 'Logic Guide' },
  { id: 'monkey', name: 'Monkey', role: 'Story Guide' },
  { id: 'parrot', name: 'Parrot', role: 'Music Guide' },
];

const SKIN_TONES = ['#FDE2C8', '#F6C6A5', '#E0A370', '#B87449', '#7A4928'];
const OUTFIT_COLORS = ['#4A90E2', '#EC4899', '#10B981', '#F59E0B', '#8B5CF6'];

function ageToGroup(age: number): AgeGroup {
  if (age <= 5) return '3-5';
  if (age <= 8) return '6-8';
  return '9-12';
}

export const ProfileSelect: React.FC<ProfileSelectProps> = ({ onSelectChild, onSelectParent }) => {
  const { profiles, childProfile, selectProfile, createProfile, triggerConfetti, speakText, reducedMotion } = useApp();

  const [mode, setMode] = useState<'select' | 'create'>(profiles.length === 0 ? 'create' : 'select');
  const [name, setName] = useState('');
  const [age, setAge] = useState<number>(6);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('6-8');
  const [buddy, setBuddy] = useState<AnimalType>('panda');
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>({ ...DEFAULT_AVATAR_CONFIG });
  const [isSaving, setIsSaving] = useState(false);

  const handleChooseProfile = async (id: string, explorerName: string) => {
    audioService.playSuccess();
    await selectProfile(id);
    speakText(`Welcome back, ${explorerName}! Let's explore ANIMO Island!`);
    onSelectChild();
  };

  const handleAgeChange = (newAge: number) => {
    setAge(newAge);
    setAgeGroup(ageToGroup(newAge));
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isSaving) return;
    setIsSaving(true);
    try {
      const created = await createProfile({
        name: name.trim(),
        age,
        ageGroup,
        buddy,
        avatarBgColor: 'bg-sky-400',
        avatarConfig,
      });
      audioService.playSuccess();
      triggerConfetti();
      speakText(`Hooray! Welcome ${created.name}! Your adventure starts now!`);
      onSelectChild();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-200 via-purple-100 to-amber-100 p-4 sm:p-8 flex flex-col items-center justify-center relative">
      <div className="max-w-4xl w-full bg-white/90 backdrop-blur-md border-4 border-yellow-300 rounded-[34px] p-5 sm:p-8 shadow-2xl">
        {/* Top Bar */}
        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 border-2 border-sky-300 flex items-center justify-center text-2xl">
              🎒
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-800">
                {mode === 'select' ? 'Choose Your Explorer!' : 'Create Explorer Profile'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-semibold">
                {mode === 'select'
                  ? 'Select a child profile under your family account or add a new explorer.'
                  : 'Personalize name, age group, starter avatar, and animal companion.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSelectParent}
            className="btn-cartoon bg-purple-100 hover:bg-purple-200 text-purple-800 border-2 border-purple-400 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-2xl flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-purple-600" /> Parent Dashboard
          </button>
        </div>

        {mode === 'select' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {profiles.map(p => {
                const isActive = p.id === childProfile.id;
                return (
                  <motion.button
                    key={p.id}
                    type="button"
                    whileHover={reducedMotion ? undefined : { scale: 1.03, y: -4 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                    onClick={() => handleChooseProfile(p.id, p.name)}
                    className={`text-left p-5 rounded-3xl border-3 transition-all cursor-pointer flex flex-col items-center gap-3 bg-gradient-to-b from-white to-sky-50 shadow-md ${
                      isActive ? 'border-emerald-400 ring-4 ring-emerald-200' : 'border-sky-200 hover:border-yellow-400'
                    }`}
                  >
                    <div className="relative">
                      <ChildAvatarPreview config={p.avatarConfig} size="lg" />
                      <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-1 border-2 border-yellow-300 shadow">
                        <AnimalCharacter animal={p.buddy} size="sm" className="!w-10 !h-10" />
                      </div>
                    </div>

                    <div className="text-center mt-1">
                      <h2 className="text-xl font-black text-slate-800">{p.name}</h2>
                      <p className="text-xs font-bold text-slate-500">
                        Age {p.age} · Group {p.ageGroup}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-black">
                      <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {p.stars}
                      </span>
                      <span className="bg-sky-100 text-sky-800 px-2.5 py-1 rounded-full">
                        Lv.{p.level}
                      </span>
                    </div>

                    <span className="mt-1 w-full text-center py-2 rounded-xl bg-emerald-400 text-slate-900 font-black text-sm border-2 border-emerald-600">
                      Play Now →
                    </span>
                  </motion.button>
                );
              })}

              {/* Add New Child Card */}
              <motion.button
                type="button"
                whileHover={reducedMotion ? undefined : { scale: 1.03 }}
                onClick={() => {
                  audioService.playPop();
                  setMode('create');
                }}
                className="p-5 rounded-3xl border-3 border-dashed border-purple-300 bg-purple-50/70 hover:bg-purple-100/80 transition-all cursor-pointer flex flex-col items-center justify-center gap-3 min-h-[240px]"
              >
                <div className="w-16 h-16 rounded-full bg-white border-3 border-purple-300 flex items-center justify-center text-purple-600 shadow-sm">
                  <Plus className="w-8 h-8 stroke-[3]" />
                </div>
                <span className="text-lg font-black text-purple-900">Add New Explorer</span>
                <span className="text-xs font-semibold text-purple-600 text-center max-w-[180px]">
                  Create another child profile with custom age & buddy
                </span>
              </motion.button>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
              <Users className="w-4 h-4" />
              <span>{profiles.length} explorer {profiles.length === 1 ? 'profile' : 'profiles'} saved under parent account</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreateProfile} className="space-y-6">
            {profiles.length > 0 && (
              <button
                type="button"
                onClick={() => setMode('select')}
                className="inline-flex items-center gap-1.5 text-sm font-black text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Explorer Profiles
              </button>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left: Name, Age & Age Group */}
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-black text-slate-700 mb-2">Explorer Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g., Maya, Leo, Sam..."
                    className="w-full bg-sky-50 border-3 border-sky-300 focus:border-yellow-400 rounded-2xl px-4 py-3 font-bold text-slate-800 text-lg outline-none"
                    required
                    maxLength={24}
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-black text-slate-700">Child's Age</label>
                    <span className="bg-yellow-300 text-yellow-950 font-black px-3 py-0.5 rounded-full text-sm">
                      {age} years old
                    </span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={12}
                    value={age}
                    onChange={e => handleAgeChange(Number(e.target.value))}
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-bold text-slate-400 mt-1">
                    <span>3</span><span>5</span><span>8</span><span>10</span><span>12</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-black text-slate-700 mb-2">Learning Age Group</label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(['3-5', '6-8', '9-12'] as AgeGroup[]).map(group => {
                      const isSelected = ageGroup === group;
                      return (
                        <button
                          key={group}
                          type="button"
                          onClick={() => {
                            audioService.playPop();
                            setAgeGroup(group);
                          }}
                          className={`p-3 rounded-2xl border-3 font-black text-center transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-yellow-400 border-yellow-600 text-slate-900 shadow-md'
                              : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="text-sm sm:text-base">{group} yrs</div>
                          <div className="text-[10px] font-bold opacity-80">
                            {group === '3-5' ? 'Early Fun' : group === '6-8' ? 'Explorer' : 'Builder'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Starter Avatar Quick Customize */}
              <div className="bg-sky-50 border-2 border-sky-200 rounded-3xl p-4 flex flex-col items-center gap-4">
                <div className="flex items-center gap-1.5 text-sm font-black text-slate-700">
                  <Sparkles className="w-4 h-4 text-purple-600" /> Starter Avatar Preview
                </div>

                <ChildAvatarPreview config={avatarConfig} size="xl" />

                <div className="w-full space-y-3">
                  <div>
                    <span className="block text-xs font-black text-slate-600 mb-1">Skin Tone</span>
                    <div className="flex gap-2">
                      {SKIN_TONES.map(tone => (
                        <button
                          key={tone}
                          type="button"
                          onClick={() => setAvatarConfig(prev => ({ ...prev, skinTone: tone }))}
                          className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                            avatarConfig.skinTone === tone ? 'border-slate-900 scale-110' : 'border-white'
                          }`}
                          style={{ backgroundColor: tone }}
                          aria-label={`Skin tone ${tone}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-black text-slate-600 mb-1">Outfit Color</span>
                    <div className="flex gap-2">
                      {OUTFIT_COLORS.map(col => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => setAvatarConfig(prev => ({ ...prev, outfitColor: col }))}
                          className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                            avatarConfig.outfitColor === col ? 'border-slate-900 scale-110' : 'border-white'
                          }`}
                          style={{ backgroundColor: col }}
                          aria-label={`Outfit color ${col}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Choose Starter Animal Companion */}
            <div>
              <label className="block text-sm font-black text-slate-700 mb-2">
                Choose Your Starter Animal Companion
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-7 gap-2.5 bg-sky-50 p-3 rounded-3xl border-2 border-sky-200">
                {ALL_ANIMALS.map(animal => {
                  const isSelected = buddy === animal.id;
                  return (
                    <button
                      key={animal.id}
                      type="button"
                      onClick={() => {
                        audioService.playPop();
                        setBuddy(animal.id);
                      }}
                      className={`p-2 rounded-2xl cursor-pointer border-3 transition-all flex flex-col items-center ${
                        isSelected
                          ? 'bg-white border-yellow-400 ring-3 ring-yellow-200 scale-105'
                          : 'border-transparent opacity-75 hover:opacity-100 hover:bg-white/60'
                      }`}
                    >
                      <AnimalCharacter animal={animal.id} size="sm" state={isSelected ? 'celebrate' : 'idle'} />
                      <span className="text-xs font-black text-slate-800 mt-1">{animal.name}</span>
                      <span className="text-[9px] font-bold text-slate-500">{animal.role}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full btn-cartoon bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-slate-900 font-black text-xl py-4 rounded-2xl border-3 border-emerald-600 flex items-center justify-center gap-2 cursor-pointer shadow-xl disabled:opacity-60"
            >
              {isSaving ? 'Creating Explorer...' : 'Save & Start Adventure'} <ArrowRight className="w-6 h-6 stroke-[3]" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
