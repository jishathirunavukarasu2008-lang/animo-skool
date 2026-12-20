import { ActivityRecord, ChildProfile, LearningRecommendation, ModuleType } from '../types';

const MODULE_META: Record<ModuleType, { label: string; path: string }> = {
  math: { label: 'Number Mountain (Maths)', path: '/math' },
  coding: { label: 'Coding Forest', path: '/coding' },
  logic: { label: 'Puzzle Cave (Logic)', path: '/logic' },
  abacus: { label: 'Abacus Garden', path: '/abacus' },
  stories: { label: 'Stories Kingdom', path: '/stories' },
  songs: { label: 'Music Valley', path: '/songs' },
  rewards: { label: 'Rewards Castle', path: '/rewards' },
};

export function computeLocalRecommendations(
  profile: ChildProfile,
  activities: ActivityRecord[]
): {
  recommendations: LearningRecommendation[];
  insights: { strengths: string[]; focusAreas: string[]; summary: string; aiEnhanced: boolean };
} {
  const modules: ModuleType[] = ['math', 'coding', 'logic', 'abacus', 'stories', 'songs'];
  const stats = modules.map(mod => {
    const rows = activities.filter(a => a.module === mod);
    const count = rows.length;
    const avgScore = count > 0 ? Math.round(rows.reduce((s, r) => s + r.score, 0) / count) : 0;
    return { mod, count, avgScore };
  });

  const recs: LearningRecommendation[] = [];

  for (const s of stats) {
    if (s.count > 0 && s.avgScore < 75) {
      recs.push({
        id: `local_rev_${s.mod}`,
        module: s.mod,
        title: `Practice ${MODULE_META[s.mod].label}`,
        reason: `Average score is ${s.avgScore}%. Gentle hints and easier steps will boost confidence.`,
        recommendedDifficulty: 'easy',
        path: MODULE_META[s.mod].path,
        source: 'adaptive-engine',
      });
    }
  }

  for (const s of [...stats].sort((a, b) => a.count - b.count).slice(0, 2)) {
    if (!recs.some(r => r.module === s.mod)) {
      const diff = s.avgScore >= 90 ? 'hard' : s.avgScore >= 75 ? 'medium' : 'easy';
      recs.push({
        id: `local_next_${s.mod}`,
        module: s.mod,
        title: s.count === 0 ? `Explore ${MODULE_META[s.mod].label}` : `Continue ${MODULE_META[s.mod].label}`,
        reason:
          s.count === 0
            ? `Not yet explored! Tailored for ages ${profile.ageGroup}.`
            : `${s.count} completed at ${s.avgScore}% average.`,
        recommendedDifficulty: diff,
        path: MODULE_META[s.mod].path,
        source: 'adaptive-engine',
      });
    }
  }

  const strengths = stats
    .filter(s => s.count > 0 && s.avgScore >= 85)
    .map(s => `${MODULE_META[s.mod].label}: ${s.avgScore}% average across ${s.count} activities`);

  const focusAreas = stats
    .filter(s => s.count === 0 || s.avgScore < 75)
    .slice(0, 3)
    .map(s =>
      s.count === 0
        ? `${MODULE_META[s.mod].label}: Ready to explore`
        : `${MODULE_META[s.mod].label}: ${s.avgScore}% average — try guided practice`
    );

  return {
    recommendations: recs.slice(0, 4),
    insights: {
      strengths: strengths.length > 0 ? strengths : [`${profile.name} is getting started across ANIMO Island!`],
      focusAreas: focusAreas.length > 0 ? focusAreas : ['Balanced activity across modules!'],
      summary: `${profile.name} (Age ${profile.age}, Group ${profile.ageGroup}) has completed ${activities.length} activities and earned ${profile.stars} stars.`,
      aiEnhanced: false,
    },
  };
}
