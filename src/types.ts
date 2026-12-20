export type AgeGroup = '3-5' | '6-8' | '9-12';

export type AnimalType = 'panda' | 'rabbit' | 'elephant' | 'fox' | 'owl' | 'monkey' | 'parrot';

export type AnimalState = 'idle' | 'happy' | 'celebrate' | 'thinking' | 'encouraging' | 'talking';

export type ModuleType = 'math' | 'abacus' | 'coding' | 'logic' | 'stories' | 'songs' | 'rewards';

export type AvatarFace = 'happy' | 'curious' | 'cool' | 'wink';
export type AvatarHairStyle = 'curly' | 'bob' | 'spiky' | 'pigtails' | 'short' | 'braids';
export type AvatarOutfit = 'explorer' | 'astronaut' | 'wizard' | 'artist' | 'coder';
export type AvatarHat = 'none' | 'cap' | 'crown' | 'wizard_hat' | 'headband' | 'beanie';
export type AvatarAccessory = 'none' | 'glasses' | 'star_badge' | 'headphones' | 'cape';
export type AvatarShoes = 'sneakers' | 'boots' | 'magic_shoes';
export type AvatarBackground = 'sky' | 'meadow' | 'space' | 'rainbow' | 'forest';

export interface AvatarConfig {
  face: AvatarFace;
  hairStyle: AvatarHairStyle;
  hairColor: string;
  skinTone: string;
  outfit: AvatarOutfit;
  outfitColor: string;
  hat: AvatarHat;
  accessory: AvatarAccessory;
  shoes: AvatarShoes;
  background: AvatarBackground;
  photoAvatarApproved?: boolean;
  photoAvatarStyle?: string;
}

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  ageGroup: AgeGroup;
  buddy: AnimalType;
  stars: number;
  coins: number;
  xp: number;
  level: number;
  streakDays: number;
  lastActiveDate?: string;
  unlockedBadges: string[];
  unlockedItems: string[];
  islandDecorations: string[];
  avatarBgColor: string;
  avatarConfig: AvatarConfig;
  createdAt?: string;
}

export interface ActivityRecord {
  id: string;
  childId?: string;
  module: ModuleType;
  activityName: string;
  topic?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  score: number; // percentage 0-100
  timeSpentMinutes: number;
  date: string; // YYYY-MM-DD
  completed: boolean;
  attempts?: number;
}

export interface DailyMission {
  id: string;
  title: string;
  targetCount: number;
  currentCount: number;
  rewardStars: number;
  rewardCoins: number;
  module: ModuleType;
  completed: boolean;
  claimed: boolean;
  missionDate?: string;
}

export interface WeeklyChallenge {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  rewardStars: number;
  rewardCoins: number;
  completed: boolean;
  claimed: boolean;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: ModuleType | 'general';
  requiredStars: number;
  requirementLabel?: string;
}

export interface SectorInterest {
  module: ModuleType;
  label: string;
  icon: string;
  percentage: number;
  totalMinutes: number;
  activitiesCompleted: number;
  averageScore: number;
}

export interface ParentSettings {
  pinConfigured: boolean;
  screenTimeLimitMinutes: number;
  dailyGoalActivities: number;
  soundEnabled: boolean;
  ttsEnabled: boolean;
  ttsRate: number;
  reducedMotion: boolean;
  allowedModules: ModuleType[];
  photoProcessingAllowed: boolean;
  strictAgeFiltering: boolean;
}

export interface PhotoAvatarRequest {
  id: string;
  childId: string;
  childName: string;
  imageDataUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string;
  parentNote?: string;
}

export interface LearningRecommendation {
  id: string;
  module: ModuleType;
  title: string;
  reason: string;
  recommendedDifficulty: 'easy' | 'medium' | 'hard';
  path: string;
  source: 'adaptive-engine' | 'gemini-ai';
}

export interface StoryItem {
  id: string;
  title: string;
  guide: AnimalType;
  coverImage: string;
  themeColor: string;
  summary: string;
  pages: {
    pageNumber: number;
    text: string;
    illustrationPrompt: string;
    bgGradient: string;
    characterPose: AnimalState;
  }[];
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
  }[];
}

export interface SongItem {
  id: string;
  title: string;
  category: string;
  duration: string;
  color: string;
  lyrics: string[];
  notes: string[];
}
