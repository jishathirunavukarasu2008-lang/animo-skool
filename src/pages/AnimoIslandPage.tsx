import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IslandWorld, DestinationId } from '../components/IslandWorld';
import { useApp } from '../context/AppContext';
import { Compass, Target, Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';
import { audioService } from '../services/audioService';

export const AnimoIslandPage: React.FC = () => {
  const navigate = useNavigate();
  const { dailyMissions, speakText, childProfile } = useApp();
  const [navMode, setNavMode] = useState<'free' | 'guided'>('free');

  const nextOpenMission = useMemo(
    () => dailyMissions.find(m => !m.completed) || dailyMissions[0],
    [dailyMissions]
  );

  const guidedDest: DestinationId | null = useMemo(() => {
    if (navMode !== 'guided' || !nextOpenMission) return null;
    if (nextOpenMission.module === 'songs') return 'stories';
    if (['math', 'coding', 'logic', 'abacus', 'stories'].includes(nextOpenMission.module)) {
      return nextOpenMission.module as DestinationId;
    }
    return 'math';
  }, [navMode, nextOpenMission]);

  const handleSelect = (dest: DestinationId) => {
    audioService.playSuccess();
    speakText(`Off we go to ${dest}!`);
    navigate(`/${dest}`);
  };

  return (
    <div className="min-h-[calc(100vh-110px)] bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Top Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white/85 backdrop-blur-md p-4 rounded-3xl border-2 border-white shadow-md">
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
              <h1 className="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-2">
                <Compass className="w-6 h-6 text-purple-600" />
                3D ANIMO Island World
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 font-semibold">
                Explore {childProfile.name}'s miniature learning adventure island!
              </p>
            </div>
          </div>

          {/* Free vs Guided Mode Toggle */}
          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => {
                audioService.playPop();
                setNavMode('free');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                navMode === 'free' ? 'bg-sky-500 text-white shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Compass className="w-4 h-4" /> Free Explore
            </button>
            <button
              type="button"
              onClick={() => {
                audioService.playPop();
                setNavMode('guided');
                if (nextOpenMission) {
                  speakText(`Guided mode! Next mission: ${nextOpenMission.title}`);
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                navMode === 'guided' ? 'bg-amber-400 text-slate-900 shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Target className="w-4 h-4" /> Guided Mission
            </button>
          </div>
        </div>

        {/* Guided Mission Banner */}
        {navMode === 'guided' && nextOpenMission && (
          <div className="bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 border-3 border-amber-500 rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center text-2xl shadow-xs">
                🎯
              </div>
              <div>
                <div className="text-xs font-black uppercase text-amber-900 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Recommended Next Stop
                </div>
                <p className="text-base font-black text-slate-900">{nextOpenMission.title}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => guidedDest && handleSelect(guidedDest)}
              className="btn-cartoon bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-2xl text-sm font-black flex items-center gap-2 cursor-pointer"
            >
              Go to Destination <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Full Interactive 3D Canvas */}
        <div className="border-4 border-white rounded-[32px] overflow-hidden shadow-2xl">
          <IslandWorld
            heightClass="h-[540px] sm:h-[680px]"
            guidedDestination={guidedDest}
            onSelectDestination={handleSelect}
          />
        </div>
      </div>
    </div>
  );
};
