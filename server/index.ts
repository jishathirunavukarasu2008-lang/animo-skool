import 'dotenv/config';
import express from 'express';
import {
  db,
  DEFAULT_AVATAR_CONFIG,
  ensureDailyMissionsForChild,
  hashPin,
  initDatabase,
  verifyPinHash,
} from './db.ts';
import { generatePersonalizedInsights } from './services/learningEngine.ts';

initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(express.json({ limit: '6mb' }));

function mapProfileRow(row: any) {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    ageGroup: row.age_group,
    buddy: row.buddy,
    stars: row.stars,
    coins: row.coins,
    xp: row.xp,
    level: row.level,
    streakDays: row.streak_days,
    lastActiveDate: row.last_active_date,
    unlockedBadges: JSON.parse(row.unlocked_badges_json || '[]'),
    unlockedItems: JSON.parse(row.unlocked_items_json || '[]'),
    islandDecorations: JSON.parse(row.island_decorations_json || '[]'),
    avatarBgColor: row.avatar_bg_color,
    avatarConfig: { ...DEFAULT_AVATAR_CONFIG, ...JSON.parse(row.avatar_config_json || '{}') },
    createdAt: row.created_at,
  };
}

function mapActivityRow(row: any) {
  return {
    id: row.id,
    childId: row.child_id,
    module: row.module,
    activityName: row.activity_name,
    topic: row.topic,
    difficulty: row.difficulty,
    score: row.score,
    timeSpentMinutes: row.time_spent_minutes,
    date: row.date,
    completed: Boolean(row.completed),
    attempts: row.attempts,
  };
}

function mapMissionRow(row: any) {
  return {
    id: row.id,
    title: row.title,
    targetCount: row.target_count,
    currentCount: row.current_count,
    rewardStars: row.reward_stars,
    rewardCoins: row.reward_coins,
    module: row.module,
    completed: Boolean(row.completed),
    claimed: Boolean(row.claimed),
    missionDate: row.mission_date,
  };
}

function mapSettingsRow(row: any) {
  return {
    pinConfigured: Boolean(row.pin_configured),
    screenTimeLimitMinutes: row.screen_time_limit_minutes,
    dailyGoalActivities: row.daily_goal_activities,
    soundEnabled: Boolean(row.sound_enabled),
    ttsEnabled: Boolean(row.tts_enabled),
    ttsRate: row.tts_rate,
    reducedMotion: Boolean(row.reduced_motion),
    allowedModules: JSON.parse(row.allowed_modules_json || '[]'),
    photoProcessingAllowed: Boolean(row.photo_processing_allowed),
    strictAgeFiltering: Boolean(row.strict_age_filtering),
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'animo-skool-api', timestamp: new Date().toISOString() });
});

// --- Parent Authentication & Settings ---
app.post('/api/auth/parent/verify', (req, res) => {
  const { pin } = req.body || {};
  if (!pin || typeof pin !== 'string') {
    return res.status(400).json({ error: 'PIN is required' });
  }
  const row = db.prepare('SELECT pin_hash, pin_configured FROM parent_settings WHERE id = 1').get() as any;
  if (!row) return res.status(404).json({ error: 'Settings not initialized' });

  const valid = verifyPinHash(pin, row.pin_hash);
  if (!valid) {
    return res.status(401).json({ verified: false, error: 'Incorrect parent PIN' });
  }
  res.json({ verified: true, pinConfigured: Boolean(row.pin_configured) });
});

app.post('/api/auth/parent/pin', (req, res) => {
  const { currentPin, newPin } = req.body || {};
  if (!newPin || typeof newPin !== 'string' || !/^\d{4,6}$/.test(newPin)) {
    return res.status(400).json({ error: 'New PIN must be 4 to 6 digits' });
  }
  const row = db.prepare('SELECT pin_hash FROM parent_settings WHERE id = 1').get() as any;
  if (!row) return res.status(404).json({ error: 'Settings not initialized' });

  if (currentPin && !verifyPinHash(currentPin, row.pin_hash)) {
    return res.status(401).json({ error: 'Current PIN is incorrect' });
  }

  db.prepare('UPDATE parent_settings SET pin_hash = ?, pin_configured = 1, updated_at = ? WHERE id = 1').run(
    hashPin(newPin),
    new Date().toISOString()
  );
  res.json({ ok: true, pinConfigured: true });
});

app.get('/api/settings', (_req, res) => {
  const row = db.prepare('SELECT * FROM parent_settings WHERE id = 1').get();
  if (!row) return res.status(404).json({ error: 'Settings not found' });
  res.json(mapSettingsRow(row));
});

app.put('/api/settings', (req, res) => {
  const current = db.prepare('SELECT * FROM parent_settings WHERE id = 1').get() as any;
  if (!current) return res.status(404).json({ error: 'Settings not found' });

  const body = req.body || {};
  db.prepare(`
    UPDATE parent_settings SET
      screen_time_limit_minutes = ?,
      daily_goal_activities = ?,
      sound_enabled = ?,
      tts_enabled = ?,
      tts_rate = ?,
      reduced_motion = ?,
      allowed_modules_json = ?,
      photo_processing_allowed = ?,
      strict_age_filtering = ?,
      updated_at = ?
    WHERE id = 1
  `).run(
    Number(body.screenTimeLimitMinutes ?? current.screen_time_limit_minutes),
    Number(body.dailyGoalActivities ?? current.daily_goal_activities),
    body.soundEnabled === undefined ? current.sound_enabled : body.soundEnabled ? 1 : 0,
    body.ttsEnabled === undefined ? current.tts_enabled : body.ttsEnabled ? 1 : 0,
    Number(body.ttsRate ?? current.tts_rate),
    body.reducedMotion === undefined ? current.reduced_motion : body.reducedMotion ? 1 : 0,
    JSON.stringify(body.allowedModules ?? JSON.parse(current.allowed_modules_json)),
    body.photoProcessingAllowed === undefined ? current.photo_processing_allowed : body.photoProcessingAllowed ? 1 : 0,
    body.strictAgeFiltering === undefined ? current.strict_age_filtering : body.strictAgeFiltering ? 1 : 0,
    new Date().toISOString()
  );

  const updated = db.prepare('SELECT * FROM parent_settings WHERE id = 1').get();
  res.json(mapSettingsRow(updated));
});

// --- Child Profiles CRUD ---
app.get('/api/profiles', (_req, res) => {
  const rows = db.prepare('SELECT * FROM child_profiles ORDER BY created_at ASC').all();
  res.json(rows.map(mapProfileRow));
});

app.post('/api/profiles', (req, res) => {
  const { name, age, ageGroup, buddy, avatarBgColor, avatarConfig } = req.body || {};
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Explorer name is required' });
  }
  const parsedAge = Math.max(3, Math.min(12, Number(age || 6)));
  const resolvedGroup =
    ageGroup === '3-5' || ageGroup === '6-8' || ageGroup === '9-12'
      ? ageGroup
      : parsedAge <= 5
      ? '3-5'
      : parsedAge <= 8
      ? '6-8'
      : '9-12';

  const id = `child_${Date.now()}`;
  const today = new Date().toISOString().split('T')[0];

  db.prepare(`
    INSERT INTO child_profiles (
      id, name, age, age_group, buddy, stars, coins, xp, level, streak_days,
      last_active_date, unlocked_badges_json, unlocked_items_json, island_decorations_json,
      avatar_bg_color, avatar_config_json, created_at
    ) VALUES (?, ?, ?, ?, ?, 0, 20, 0, 1, 1, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    name.trim(),
    parsedAge,
    resolvedGroup,
    buddy || 'panda',
    today,
    JSON.stringify(['first_steps']),
    JSON.stringify(['explorer', 'sneakers', 'sky']),
    JSON.stringify([]),
    avatarBgColor || 'bg-emerald-400',
    JSON.stringify({ ...DEFAULT_AVATAR_CONFIG, ...(avatarConfig || {}) }),
    new Date().toISOString()
  );

  ensureDailyMissionsForChild(id, today);
  const created = db.prepare('SELECT * FROM child_profiles WHERE id = ?').get(id);
  res.status(201).json(mapProfileRow(created));
});

app.put('/api/profiles/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM child_profiles WHERE id = ?').get(id) as any;
  if (!existing) return res.status(404).json({ error: 'Profile not found' });

  const b = req.body || {};
  db.prepare(`
    UPDATE child_profiles SET
      name = ?,
      age = ?,
      age_group = ?,
      buddy = ?,
      stars = ?,
      coins = ?,
      xp = ?,
      level = ?,
      streak_days = ?,
      last_active_date = ?,
      unlocked_badges_json = ?,
      unlocked_items_json = ?,
      island_decorations_json = ?,
      avatar_bg_color = ?,
      avatar_config_json = ?
    WHERE id = ?
  `).run(
    b.name ?? existing.name,
    Number(b.age ?? existing.age),
    b.ageGroup ?? existing.age_group,
    b.buddy ?? existing.buddy,
    Number(b.stars ?? existing.stars),
    Number(b.coins ?? existing.coins),
    Number(b.xp ?? existing.xp),
    Number(b.level ?? existing.level),
    Number(b.streakDays ?? existing.streak_days),
    b.lastActiveDate ?? existing.last_active_date,
    JSON.stringify(b.unlockedBadges ?? JSON.parse(existing.unlocked_badges_json)),
    JSON.stringify(b.unlockedItems ?? JSON.parse(existing.unlocked_items_json)),
    JSON.stringify(b.islandDecorations ?? JSON.parse(existing.island_decorations_json)),
    b.avatarBgColor ?? existing.avatar_bg_color,
    JSON.stringify(b.avatarConfig ?? JSON.parse(existing.avatar_config_json)),
    id
  );

  const updated = db.prepare('SELECT * FROM child_profiles WHERE id = ?').get(id);
  res.json(mapProfileRow(updated));
});

app.delete('/api/profiles/:id', (req, res) => {
  const { id } = req.params;
  const countRow = db.prepare('SELECT COUNT(*) as cnt FROM child_profiles').get() as { cnt: number };
  if (countRow.cnt <= 1) {
    return res.status(400).json({ error: 'At least one explorer profile must remain' });
  }
  db.prepare('DELETE FROM activity_records WHERE child_id = ?').run(id);
  db.prepare('DELETE FROM daily_missions WHERE child_id = ?').run(id);
  db.prepare('DELETE FROM photo_avatar_requests WHERE child_id = ?').run(id);
  db.prepare('DELETE FROM child_profiles WHERE id = ?').run(id);
  res.json({ ok: true });
});

// --- Activities & Missions ---
app.get('/api/activities/:childId', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM activity_records WHERE child_id = ? ORDER BY created_at DESC LIMIT 200')
    .all(req.params.childId);
  res.json(rows.map(mapActivityRow));
});

app.post('/api/activities', (req, res) => {
  const {
    childId,
    module,
    activityName,
    topic,
    difficulty,
    score,
    timeSpentMinutes = 3,
    starsEarned = 0,
    coinsEarned = 0,
  } = req.body || {};

  if (!childId || !module || !activityName) {
    return res.status(400).json({ error: 'childId, module, and activityName are required' });
  }

  const profile = db.prepare('SELECT * FROM child_profiles WHERE id = ?').get(childId) as any;
  if (!profile) return res.status(404).json({ error: 'Profile not found' });

  const today = new Date().toISOString().split('T')[0];
  const id = `act_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const nowIso = new Date().toISOString();

  db.prepare(`
    INSERT INTO activity_records (
      id, child_id, module, activity_name, topic, difficulty, score, time_spent_minutes, date, completed, attempts, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?)
  `).run(id, childId, module, activityName, topic || null, difficulty || 'easy', Number(score || 100), Number(timeSpentMinutes), today, nowIso);

  // Update streak if new day
  let streakDays = Number(profile.streak_days || 1);
  if (profile.last_active_date && profile.last_active_date !== today) {
    const prevDate = new Date(profile.last_active_date);
    const currDate = new Date(today);
    const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
    streakDays = diffDays === 1 ? streakDays + 1 : 1;
  }

  const newStars = Number(profile.stars) + Number(starsEarned);
  const newCoins = Number(profile.coins) + Number(coinsEarned);
  const newXp = Number(profile.xp || profile.stars) + Number(starsEarned) + Math.round(Number(score || 0) / 10);
  const newLevel = Math.floor(newXp / 100) + 1;

  // Evaluate automatic badge unlocks
  const allActs = db.prepare('SELECT * FROM activity_records WHERE child_id = ?').all(childId) as any[];
  const unlockedBadges: string[] = JSON.parse(profile.unlocked_badges_json || '[]');
  const tryUnlock = (badgeId: string, cond: boolean) => {
    if (cond && !unlockedBadges.includes(badgeId)) unlockedBadges.push(badgeId);
  };

  tryUnlock('first_steps', allActs.length >= 1);
  tryUnlock('math_explorer', allActs.filter(a => a.module === 'math').length >= 3);
  tryUnlock('coding_beginner', allActs.filter(a => a.module === 'coding').length >= 2);
  tryUnlock('logic_master', allActs.filter(a => a.module === 'logic').length >= 3);
  tryUnlock('abacus_expert', allActs.filter(a => a.module === 'abacus').length >= 2);
  tryUnlock('story_champion', allActs.filter(a => a.module === 'stories' || a.module === 'songs').length >= 2);
  tryUnlock('perfect_score', Number(score) >= 100);
  tryUnlock('star_collector', newStars >= 300);

  db.prepare(`
    UPDATE child_profiles SET
      stars = ?, coins = ?, xp = ?, level = ?, streak_days = ?, last_active_date = ?, unlocked_badges_json = ?
    WHERE id = ?
  `).run(newStars, newCoins, newXp, newLevel, streakDays, today, JSON.stringify(unlockedBadges), childId);

  // Advance matching daily mission
  ensureDailyMissionsForChild(childId, today);
  const targetModule = module === 'songs' ? 'stories' : module;
  const openMissions = db
    .prepare('SELECT * FROM daily_missions WHERE child_id = ? AND mission_date = ? AND module = ? AND completed = 0')
    .all(childId, today, targetModule) as any[];

  for (const m of openMissions) {
    const nextCount = Math.min(m.target_count, m.current_count + 1);
    const done = nextCount >= m.target_count ? 1 : 0;
    db.prepare('UPDATE daily_missions SET current_count = ?, completed = ? WHERE id = ?').run(nextCount, done, m.id);
  }

  const updatedProfile = db.prepare('SELECT * FROM child_profiles WHERE id = ?').get(childId);
  const createdActivity = db.prepare('SELECT * FROM activity_records WHERE id = ?').get(id);
  const missions = db.prepare('SELECT * FROM daily_missions WHERE child_id = ? AND mission_date = ?').all(childId, today);

  res.status(201).json({
    activity: mapActivityRow(createdActivity),
    profile: mapProfileRow(updatedProfile),
    missions: missions.map(mapMissionRow),
  });
});

app.get('/api/missions/:childId', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const rows = ensureDailyMissionsForChild(req.params.childId, today);
  res.json(rows.map(mapMissionRow));
});

app.post('/api/missions/:missionId/claim', (req, res) => {
  const mission = db.prepare('SELECT * FROM daily_missions WHERE id = ?').get(req.params.missionId) as any;
  if (!mission) return res.status(404).json({ error: 'Mission not found' });
  if (!mission.completed) return res.status(400).json({ error: 'Mission is not completed yet' });
  if (mission.claimed) return res.status(409).json({ error: 'Mission reward already claimed' });

  db.prepare('UPDATE daily_missions SET claimed = 1 WHERE id = ?').run(mission.id);

  const profile = db.prepare('SELECT * FROM child_profiles WHERE id = ?').get(mission.child_id) as any;
  if (profile) {
    const newStars = Number(profile.stars) + Number(mission.reward_stars);
    const newCoins = Number(profile.coins) + Number(mission.reward_coins);
    const newXp = Number(profile.xp || profile.stars) + Number(mission.reward_stars);
    const newLevel = Math.floor(newXp / 100) + 1;
    db.prepare('UPDATE child_profiles SET stars = ?, coins = ?, xp = ?, level = ? WHERE id = ?').run(
      newStars,
      newCoins,
      newXp,
      newLevel,
      profile.id
    );
  }

  const updatedProfile = db.prepare('SELECT * FROM child_profiles WHERE id = ?').get(mission.child_id);
  const updatedMission = db.prepare('SELECT * FROM daily_missions WHERE id = ?').get(mission.id);

  res.json({
    mission: mapMissionRow(updatedMission),
    profile: updatedProfile ? mapProfileRow(updatedProfile) : null,
  });
});

// --- Parent-Approved Photo-to-Avatar Controls ---
app.get('/api/photos', (req, res) => {
  const childId = req.query.childId as string | undefined;
  const rows = childId
    ? db.prepare('SELECT * FROM photo_avatar_requests WHERE child_id = ? ORDER BY created_at DESC').all(childId)
    : db.prepare('SELECT * FROM photo_avatar_requests ORDER BY created_at DESC').all();

  res.json(
    rows.map((r: any) => ({
      id: r.id,
      childId: r.child_id,
      childName: r.child_name,
      imageDataUrl: r.image_data_url,
      status: r.status,
      parentNote: r.parent_note,
      createdAt: r.created_at,
      reviewedAt: r.reviewed_at,
    }))
  );
});

app.post('/api/photos', (req, res) => {
  const { childId, childName, imageDataUrl } = req.body || {};
  if (!childId || !imageDataUrl || typeof imageDataUrl !== 'string') {
    return res.status(400).json({ error: 'childId and imageDataUrl are required' });
  }
  const id = `photo_${Date.now()}`;
  const createdAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO photo_avatar_requests (id, child_id, child_name, image_data_url, status, created_at)
    VALUES (?, ?, ?, ?, 'pending', ?)
  `).run(id, childId, childName || 'Explorer', imageDataUrl, createdAt);

  res.status(201).json({
    id,
    childId,
    childName: childName || 'Explorer',
    imageDataUrl,
    status: 'pending',
    createdAt,
  });
});

app.post('/api/photos/:id/review', (req, res) => {
  const { status, parentNote } = req.body || {};
  if (status !== 'approved' && status !== 'rejected') {
    return res.status(400).json({ error: 'Status must be approved or rejected' });
  }
  const row = db.prepare('SELECT * FROM photo_avatar_requests WHERE id = ?').get(req.params.id) as any;
  if (!row) return res.status(404).json({ error: 'Photo request not found' });

  const reviewedAt = new Date().toISOString();
  db.prepare('UPDATE photo_avatar_requests SET status = ?, parent_note = ?, reviewed_at = ? WHERE id = ?').run(
    status,
    parentNote || null,
    reviewedAt,
    req.params.id
  );

  if (status === 'approved') {
    const profile = db.prepare('SELECT avatar_config_json FROM child_profiles WHERE id = ?').get(row.child_id) as any;
    if (profile) {
      const cfg = { ...DEFAULT_AVATAR_CONFIG, ...JSON.parse(profile.avatar_config_json || '{}'), photoAvatarApproved: true };
      db.prepare('UPDATE child_profiles SET avatar_config_json = ? WHERE id = ?').run(JSON.stringify(cfg), row.child_id);
    }
  }

  res.json({ ok: true, id: req.params.id, status, reviewedAt });
});

app.delete('/api/photos/:id', (req, res) => {
  const row = db.prepare('SELECT child_id FROM photo_avatar_requests WHERE id = ?').get(req.params.id) as any;
  db.prepare('DELETE FROM photo_avatar_requests WHERE id = ?').run(req.params.id);
  if (row) {
    const profile = db.prepare('SELECT avatar_config_json FROM child_profiles WHERE id = ?').get(row.child_id) as any;
    if (profile) {
      const cfg = { ...DEFAULT_AVATAR_CONFIG, ...JSON.parse(profile.avatar_config_json || '{}'), photoAvatarApproved: false };
      db.prepare('UPDATE child_profiles SET avatar_config_json = ? WHERE id = ?').run(JSON.stringify(cfg), row.child_id);
    }
  }
  res.json({ ok: true });
});

// --- Personalized Learning Recommendations & Insights ---
app.get('/api/recommendations/:childId', async (req, res) => {
  const profile = db.prepare('SELECT * FROM child_profiles WHERE id = ?').get(req.params.childId) as any;
  if (!profile) return res.status(404).json({ error: 'Profile not found' });

  const activities = db
    .prepare('SELECT * FROM activity_records WHERE child_id = ? ORDER BY created_at DESC LIMIT 100')
    .all(req.params.childId) as any[];

  const result = await generatePersonalizedInsights(profile, activities);
  res.json(result);
});

app.listen(PORT, () => {
  console.log(`ANIMO SKOOL API running on http://localhost:${PORT}`);
});
