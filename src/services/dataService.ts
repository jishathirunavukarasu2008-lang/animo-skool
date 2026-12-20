import { AgeGroup, ModuleType } from '../types';

import mathCsvRaw from '../data/math_questions.csv?raw';
import logicCsvRaw from '../data/logic_questions.csv?raw';
import activityLogCsvRaw from '../data/activity_log_sample.csv?raw';

import codingActivitiesJson from '../data/coding_activities.json';
import storiesJson from '../data/stories.json';
import songsJson from '../data/songs.json';
import abacusGestureLabelsJson from '../data/abacus_gesture_labels.json';

// --- Type Definitions ---
export interface MathDatasetItem {
  id: number;
  ageGroup: AgeGroup;
  topic: string;
  difficulty: string;
  question: string;
  options: string[];
  answer: string;
}

export interface LogicDatasetItem {
  id: number;
  ageGroup: AgeGroup;
  type: string;
  difficulty: string;
  question: string;
  options: string[];
  answer: string;
}

export interface CodingActivityItem {
  id: number;
  ageGroup: AgeGroup;
  topic: string;
  difficulty: string;
  title: string;
  story: string;
  goal: string;
  blocks: string[];
  rewardStars: number;
}

export interface StoryDatasetItem {
  id: number;
  ageGroup: AgeGroup;
  title: string;
  guide: string;
  summary: string;
  audio: string;
  questions: {
    question: string;
    options: string[];
    answer: string;
  }[];
}

export interface SongDatasetItem {
  id: number;
  ageGroup: AgeGroup;
  title: string;
  topic: string;
  audio: string;
  durationSeconds: number;
}

export interface ActivityLogDatasetItem {
  childId: number;
  date: string;
  module: ModuleType;
  activity: string;
  timeSpentMinutes: number;
  score: number;
  completed: boolean;
  attempts: number;
}

export interface AbacusGestureLabel {
  label: string;
  description: string;
  abacusValue: number;
}

// --- CSV Helper Parser ---
function parseCsv(csvText: string): Record<string, string>[] {
  const lines: string[] = [];
  let currentLine = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    if (char === '"') {
      inQuotes = !inQuotes;
      currentLine += char;
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      if (currentLine.trim().length > 0) {
        lines.push(currentLine.trim());
      }
      currentLine = '';
    } else {
      currentLine += char;
    }
  }
  if (currentLine.trim().length > 0) {
    lines.push(currentLine.trim());
  }

  if (lines.length === 0) return [];

  const parseRow = (line: string): string[] => {
    const cells: string[] = [];
    let cell = '';
    let cellInQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        cellInQuotes = !cellInQuotes;
      } else if (c === ',' && !cellInQuotes) {
        cells.push(cell.trim());
        cell = '';
      } else {
        cell += c;
      }
    }
    cells.push(cell.trim());
    return cells.map(v => v.replace(/^"|"$/g, '').trim());
  };

  const headers = parseRow(lines[0]);
  const records: Record<string, string>[] = [];

  for (let l = 1; l < lines.length; l++) {
    const values = parseRow(lines[l]);
    if (values.length >= headers.length) {
      const record: Record<string, string> = {};
      headers.forEach((header, idx) => {
        record[header] = values[idx] || '';
      });
      records.push(record);
    }
  }

  return records;
}

// --- Reusable Data Loader Service ---
export const dataService = {
  // 1. Math Questions
  getMathQuestions(ageGroup?: AgeGroup): MathDatasetItem[] {
    const records = parseCsv(mathCsvRaw);
    const parsed: MathDatasetItem[] = records.map(r => ({
      id: Number(r.id),
      ageGroup: r.age_group as AgeGroup,
      topic: r.topic,
      difficulty: r.difficulty,
      question: r.question,
      options: [r.option_a, r.option_b, r.option_c, r.option_d].filter(Boolean),
      answer: r.answer,
    }));

    if (ageGroup) {
      return parsed.filter(q => q.ageGroup === ageGroup);
    }
    return parsed;
  },

  // 2. Logic Questions
  getLogicQuestions(ageGroup?: AgeGroup): LogicDatasetItem[] {
    const records = parseCsv(logicCsvRaw);
    const parsed: LogicDatasetItem[] = records.map(r => ({
      id: Number(r.id),
      ageGroup: r.age_group as AgeGroup,
      type: r.type,
      difficulty: r.difficulty,
      question: r.question,
      options: [r.option_a, r.option_b, r.option_c, r.option_d].filter(Boolean),
      answer: r.answer,
    }));

    if (ageGroup) {
      return parsed.filter(q => q.ageGroup === ageGroup);
    }
    return parsed;
  },

  // 3. Coding Activities
  getCodingActivities(ageGroup?: AgeGroup): CodingActivityItem[] {
    const activities = codingActivitiesJson as any[];
    const parsed: CodingActivityItem[] = activities.map(item => ({
      id: Number(item.id),
      ageGroup: item.age_group as AgeGroup,
      topic: item.topic,
      difficulty: item.difficulty,
      title: item.title,
      story: item.story,
      goal: item.goal,
      blocks: item.blocks || [],
      rewardStars: Number(item.reward_stars),
    }));

    if (ageGroup) {
      return parsed.filter(a => a.ageGroup === ageGroup);
    }
    return parsed;
  },

  // 4. Stories
  getStories(ageGroup?: AgeGroup): StoryDatasetItem[] {
    const stories = storiesJson as any[];
    const parsed: StoryDatasetItem[] = stories.map(item => ({
      id: Number(item.id),
      ageGroup: item.age_group as AgeGroup,
      title: item.title,
      guide: item.guide,
      summary: item.summary,
      audio: item.audio,
      questions: (item.questions || []).map((q: any) => ({
        question: q.question,
        options: q.options || [],
        answer: q.answer,
      })),
    }));

    if (ageGroup) {
      return parsed.filter(s => s.ageGroup === ageGroup);
    }
    return parsed;
  },

  // 5. Songs
  getSongs(ageGroup?: AgeGroup): SongDatasetItem[] {
    const songs = songsJson as any[];
    const parsed: SongDatasetItem[] = songs.map(item => ({
      id: Number(item.id),
      ageGroup: item.age_group as AgeGroup,
      title: item.title,
      topic: item.topic,
      audio: item.audio,
      durationSeconds: Number(item.duration_seconds),
    }));

    if (ageGroup) {
      return parsed.filter(s => s.ageGroup === ageGroup);
    }
    return parsed;
  },

  // 6. Activity Log Sample (Parent Dashboard Mock Data)
  getActivityLogSample(): ActivityLogDatasetItem[] {
    const records = parseCsv(activityLogCsvRaw);
    return records.map(r => ({
      childId: Number(r.child_id),
      date: r.date,
      module: r.module as ModuleType,
      activity: r.activity,
      timeSpentMinutes: Number(r.time_spent_minutes),
      score: Number(r.score),
      completed: r.completed === 'True' || r.completed === 'true',
      attempts: Number(r.attempts),
    }));
  },

  // 7. Abacus Gesture Labels
  getAbacusGestureLabels(): AbacusGestureLabel[] {
    const labels = abacusGestureLabelsJson as any[];
    return labels.map(item => ({
      label: item.label,
      description: item.description,
      abacusValue: Number(item.abacus_value),
    }));
  },
};
