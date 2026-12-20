import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'animo_skool.db');
export const db = new DatabaseSync(DB_PATH);

export const DEFAULT_AVATAR_CONFIG = {
  face: 'happy',
  hairStyle: 'curly',
  hairColor: '#4A2C2A',
  skinTone: '#F6C6A5',
  outfit: 'explorer',
  outfitColor: '#4A90E2',
  hat: 'none',
  accessory: 'star_badge',
  shoes: 'sneakers',
  background: 'sky',
};

export function hashPin(pin: string, salt = crypto.randomBytes(16).toString('hex')): string {
  const derived = crypto.scryptSync(pin, salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPinHash(pin: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const actualBuf = crypto.scryptSync(pin, salt, 32);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function initDatabase() {
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS parent_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      pin_hash TEXT NOT NULL,
      pin_configured INTEGER NOT NULL DEFAULT 0,
      screen_time_limit_minutes INTEGER NOT NULL DEFAULT 60,
      daily_goal_activities INTEGER NOT NULL DEFAULT 5,
      sound_enabled INTEGER NOT NULL DEFAULT 1,
      tts_enabled INTEGER NOT NULL DEFAULT 1,
      tts_rate REAL NOT NULL DEFAULT 0.95,
      reduced_motion INTEGER NOT NULL DEFAULT 0,
      allowed_modules_json TEXT NOT NULL,
      photo_processing_allowed INTEGER NOT NULL DEFAULT 0,
      strict_age_filtering INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS child_profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      age_group TEXT NOT NULL,
      buddy TEXT NOT NULL,
      stars INTEGER NOT NULL DEFAULT 0,
      coins INTEGER NOT NULL DEFAULT 0,
      xp INTEGER NOT NULL DEFAULT 0,
      level INTEGER NOT NULL DEFAULT 1,
      streak_days INTEGER NOT NULL DEFAULT 1,
      last_active_date TEXT NOT NULL,
      unlocked_badges_json TEXT NOT NULL,
      unlocked_items_json TEXT NOT NULL,
      island_decorations_json TEXT NOT NULL,
      avatar_bg_color TEXT NOT NULL,
      avatar_config_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_records (
      id TEXT PRIMARY KEY,
      child_id TEXT NOT NULL,
      module TEXT NOT NULL,
      activity_name TEXT NOT NULL,
      topic TEXT,
      difficulty TEXT,
      score INTEGER NOT NULL,
      time_spent_minutes INTEGER NOT NULL,
      date TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 1,
      attempts INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_missions (
      id TEXT PRIMARY KEY,
      child_id TEXT NOT NULL,
      mission_date TEXT NOT NULL,
      title TEXT NOT NULL,
      module TEXT NOT NULL,
      target_count INTEGER NOT NULL,
      current_count INTEGER NOT NULL DEFAULT 0,
      reward_stars INTEGER NOT NULL,
      reward_coins INTEGER NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      claimed INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS photo_avatar_requests (
      id TEXT PRIMARY KEY,
      child_id TEXT NOT NULL,
      child_name TEXT NOT NULL,
      image_data_url TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      parent_note TEXT,
      created_at TEXT NOT NULL,
      reviewed_at TEXT
    );
  `);

  const today = new Date().toISOString().split('T')[0];

  // Seed default parent settings (default starter PIN is 1234, marked pin_configured=0 so parent is prompted to customize)
  const settingsRow = db.prepare('SELECT id FROM parent_settings WHERE id = 1').get();
  if (!settingsRow) {
    const defaultAllowed = ['math', 'abacus', 'coding', 'logic', 'stories', 'songs', 'rewards'];
    db.prepare(`
      INSERT INTO parent_settings (
        id, pin_hash, pin_configured, screen_time_limit_minutes, daily_goal_activities,
        sound_enabled, tts_enabled, tts_rate, reduced_motion, allowed_modules_json,
        photo_processing_allowed, strict_age_filtering, updated_at
      ) VALUES (1, ?, 0, 60, 5, 1, 1, 0.95, 0, ?, 0, 1, ?)
    `).run(hashPin('1234'), JSON.stringify(defaultAllowed), new Date().toISOString());
  }

  // Seed starter child profile if none exist
  const profileCount = db.prepare('SELECT COUNT(*) as cnt FROM child_profiles').get() as { cnt: number };
  if (profileCount.cnt === 0) {
    db.prepare(`
      INSERT INTO child_profiles (
        id, name, age, age_group, buddy, stars, coins, xp, level, streak_days,
        last_active_date, unlocked_badges_json, unlocked_items_json, island_decorations_json,
        avatar_bg_color, avatar_config_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'child_1',
      'Alex',
      7,
      '6-8',
      'panda',
      120,
      65,
      120,
      2,
      3,
      today,
      JSON.stringify(['first_steps', 'math_explorer']),
      JSON.stringify(['explorer', 'sneakers', 'sky']),
      JSON.stringify(['welcome_banner']),
      'bg-emerald-400',
      JSON.stringify(DEFAULT_AVATAR_CONFIG),
      new Date().toISOString()
    );

    const starterActivities = [
      { id: 'seed_1', module: 'coding', name: 'Fox Finds the Apple', topic: 'sequence', diff: 'easy', score: 90, mins: 8, date: today },
      { id: 'seed_2', module: 'math', name: 'Addition Adventure', topic: 'addition', diff: 'easy', score: 85, mins: 6, date: today },
      { id: 'seed_3', module: 'logic', name: 'Pattern Forest', topic: 'pattern', diff: 'medium', score: 92, mins: 7, date: today },
      { id: 'seed_4', module: 'abacus', name: 'Abacus Counting 1-5', topic: 'counting', diff: 'easy', score: 88, mins: 5, date: today },
      { id: 'seed_5', module: 'stories', name: "Rabbit's Number Garden", topic: 'comprehension', diff: 'easy', score: 100, mins: 6, date: today },
    ];

    const insertAct = db.prepare(`
      INSERT INTO activity_records (
        id, child_id, module, activity_name, topic, difficulty, score, time_spent_minutes, date, completed, attempts, created_at
      ) VALUES (?, 'child_1', ?, ?, ?, ?, ?, ?, ?, 1, 1, ?)
    `);

    for (const act of starterActivities) {
      insertAct.run(act.id, act.module, act.name, act.topic, act.diff, act.score, act.mins, act.date, new Date().toISOString());
    }
  }
}

export function ensureDailyMissionsForChild(childId: string, missionDate: string) {
  const existing = db
    .prepare('SELECT * FROM daily_missions WHERE child_id = ? AND mission_date = ?')
    .all(childId, missionDate);

  if (existing.length > 0) return existing;

  const templates = [
    { id: `${childId}_${missionDate}_m1`, title: 'Solve 3 Math Challenges', module: 'math', targetCount: 3, currentCount: 0, rewardStars: 40, rewardCoins: 20 },
    { id: `${childId}_${missionDate}_m2`, title: 'Complete a Coding Quest', module: 'coding', targetCount: 1, currentCount: 0, rewardStars: 45, rewardCoins: 25 },
    { id: `${childId}_${missionDate}_m3`, title: 'Solve 2 Logic Puzzles', module: 'logic', targetCount: 2, currentCount: 0, rewardStars: 35, rewardCoins: 20 },
    { id: `${childId}_${missionDate}_m4`, title: 'Practice Abacus Beads', module: 'abacus', targetCount: 2, currentCount: 0, rewardStars: 40, rewardCoins: 20 },
    { id: `${childId}_${missionDate}_m5`, title: 'Read a Story or Sing a Song', module: 'stories', targetCount: 1, currentCount: 0, rewardStars: 30, rewardCoins: 15 },
  ];

  const insert = db.prepare(`
    INSERT OR IGNORE INTO daily_missions (
      id, child_id, mission_date, title, module, target_count, current_count,
      reward_stars, reward_coins, completed, claimed
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)
  `);

  for (const m of templates) {
    insert.run(m.id, childId, missionDate, m.title, m.module, m.targetCount, m.currentCount, m.rewardStars, m.rewardCoins);
  }

  return db
    .prepare('SELECT * FROM daily_missions WHERE child_id = ? AND mission_date = ?')
    .all(childId, missionDate);
}
