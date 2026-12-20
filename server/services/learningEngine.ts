import { GoogleGenAI } from '@google/genai';

export interface ActivityRow {
  module: string;
  activity_name: string;
  topic?: string;
  difficulty?: string;
  score: number;
  time_spent_minutes: number;
  date: string;
  completed: number;
  attempts?: number;
}

export interface ProfileRow {
  id: string;
  name: string;
  age: number;
  age_group: string;
  stars: number;
  level: number;
}

const MODULE_PATHS: Record<string, string> = {
  math: '/math',
  coding: '/coding',
  logic: '/logic',
  abacus: '/abacus',
  stories: '/stories',
  songs: '/songs',
};

const MODULE_LABELS: Record<string, string> = {
  math: 'Number Mountain (Maths)',
  coding: 'Coding Forest',
  logic: 'Puzzle Cave (Logic)',
  abacus: 'Abacus Garden',
  stories: 'Stories Kingdom',
  songs: 'Music Valley',
};

export function computeRuleBasedRecommendations(profile: ProfileRow, activities: ActivityRow[]) {
  const coreModules = ['math', 'coding', 'logic', 'abacus', 'stories', 'songs'];
  const statsByModule = new Map<
    string,
    { count: number; avgScore: number; totalMinutes: number; lastDate: string }
  >();

  for (const mod of coreModules) {
    const rows = activities.filter(a => a.module === mod);
    const count = rows.length;
    const avgScore = count > 0 ? Math.round(rows.reduce((s, r) => s + r.score, 0) / count) : 0;
    const totalMinutes = rows.reduce((s, r) => s + r.time_spent_minutes, 0);
    const lastDate = rows[0]?.date || '';
    statsByModule.set(mod, { count, avgScore, totalMinutes, lastDate });
  }

  const recommendations: {
    id: string;
    module: string;
    title: string;
    reason: string;
    recommendedDifficulty: 'easy' | 'medium' | 'hard';
    path: string;
    source: 'adaptive-engine' | 'gemini-ai';
  }[] = [];

  // 1. Identify modules needing revision (score < 75%)
  for (const [mod, stat] of statsByModule.entries()) {
    if (stat.count > 0 && stat.avgScore < 75) {
      recommendations.push({
        id: `rec_practice_${mod}`,
        module: mod,
        title: `Revision Quest: ${MODULE_LABELS[mod] || mod}`,
        reason: `Average score is ${stat.avgScore}%. Gentle step-by-step practice at an easier pace will build confidence.`,
        recommendedDifficulty: 'easy',
        path: MODULE_PATHS[mod] || '/',
        source: 'adaptive-engine',
      });
    }
  }

  // 2. Identify unexplored or least-practiced modules
  const sortedByLeastCount = [...statsByModule.entries()].sort((a, b) => a[1].count - b[1].count);
  for (const [mod, stat] of sortedByLeastCount.slice(0, 2)) {
    if (!recommendations.some(r => r.module === mod)) {
      const diff: 'easy' | 'medium' | 'hard' =
        stat.avgScore >= 90 ? 'hard' : stat.avgScore >= 75 ? 'medium' : 'easy';
      recommendations.push({
        id: `rec_explore_${mod}`,
        module: mod,
        title:
          stat.count === 0
            ? `Discover ${MODULE_LABELS[mod] || mod}`
            : `Next Step in ${MODULE_LABELS[mod] || mod}`,
        reason:
          stat.count === 0
            ? `${profile.name} hasn't explored this world yet — a great match for ages ${profile.age_group}!`
            : `${stat.count} activities completed with ${stat.avgScore}% average. Ready for ${diff} challenges!`,
        recommendedDifficulty: diff,
        path: MODULE_PATHS[mod] || '/',
        source: 'adaptive-engine',
      });
    }
  }

  // 3. Challenge recommendation for strongest subject
  const strongest = [...statsByModule.entries()]
    .filter(([, s]) => s.count > 0)
    .sort((a, b) => b[1].avgScore - a[1].avgScore)[0];

  if (strongest && !recommendations.some(r => r.module === strongest[0])) {
    const [mod, stat] = strongest;
    recommendations.push({
      id: `rec_challenge_${mod}`,
      module: mod,
      title: `Level-Up Challenge: ${MODULE_LABELS[mod] || mod}`,
      reason: `Top strength with ${stat.avgScore}% average! Try higher-difficulty puzzles to keep growing.`,
      recommendedDifficulty: stat.avgScore >= 85 ? 'hard' : 'medium',
      path: MODULE_PATHS[mod] || '/',
      source: 'adaptive-engine',
    });
  }

  // Parent-friendly strengths & focus insights
  const strengths: string[] = [];
  const focusAreas: string[] = [];

  for (const [mod, stat] of statsByModule.entries()) {
    const label = MODULE_LABELS[mod] || mod;
    if (stat.count > 0 && stat.avgScore >= 85) {
      strengths.push(`${label}: ${stat.avgScore}% avg across ${stat.count} activities`);
    } else if (stat.count === 0) {
      focusAreas.push(`${label}: Not yet explored`);
    } else if (stat.avgScore < 75) {
      focusAreas.push(`${label}: ${stat.avgScore}% avg — would benefit from guided hints`);
    }
  }

  if (strengths.length === 0) {
    strengths.push(`${profile.name} is building momentum across starter activities!`);
  }
  if (focusAreas.length === 0) {
    focusAreas.push('Balanced progress across explored modules. Gradually introduce higher difficulty.');
  }

  return {
    recommendations: recommendations.slice(0, 4),
    insights: {
      strengths,
      focusAreas,
      summary: `${profile.name} (age ${profile.age}, group ${profile.age_group}) has completed ${activities.length} recorded activities with ${profile.stars} stars earned.`,
      aiEnhanced: false,
    },
  };
}

export async function generatePersonalizedInsights(profile: ProfileRow, activities: ActivityRow[]) {
  const baseline = computeRuleBasedRecommendations(profile, activities);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim().length < 10) {
    return baseline;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const compactStats = activities.slice(0, 15).map(a => ({
      module: a.module,
      activity: a.activity_name,
      score: a.score,
      minutes: a.time_spent_minutes,
    }));

    const prompt = `You are an educational advisor for ANIMO SKOOL (ages 3-12).
Child: ${profile.name}, age ${profile.age} (age group ${profile.age_group}), level ${profile.level}.
Recent activities JSON: ${JSON.stringify(compactStats)}
Write a 2-sentence encouraging, specific parent-friendly progress summary based ONLY on the observed data above. Do not invent numbers.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const summaryText = response.text?.trim();
    if (summaryText) {
      baseline.insights.summary = summaryText;
      baseline.insights.aiEnhanced = true;
    }
  } catch (err) {
    // Clean fallback to deterministic rule-based insights if Gemini API fails or is offline
    console.warn('Gemini fallback to adaptive rule engine:', err instanceof Error ? err.message : err);
  }

  return baseline;
}
