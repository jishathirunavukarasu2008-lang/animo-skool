import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  ChildProfile,
  ActivityRecord,
  DailyMission,
  AnimalType,
  ModuleType,
  ParentSettings,
  AgeGroup,
  AvatarConfig,
} from '../types';
import { audioService } from '../services/audioService';
import { voiceService } from '../services/voiceService';
import { apiService, DEFAULT_PARENT_SETTINGS } from '../services/apiService';
import { DEFAULT_AVATAR_CONFIG, SHOP_ITEMS } from '../data/rewardsCatalog';
import confetti from 'canvas-confetti';

interface AppContextType {
  isLoading: boolean;
  profiles: ChildProfile[];
  childProfile: ChildProfile;
  setChildProfile: React.Dispatch<React.SetStateAction<ChildProfile>>;
  selectProfile: (id: string) => Promise<void>;
  createProfile: (payload: {
    name: string;
    age: number;
    ageGroup: AgeGroup;
    buddy: AnimalType;
    avatarBgColor?: string;
    avatarConfig?: AvatarConfig;
  }) => Promise<ChildProfile>;
  updateProfile: (profile: ChildProfile) => Promise<ChildProfile>;
  deleteProfile: (id: string) => Promise<void>;
  dailyMissions: DailyMission[];
  activityRecords: ActivityRecord[];
  parentSettings: ParentSettings;
  updateParentSettings: (patch: Partial<ParentSettings>) => Promise<ParentSettings>;
  reducedMotion: boolean;
  isMuted: boolean;
  toggleMute: () => void;
  addReward: (
    stars: number,
    coins: number,
    module: ModuleType,
    activityName: string,
    score: number,
    timeSpentMin?: number,
    topic?: string,
    difficulty?: 'easy' | 'medium' | 'hard'
  ) => void;
  claimMission: (missionId: string) => void;
  purchaseShopItem: (itemId: string) => { ok: boolean; message: string };
  speakText: (text: string) => void;
  triggerConfetti: () => void;
  isParentMode: boolean;
  setIsParentMode: (val: boolean) => void;
  isParentVerified: boolean;
  verifyParentPin: (pin: string) => Promise<boolean>;
  lockParentMode: () => void;
  activeBuddy: AnimalType;
  setBuddy: (animal: AnimalType) => void;
  screenTimeMinutesToday: number;
  isScreenTimeLimitReached: boolean;
  refreshChildData: () => Promise<void>;
}

const fallbackProfile: ChildProfile = {
  id: 'child_1',
  name: 'Alex',
  age: 7,
  ageGroup: '6-8',
  buddy: 'panda',
  stars: 120,
  coins: 65,
  xp: 120,
  level: 2,
  streakDays: 3,
  unlockedBadges: ['first_steps', 'math_explorer'],
  unlockedItems: ['explorer', 'sneakers', 'sky'],
  islandDecorations: ['welcome_banner'],
  avatarBgColor: 'bg-emerald-400',
  avatarConfig: { ...DEFAULT_AVATAR_CONFIG },
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [profiles, setProfiles] = useState<ChildProfile[]>([fallbackProfile]);
  const [childProfile, setChildProfileState] = useState<ChildProfile>(fallbackProfile);
  const [dailyMissions, setDailyMissions] = useState<DailyMission[]>([]);
  const [activityRecords, setActivityRecords] = useState<ActivityRecord[]>([]);
  const [parentSettings, setParentSettings] = useState<ParentSettings>(DEFAULT_PARENT_SETTINGS);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isParentMode, setIsParentMode] = useState<boolean>(false);
  const [isParentVerified, setIsParentVerified] = useState<boolean>(false);
  const [screenTimeSecondsToday, setScreenTimeSecondsToday] = useState<number>(0);

  const [osReducedMotion, setOsReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setOsReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const reducedMotion = parentSettings.reducedMotion || osReducedMotion;

  const loadChildData = useCallback(async (childId: string) => {
    const [acts, missions] = await Promise.all([
      apiService.getActivities(childId),
      apiService.getMissions(childId),
    ]);
    setActivityRecords(acts);
    setDailyMissions(missions);

    const today = new Date().toISOString().split('T')[0];
    const savedSecs = Number(localStorage.getItem(`animo_screentime_${childId}_${today}`) || '0');
    setScreenTimeSecondsToday(savedSecs);
  }, []);

  // Initial hydration from Express SQLite API (with localStorage fallback)
  useEffect(() => {
    let mounted = true;
    (async () => {
      setIsLoading(true);
      try {
        const [loadedProfiles, loadedSettings] = await Promise.all([
          apiService.getProfiles(),
          apiService.getSettings(),
        ]);

        if (!mounted) return;
        setProfiles(loadedProfiles);
        setParentSettings(loadedSettings);

        audioService.setMuted(!loadedSettings.soundEnabled);
        voiceService.setMuted(!loadedSettings.ttsEnabled);
        voiceService.setRate(loadedSettings.ttsRate || 0.95);
        setIsMuted(!loadedSettings.soundEnabled);

        const preferredId = apiService.getActiveProfileId();
        const active =
          loadedProfiles.find(p => p.id === preferredId) || loadedProfiles[0] || fallbackProfile;
        setChildProfileState(active);
        apiService.setActiveProfileId(active.id);
        await loadChildData(active.id);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [loadChildData]);

  // Track real active child screen time (every 10 seconds when in child mode)
  useEffect(() => {
    if (isLoading || isParentMode) return;
    const today = new Date().toISOString().split('T')[0];
    const interval = setInterval(() => {
      setScreenTimeSecondsToday(prev => {
        const next = prev + 10;
        localStorage.setItem(`animo_screentime_${childProfile.id}_${today}`, String(next));
        return next;
      });
    }, 10000);
    return () => clearInterval(interval);
  }, [isLoading, isParentMode, childProfile.id]);

  const screenTimeMinutesToday = Math.floor(screenTimeSecondsToday / 60);
  const isScreenTimeLimitReached =
    parentSettings.screenTimeLimitMinutes > 0 &&
    screenTimeMinutesToday >= parentSettings.screenTimeLimitMinutes;

  const setChildProfile: React.Dispatch<React.SetStateAction<ChildProfile>> = useCallback(
    updater => {
      setChildProfileState(prev => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        setProfiles(list => list.map(p => (p.id === next.id ? next : p)));
        void apiService.updateProfile(next);
        return next;
      });
    },
    []
  );

  const selectProfile = async (id: string) => {
    const found = profiles.find(p => p.id === id);
    if (!found) return;
    setChildProfileState(found);
    apiService.setActiveProfileId(found.id);
    await loadChildData(found.id);
  };

  const createProfile = async (payload: {
    name: string;
    age: number;
    ageGroup: AgeGroup;
    buddy: AnimalType;
    avatarBgColor?: string;
    avatarConfig?: AvatarConfig;
  }) => {
    const created = await apiService.createProfile(payload);
    setProfiles(prev => [...prev, created]);
    setChildProfileState(created);
    apiService.setActiveProfileId(created.id);
    await loadChildData(created.id);
    return created;
  };

  const updateProfile = async (profile: ChildProfile) => {
    const updated = await apiService.updateProfile(profile);
    setProfiles(prev => prev.map(p => (p.id === updated.id ? updated : p)));
    if (childProfile.id === updated.id) {
      setChildProfileState(updated);
    }
    return updated;
  };

  const deleteProfile = async (id: string) => {
    if (profiles.length <= 1) return;
    await apiService.deleteProfile(id);
    const remaining = profiles.filter(p => p.id !== id);
    setProfiles(remaining);
    if (childProfile.id === id && remaining[0]) {
      setChildProfileState(remaining[0]);
      apiService.setActiveProfileId(remaining[0].id);
      await loadChildData(remaining[0].id);
    }
  };

  const updateParentSettings = async (patch: Partial<ParentSettings>) => {
    const updated = await apiService.saveSettings(patch);
    setParentSettings(updated);
    audioService.setMuted(!updated.soundEnabled);
    voiceService.setMuted(!updated.ttsEnabled);
    voiceService.setRate(updated.ttsRate || 0.95);
    setIsMuted(!updated.soundEnabled);
    return updated;
  };

  const toggleMute = () => {
    const newMute = audioService.toggleMute();
    voiceService.setMuted(newMute);
    setIsMuted(newMute);
    void updateParentSettings({ soundEnabled: !newMute, ttsEnabled: !newMute });
  };

  const speakText = (text: string) => {
    if (!parentSettings.ttsEnabled) return;
    voiceService.speak(text, { rate: parentSettings.ttsRate });
  };

  const triggerConfetti = () => {
    if (reducedMotion) return;
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#38bdf8', '#f43f5e', '#fbbf24', '#a855f7', '#22c55e'],
    });
  };

  const addReward = (
    stars: number,
    coins: number,
    module: ModuleType,
    activityName: string,
    score: number,
    timeSpentMin: number = 3,
    topic?: string,
    difficulty: 'easy' | 'medium' | 'hard' = 'easy'
  ) => {
    audioService.playStarChime();
    triggerConfetti();

    void (async () => {
      const result = await apiService.recordActivity({
        childId: childProfile.id,
        module,
        activityName,
        topic,
        difficulty,
        score,
        timeSpentMinutes: timeSpentMin,
        starsEarned: stars,
        coinsEarned: coins,
      });

      if (result.profile && result.missions) {
        setChildProfileState(result.profile);
        setProfiles(list => list.map(p => (p.id === result.profile!.id ? result.profile! : p)));
        setActivityRecords(prev => [result.activity, ...prev]);
        setDailyMissions(result.missions);
      } else {
        // Local fallback state sync
        setActivityRecords(prev => [result.activity, ...prev]);
        setChildProfile(prev => {
          const newStars = prev.stars + stars;
          const newCoins = prev.coins + coins;
          const newXp = (prev.xp || prev.stars) + stars + Math.round(score / 10);
          const newLevel = Math.floor(newXp / 100) + 1;
          return { ...prev, stars: newStars, coins: newCoins, xp: newXp, level: newLevel };
        });
        const targetMod = module === 'songs' ? 'stories' : module;
        setDailyMissions(prev =>
          prev.map(m => {
            if (m.module === targetMod && !m.completed) {
              const nextCount = Math.min(m.targetCount, m.currentCount + 1);
              return { ...m, currentCount: nextCount, completed: nextCount >= m.targetCount };
            }
            return m;
          })
        );
      }
    })();
  };

  const claimMission = (missionId: string) => {
    const mission = dailyMissions.find(m => m.id === missionId);
    if (!mission || mission.claimed || !mission.completed) return;

    audioService.playSuccess();
    triggerConfetti();

    // Optimistically guard against double click
    setDailyMissions(prev => prev.map(m => (m.id === missionId ? { ...m, claimed: true } : m)));

    void (async () => {
      const res = await apiService.claimMission(missionId);
      if (res.profile) {
        setChildProfileState(res.profile);
        setProfiles(list => list.map(p => (p.id === res.profile!.id ? res.profile! : p)));
      } else {
        setChildProfile(prev => {
          const newStars = prev.stars + mission.rewardStars;
          const newXp = (prev.xp || prev.stars) + mission.rewardStars;
          return {
            ...prev,
            stars: newStars,
            coins: prev.coins + mission.rewardCoins,
            xp: newXp,
            level: Math.floor(newXp / 100) + 1,
          };
        });
      }
    })();
  };

  const purchaseShopItem = (itemId: string): { ok: boolean; message: string } => {
    const item = SHOP_ITEMS.find(i => i.id === itemId);
    if (!item) return { ok: false, message: 'Item not found.' };

    const alreadyOwned =
      item.category === 'island_decoration'
        ? childProfile.islandDecorations.includes(item.id)
        : childProfile.unlockedItems.includes(item.id);

    if (alreadyOwned) {
      return { ok: false, message: 'You already own this item!' };
    }
    if (childProfile.coins < item.costCoins) {
      return { ok: false, message: `Need ${item.costCoins - childProfile.coins} more coins!` };
    }

    audioService.playSuccess();
    triggerConfetti();

    const updatedAvatarConfig =
      item.applyKey && item.applyValue
        ? { ...childProfile.avatarConfig, [item.applyKey]: item.applyValue }
        : childProfile.avatarConfig;

    const updated: ChildProfile = {
      ...childProfile,
      coins: childProfile.coins - item.costCoins,
      unlockedItems:
        item.category === 'island_decoration'
          ? childProfile.unlockedItems
          : [...childProfile.unlockedItems, item.id],
      islandDecorations:
        item.category === 'island_decoration'
          ? [...childProfile.islandDecorations, item.id]
          : childProfile.islandDecorations,
      avatarConfig: updatedAvatarConfig,
    };

    setChildProfile(updated);
    return { ok: true, message: `Unlocked ${item.name}!` };
  };

  const setBuddy = (animal: AnimalType) => {
    setChildProfile(prev => ({ ...prev, buddy: animal }));
    audioService.playPop();
  };

  const verifyParentPin = async (pin: string) => {
    const res = await apiService.verifyParentPin(pin);
    if (res.verified) {
      setIsParentVerified(true);
      return true;
    }
    return false;
  };

  const lockParentMode = () => {
    setIsParentVerified(false);
    setIsParentMode(false);
  };

  const refreshChildData = async () => {
    await loadChildData(childProfile.id);
  };

  return (
    <AppContext.Provider
      value={{
        isLoading,
        profiles,
        childProfile,
        setChildProfile,
        selectProfile,
        createProfile,
        updateProfile,
        deleteProfile,
        dailyMissions,
        activityRecords,
        parentSettings,
        updateParentSettings,
        reducedMotion,
        isMuted,
        toggleMute,
        addReward,
        claimMission,
        purchaseShopItem,
        speakText,
        triggerConfetti,
        isParentMode,
        setIsParentMode,
        isParentVerified,
        verifyParentPin,
        lockParentMode,
        activeBuddy: childProfile.buddy,
        setBuddy,
        screenTimeMinutesToday,
        isScreenTimeLimitReached,
        refreshChildData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
