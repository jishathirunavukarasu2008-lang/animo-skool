import {
  ActivityRecord,
  ChildProfile,
  DailyMission,
  LearningRecommendation,
  ParentSettings,
  PhotoAvatarRequest,
} from '../types';
import { DEFAULT_AVATAR_CONFIG } from '../data/rewardsCatalog';

const LS_PROFILES = 'animo_profiles_v2';
const LS_ACTIVE_ID = 'animo_active_profile_id_v2';
const LS_ACTIVITIES = 'animo_activities_v2';
const LS_MISSIONS = 'animo_missions_v2';
const LS_SETTINGS = 'animo_parent_settings_v2';
const LS_PHOTOS = 'animo_photo_requests_v2';

export const DEFAULT_PARENT_SETTINGS: ParentSettings = {
  pinConfigured: false,
  screenTimeLimitMinutes: 60,
  dailyGoalActivities: 5,
  soundEnabled: true,
  ttsEnabled: true,
  ttsRate: 0.95,
  reducedMotion: false,
  allowedModules: ['math', 'abacus', 'coding', 'logic', 'stories', 'songs', 'rewards'],
  photoProcessingAllowed: false,
  strictAgeFiltering: true,
};

function createLocalStarterProfile(): ChildProfile {
  return {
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
    lastActiveDate: new Date().toISOString().split('T')[0],
    unlockedBadges: ['first_steps', 'math_explorer'],
    unlockedItems: ['explorer', 'sneakers', 'sky'],
    islandDecorations: ['welcome_banner'],
    avatarBgColor: 'bg-emerald-400',
    avatarConfig: { ...DEFAULT_AVATAR_CONFIG },
  };
}

function createLocalMissions(childId: string): DailyMission[] {
  const today = new Date().toISOString().split('T')[0];
  return [
    { id: `${childId}_${today}_m1`, title: 'Solve 3 Math Challenges', module: 'math', targetCount: 3, currentCount: 0, rewardStars: 40, rewardCoins: 20, completed: false, claimed: false, missionDate: today },
    { id: `${childId}_${today}_m2`, title: 'Complete a Coding Quest', module: 'coding', targetCount: 1, currentCount: 0, rewardStars: 45, rewardCoins: 25, completed: false, claimed: false, missionDate: today },
    { id: `${childId}_${today}_m3`, title: 'Solve 2 Logic Puzzles', module: 'logic', targetCount: 2, currentCount: 0, rewardStars: 35, rewardCoins: 20, completed: false, claimed: false, missionDate: today },
    { id: `${childId}_${today}_m4`, title: 'Practice Abacus Beads', module: 'abacus', targetCount: 2, currentCount: 0, rewardStars: 40, rewardCoins: 20, completed: false, claimed: false, missionDate: today },
    { id: `${childId}_${today}_m5`, title: 'Read a Story or Sing a Song', module: 'stories', targetCount: 1, currentCount: 0, rewardStars: 30, rewardCoins: 15, completed: false, claimed: false, missionDate: today },
  ];
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(errText || `HTTP ${res.status}`);
  }
  return res.json();
}

export const apiService = {
  getActiveProfileId(): string | null {
    return localStorage.getItem(LS_ACTIVE_ID);
  },

  setActiveProfileId(id: string) {
    localStorage.setItem(LS_ACTIVE_ID, id);
  },

  async getProfiles(): Promise<ChildProfile[]> {
    try {
      const profiles = await fetchJson<ChildProfile[]>('/api/profiles');
      localStorage.setItem(LS_PROFILES, JSON.stringify(profiles));
      return profiles;
    } catch {
      const saved = localStorage.getItem(LS_PROFILES);
      if (saved) return JSON.parse(saved);
      const starter = [createLocalStarterProfile()];
      localStorage.setItem(LS_PROFILES, JSON.stringify(starter));
      return starter;
    }
  },

  async createProfile(payload: {
    name: string;
    age: number;
    ageGroup: ChildProfile['ageGroup'];
    buddy: ChildProfile['buddy'];
    avatarBgColor?: string;
    avatarConfig?: ChildProfile['avatarConfig'];
  }): Promise<ChildProfile> {
    try {
      const created = await fetchJson<ChildProfile>('/api/profiles', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return created;
    } catch {
      const existing = await this.getProfiles();
      const created: ChildProfile = {
        id: `child_${Date.now()}`,
        name: payload.name.trim(),
        age: payload.age,
        ageGroup: payload.ageGroup,
        buddy: payload.buddy,
        stars: 0,
        coins: 20,
        xp: 0,
        level: 1,
        streakDays: 1,
        lastActiveDate: new Date().toISOString().split('T')[0],
        unlockedBadges: ['first_steps'],
        unlockedItems: ['explorer', 'sneakers', 'sky'],
        islandDecorations: [],
        avatarBgColor: payload.avatarBgColor || 'bg-sky-400',
        avatarConfig: payload.avatarConfig || { ...DEFAULT_AVATAR_CONFIG },
      };
      const updated = [...existing, created];
      localStorage.setItem(LS_PROFILES, JSON.stringify(updated));
      return created;
    }
  },

  async updateProfile(profile: ChildProfile): Promise<ChildProfile> {
    try {
      const updated = await fetchJson<ChildProfile>(`/api/profiles/${profile.id}`, {
        method: 'PUT',
        body: JSON.stringify(profile),
      });
      return updated;
    } catch {
      const list = await this.getProfiles();
      const updatedList = list.map(p => (p.id === profile.id ? profile : p));
      localStorage.setItem(LS_PROFILES, JSON.stringify(updatedList));
      return profile;
    }
  },

  async deleteProfile(id: string): Promise<void> {
    try {
      await fetchJson(`/api/profiles/${id}`, { method: 'DELETE' });
    } catch {
      const list = await this.getProfiles();
      if (list.length > 1) {
        localStorage.setItem(LS_PROFILES, JSON.stringify(list.filter(p => p.id !== id)));
      }
    }
  },

  async getActivities(childId: string): Promise<ActivityRecord[]> {
    try {
      const rows = await fetchJson<ActivityRecord[]>(`/api/activities/${childId}`);
      localStorage.setItem(`${LS_ACTIVITIES}_${childId}`, JSON.stringify(rows));
      return rows;
    } catch {
      const saved = localStorage.getItem(`${LS_ACTIVITIES}_${childId}`);
      return saved ? JSON.parse(saved) : [];
    }
  },

  async recordActivity(payload: {
    childId: string;
    module: ActivityRecord['module'];
    activityName: string;
    topic?: string;
    difficulty?: ActivityRecord['difficulty'];
    score: number;
    timeSpentMinutes: number;
    starsEarned: number;
    coinsEarned: number;
  }): Promise<{ activity: ActivityRecord; profile?: ChildProfile; missions?: DailyMission[] }> {
    try {
      return await fetchJson('/api/activities', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      const today = new Date().toISOString().split('T')[0];
      const activity: ActivityRecord = {
        id: `act_${Date.now()}`,
        childId: payload.childId,
        module: payload.module,
        activityName: payload.activityName,
        topic: payload.topic,
        difficulty: payload.difficulty || 'easy',
        score: payload.score,
        timeSpentMinutes: payload.timeSpentMinutes,
        date: today,
        completed: true,
      };
      const prev = await this.getActivities(payload.childId);
      localStorage.setItem(`${LS_ACTIVITIES}_${payload.childId}`, JSON.stringify([activity, ...prev]));
      return { activity };
    }
  },

  async getMissions(childId: string): Promise<DailyMission[]> {
    try {
      const rows = await fetchJson<DailyMission[]>(`/api/missions/${childId}`);
      localStorage.setItem(`${LS_MISSIONS}_${childId}`, JSON.stringify(rows));
      return rows;
    } catch {
      const today = new Date().toISOString().split('T')[0];
      const saved = localStorage.getItem(`${LS_MISSIONS}_${childId}`);
      if (saved) {
        const parsed: DailyMission[] = JSON.parse(saved);
        if (parsed[0]?.missionDate === today) return parsed;
      }
      const fresh = createLocalMissions(childId);
      localStorage.setItem(`${LS_MISSIONS}_${childId}`, JSON.stringify(fresh));
      return fresh;
    }
  },

  async claimMission(missionId: string): Promise<{ mission?: DailyMission; profile?: ChildProfile | null }> {
    try {
      return await fetchJson(`/api/missions/${missionId}/claim`, { method: 'POST' });
    } catch {
      return {};
    }
  },

  async getSettings(): Promise<ParentSettings> {
    try {
      const s = await fetchJson<ParentSettings>('/api/settings');
      localStorage.setItem(LS_SETTINGS, JSON.stringify(s));
      return s;
    } catch {
      const saved = localStorage.getItem(LS_SETTINGS);
      return saved ? { ...DEFAULT_PARENT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_PARENT_SETTINGS;
    }
  },

  async saveSettings(settings: Partial<ParentSettings>): Promise<ParentSettings> {
    try {
      const updated = await fetchJson<ParentSettings>('/api/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      localStorage.setItem(LS_SETTINGS, JSON.stringify(updated));
      return updated;
    } catch {
      const curr = await this.getSettings();
      const updated = { ...curr, ...settings };
      localStorage.setItem(LS_SETTINGS, JSON.stringify(updated));
      return updated;
    }
  },

  async verifyParentPin(pin: string): Promise<{ verified: boolean; pinConfigured?: boolean }> {
    try {
      return await fetchJson('/api/auth/parent/verify', {
        method: 'POST',
        body: JSON.stringify({ pin }),
      });
    } catch {
      const savedPin = localStorage.getItem('animo_local_parent_pin') || '1234';
      return { verified: pin === savedPin, pinConfigured: Boolean(localStorage.getItem('animo_local_parent_pin')) };
    }
  },

  async updateParentPin(currentPin: string, newPin: string): Promise<boolean> {
    try {
      await fetchJson('/api/auth/parent/pin', {
        method: 'POST',
        body: JSON.stringify({ currentPin, newPin }),
      });
      return true;
    } catch {
      localStorage.setItem('animo_local_parent_pin', newPin);
      return true;
    }
  },

  async getPhotoRequests(childId?: string): Promise<PhotoAvatarRequest[]> {
    try {
      const url = childId ? `/api/photos?childId=${encodeURIComponent(childId)}` : '/api/photos';
      const rows = await fetchJson<PhotoAvatarRequest[]>(url);
      localStorage.setItem(LS_PHOTOS, JSON.stringify(rows));
      return rows;
    } catch {
      const saved = localStorage.getItem(LS_PHOTOS);
      const rows: PhotoAvatarRequest[] = saved ? JSON.parse(saved) : [];
      return childId ? rows.filter(r => r.childId === childId) : rows;
    }
  },

  async submitPhotoRequest(childId: string, childName: string, imageDataUrl: string): Promise<PhotoAvatarRequest> {
    try {
      return await fetchJson<PhotoAvatarRequest>('/api/photos', {
        method: 'POST',
        body: JSON.stringify({ childId, childName, imageDataUrl }),
      });
    } catch {
      const req: PhotoAvatarRequest = {
        id: `photo_${Date.now()}`,
        childId,
        childName,
        imageDataUrl,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      const all = await this.getPhotoRequests();
      localStorage.setItem(LS_PHOTOS, JSON.stringify([req, ...all]));
      return req;
    }
  },

  async reviewPhotoRequest(id: string, status: 'approved' | 'rejected', parentNote?: string): Promise<void> {
    try {
      await fetchJson(`/api/photos/${id}/review`, {
        method: 'POST',
        body: JSON.stringify({ status, parentNote }),
      });
    } catch {
      const all = await this.getPhotoRequests();
      localStorage.setItem(
        LS_PHOTOS,
        JSON.stringify(all.map(r => (r.id === id ? { ...r, status, parentNote, reviewedAt: new Date().toISOString() } : r)))
      );
    }
  },

  async deletePhotoRequest(id: string): Promise<void> {
    try {
      await fetchJson(`/api/photos/${id}`, { method: 'DELETE' });
    } catch {
      const all = await this.getPhotoRequests();
      localStorage.setItem(LS_PHOTOS, JSON.stringify(all.filter(r => r.id !== id)));
    }
  },

  async getRecommendations(childId: string): Promise<{
    recommendations: LearningRecommendation[];
    insights: { strengths: string[]; focusAreas: string[]; summary: string; aiEnhanced: boolean };
  }> {
    return fetchJson(`/api/recommendations/${childId}`);
  },
};
