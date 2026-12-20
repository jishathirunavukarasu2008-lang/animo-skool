import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BADGE_DEFINITIONS, SHOP_ITEMS } from '../data/rewardsCatalog';
import { ArrowLeft, Trophy, Coins, Star, Sparkles, CheckCircle2, Lock, ShoppingBag, Target } from 'lucide-react';
import { audioService } from '../services/audioService';

export const RewardsPage: React.FC = () => {
  const navigate = useNavigate();
  const { childProfile, activityRecords, dailyMissions, claimMission, purchaseShopItem } = useApp();
  const [shopNotice, setShopNotice] = useState<string | null>(null);

  const xp = childProfile.xp ?? childProfile.stars;
  const levelProgress = xp % 100;

  // Weekly challenge computed from actual activityRecords over the past 7 days
  const weeklyActivitiesCount = useMemo(() => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const cutoff = sevenDaysAgo.toISOString().split('T')[0];
    return activityRecords.filter(r => r.date >= cutoff && r.completed).length;
  }, [activityRecords]);

  const weeklyTarget = 10;
  const weeklyPct = Math.min(100, Math.round((weeklyActivitiesCount / weeklyTarget) * 100));

  const handleBuy = (itemId: string) => {
    const res = purchaseShopItem(itemId);
    setShopNotice(res.message);
    if (!res.ok) audioService.playTryAgain();
    setTimeout(() => setShopNotice(null), 3000);
  };

  return (
    <div className="min-h-[calc(100vh-110px)] bg-gradient-to-b from-yellow-100 via-amber-50 to-pink-50 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 p-4 sm:p-5 rounded-3xl border-2 border-white shadow-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="p-2.5 rounded-2xl bg-yellow-100 hover:bg-yellow-200 text-amber-900 cursor-pointer"
              aria-label="Back to Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                <Trophy className="w-6 h-6 text-amber-500" />
                Rewards Castle & Explorer Shop
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-semibold">
                Every star and coin is earned from real learning adventures!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="bg-amber-100 border-2 border-amber-300 px-4 py-2 rounded-2xl font-black text-sm text-amber-900 flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" /> {childProfile.stars} Stars
            </span>
            <span className="bg-yellow-100 border-2 border-yellow-400 px-4 py-2 rounded-2xl font-black text-sm text-yellow-950 flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-600" /> {childProfile.coins} Coins
            </span>
          </div>
        </div>

        {/* XP Progression & Weekly Challenge */}
        <div className="grid md:grid-cols-2 gap-5">
          <div className="bg-gradient-to-br from-purple-600 to-indigo-700 text-white rounded-3xl p-6 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase bg-white/20 px-3 py-1 rounded-full">
                Explorer Progression
              </span>
              <span className="text-2xl font-black">Level {childProfile.level}</span>
            </div>
            <p className="text-xs text-purple-100">
              Formula: Every 100 XP (Stars + Score Bonus) unlocks your next Explorer Level!
            </p>
            <div className="h-3.5 bg-white/25 rounded-full overflow-hidden">
              <div className="h-full bg-yellow-300 rounded-full" style={{ width: `${levelProgress}%` }} />
            </div>
            <p className="text-xs font-bold text-right">{levelProgress} / 100 XP to Level {childProfile.level + 1}</p>
          </div>

          <div className="bg-white rounded-3xl p-6 border-2 border-emerald-200 shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full flex items-center gap-1">
                <Target className="w-3.5 h-3.5" /> Weekly Challenge
              </span>
              <span className="text-sm font-black text-emerald-700">
                {weeklyActivitiesCount} / {weeklyTarget} Activities
              </span>
            </div>
            <h2 className="text-lg font-black text-slate-800">Complete 10 Adventures This Week</h2>
            <div className="h-3.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
              <div className="h-full bg-emerald-400 rounded-full transition-all" style={{ width: `${weeklyPct}%` }} />
            </div>
            <p className="text-xs text-slate-500 font-semibold">
              {weeklyActivitiesCount >= weeklyTarget
                ? 'Weekly milestone achieved! Keep exploring!'
                : `${weeklyTarget - weeklyActivitiesCount} more activities to complete this week's milestone!`}
            </p>
          </div>
        </div>

        {/* Daily Missions Claim Panel */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-white shadow-md">
          <h2 className="text-lg font-black text-slate-800 mb-3">Today's Mission Rewards</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {dailyMissions.map(m => (
              <div key={m.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-3">
                <div>
                  <p className="font-black text-sm text-slate-800">{m.title}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {m.currentCount}/{m.targetCount} · +{m.rewardStars} ⭐ +{m.rewardCoins} 🪙
                  </p>
                </div>
                {m.claimed ? (
                  <span className="text-xs font-black text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Collected
                  </span>
                ) : m.completed ? (
                  <button
                    type="button"
                    onClick={() => claimMission(m.id)}
                    className="btn-cartoon bg-yellow-400 text-slate-900 font-black py-2 rounded-xl text-xs cursor-pointer"
                  >
                    Collect Reward!
                  </button>
                ) : (
                  <span className="text-xs font-bold text-slate-400">Keep playing to unlock</span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Coin Shop: Avatar Accessories & 3D Island Decorations */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 border-4 border-amber-300 shadow-lg space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-purple-600" /> Avatar & 3D Island Coin Shop
              </h2>
              <p className="text-xs text-slate-500 font-semibold">
                Spend your earned coins on Avatar Studio gear or 3D ANIMO Island decorations!
              </p>
            </div>
            {shopNotice && (
              <span className="bg-purple-100 text-purple-900 font-black text-xs px-4 py-2 rounded-full">
                {shopNotice}
              </span>
            )}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SHOP_ITEMS.map(item => {
              const owned =
                item.category === 'island_decoration'
                  ? childProfile.islandDecorations?.includes(item.id)
                  : childProfile.unlockedItems?.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-3 ${
                    owned ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">{item.emoji}</span>
                      <span className="text-[10px] font-black uppercase bg-white px-2 py-0.5 rounded-full border border-slate-200 text-slate-600">
                        {item.category.replace('_', ' ')}
                      </span>
                    </div>
                    <h3 className="font-black text-sm text-slate-800 mt-2">{item.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">{item.description}</p>
                  </div>

                  {owned ? (
                    <span className="inline-flex items-center justify-center gap-1 bg-emerald-200 text-emerald-900 font-black text-xs py-2 rounded-xl">
                      <CheckCircle2 className="w-4 h-4" /> Unlocked!
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleBuy(item.id)}
                      className="btn-cartoon bg-amber-400 hover:bg-amber-500 text-slate-900 font-black text-xs py-2.5 rounded-xl border border-amber-600 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Unlock for {item.costCoins} 🪙
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Badges Collection */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-white shadow-md">
          <h2 className="text-xl font-black text-slate-800 mb-4">All Achievements</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {BADGE_DEFINITIONS.map(b => {
              const unlocked = childProfile.unlockedBadges?.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`p-4 rounded-2xl border-2 text-center ${
                    unlocked ? 'bg-yellow-50 border-yellow-300' : 'bg-slate-50 border-slate-200 opacity-75'
                  }`}
                >
                  <div className={`text-4xl mb-2 ${unlocked ? '' : 'grayscale'}`}>{b.icon}</div>
                  <p className="font-black text-sm text-slate-800">{b.title}</p>
                  <p className="text-[11px] text-slate-500 mt-1">{b.description}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-black text-slate-600">
                    {unlocked ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Lock className="w-3 h-3" />}
                    {unlocked ? 'Earned!' : b.requirementLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
