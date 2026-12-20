import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Volume2, Eye, ShieldCheck, Users, Sparkles } from 'lucide-react';
import { audioService } from '../services/audioService';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    childProfile,
    parentSettings,
    updateParentSettings,
    reducedMotion,
    speakText,
    setIsParentMode,
  } = useApp();

  return (
    <div className="min-h-[calc(100vh-110px)] bg-gradient-to-b from-sky-100 via-indigo-50 to-emerald-50 p-4 sm:p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between bg-white/90 p-4 sm:p-5 rounded-3xl border-2 border-white shadow-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="p-2.5 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 cursor-pointer"
              aria-label="Back to Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-800">Settings & Accessibility</h1>
              <p className="text-xs sm:text-sm text-slate-500 font-semibold">
                Customize sound, voice speed, motion comfort, and explorer safety.
              </p>
            </div>
          </div>
        </div>

        {/* Sound & Speech Settings */}
        <section className="bg-white rounded-3xl p-6 border-2 border-white shadow-md space-y-4">
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-sky-600" /> Sound & Voice Companion
          </h2>

          <label className="flex items-center justify-between p-4 rounded-2xl bg-sky-50 border border-sky-200 cursor-pointer">
            <div>
              <p className="font-black text-sm text-slate-800">Playful Sound Effects</p>
              <p className="text-xs text-slate-500">Chimes, pops, and celebration fanfares</p>
            </div>
            <input
              type="checkbox"
              checked={parentSettings.soundEnabled}
              onChange={e => {
                audioService.playPop();
                void updateParentSettings({ soundEnabled: e.target.checked });
              }}
              className="w-5 h-5 accent-sky-600"
            />
          </label>

          <label className="flex items-center justify-between p-4 rounded-2xl bg-sky-50 border border-sky-200 cursor-pointer">
            <div>
              <p className="font-black text-sm text-slate-800">Animal Teacher Read-Aloud (TTS)</p>
              <p className="text-xs text-slate-500">Spoken instructions, hints, and story narration</p>
            </div>
            <input
              type="checkbox"
              checked={parentSettings.ttsEnabled}
              onChange={e => void updateParentSettings({ ttsEnabled: e.target.checked })}
              className="w-5 h-5 accent-sky-600"
            />
          </label>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex justify-between text-xs font-black text-slate-700">
              <span>Voice Speaking Speed</span>
              <span>{parentSettings.ttsRate.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min={0.75}
              max={1.25}
              step={0.05}
              value={parentSettings.ttsRate}
              onChange={e => void updateParentSettings({ ttsRate: Number(e.target.value) })}
              className="w-full accent-purple-600"
            />
            <button
              type="button"
              onClick={() => speakText(`Hello ${childProfile.name}! This is how fast I will read your adventures.`)}
              className="text-xs font-black text-purple-700 hover:underline cursor-pointer"
            >
              Test Voice Speed 🔊
            </button>
          </div>
        </section>

        {/* Accessibility & Reduced Motion */}
        <section className="bg-white rounded-3xl p-6 border-2 border-white shadow-md space-y-4">
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <Eye className="w-5 h-5 text-emerald-600" /> Visual Comfort & Reduced Motion
          </h2>

          <label className="flex items-center justify-between p-4 rounded-2xl bg-emerald-50 border border-emerald-200 cursor-pointer">
            <div>
              <p className="font-black text-sm text-slate-800">Reduced Motion Mode</p>
              <p className="text-xs text-slate-500">
                Pauses floating animations, confetti bursts, and 3D bobbing for calmer focus or low-end devices.
              </p>
            </div>
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={e => void updateParentSettings({ reducedMotion: e.target.checked })}
              className="w-5 h-5 accent-emerald-600"
            />
          </label>
        </section>

        {/* Profile & Parent Safe Controls */}
        <section className="bg-white rounded-3xl p-6 border-2 border-white shadow-md space-y-3">
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" /> Child-Safe Account Controls
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="btn-cartoon p-4 rounded-2xl bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-left cursor-pointer flex items-center gap-3"
            >
              <Users className="w-6 h-6 text-sky-700" />
              <div>
                <p className="font-black text-sm text-slate-800">Switch Explorer Profile</p>
                <p className="text-xs text-slate-600">Current: {childProfile.name}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsParentMode(true);
                navigate('/dashboard');
              }}
              className="btn-cartoon p-4 rounded-2xl bg-indigo-100 hover:bg-indigo-200 border-2 border-indigo-300 text-left cursor-pointer flex items-center gap-3"
            >
              <Sparkles className="w-6 h-6 text-indigo-700" />
              <div>
                <p className="font-black text-sm text-slate-800">Open Parent Controls</p>
                <p className="text-xs text-slate-600">PIN-protected limits & reports</p>
              </div>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
