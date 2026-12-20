import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ChildAvatarPreview } from '../components/ChildAvatarPreview';
import { apiService } from '../services/apiService';
import { computeLocalRecommendations } from '../services/learningEngine';
import {
  ActivityRecord,
  AgeGroup,
  LearningRecommendation,
  ModuleType,
  PhotoAvatarRequest,
} from '../types';
import {
  ShieldCheck,
  ArrowLeft,
  Clock,
  BarChart3,
  Sparkles,
  Lightbulb,
  Lock,
  Users,
  Sliders,
  Camera,
  Check,
  X,
  Trash2,
  KeyRound,
  TrendingUp,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const ALL_MODULES: { id: ModuleType; label: string; emoji: string }[] = [
  { id: 'math', label: 'Maths Island', emoji: '🔢' },
  { id: 'coding', label: 'Coding Forest', emoji: '💻' },
  { id: 'logic', label: 'Puzzle Cave', emoji: '🧩' },
  { id: 'abacus', label: 'Abacus Garden', emoji: '🧮' },
  { id: 'stories', label: 'Stories Kingdom', emoji: '📖' },
  { id: 'songs', label: 'Music Valley', emoji: '🎵' },
];

export const ParentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const {
    profiles,
    childProfile,
    updateProfile,
    deleteProfile,
    parentSettings,
    updateParentSettings,
    isParentVerified,
    verifyParentPin,
    lockParentMode,
  } = useApp();

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [selectedChildId, setSelectedChildId] = useState(childProfile.id);
  const [childActivities, setChildActivities] = useState<ActivityRecord[]>([]);
  const [recommendations, setRecommendations] = useState<LearningRecommendation[]>([]);
  const [insights, setInsights] = useState<{
    strengths: string[];
    focusAreas: string[];
    summary: string;
    aiEnhanced: boolean;
  } | null>(null);
  const [photoRequests, setPhotoRequests] = useState<PhotoAvatarRequest[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'report' | 'insights' | 'controls'>('overview');

  const [newPin, setNewPin] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState('');

  const inspectedChild = useMemo(
    () => profiles.find(p => p.id === selectedChildId) || childProfile,
    [profiles, selectedChildId, childProfile]
  );

  useEffect(() => {
    if (!isParentVerified) return;
    apiService.getActivities(inspectedChild.id).then(setChildActivities).catch(() => {});
    apiService.getPhotoRequests().then(setPhotoRequests).catch(() => {});
    apiService
      .getRecommendations(inspectedChild.id)
      .then(res => {
        setRecommendations(res.recommendations);
        setInsights(res.insights);
      })
      .catch(() => {
        const local = computeLocalRecommendations(inspectedChild, childActivities);
        setRecommendations(local.recommendations);
        setInsights(local.insights);
      });
  }, [isParentVerified, inspectedChild.id, inspectedChild.level, inspectedChild.name, inspectedChild.stars]);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    const ok = await verifyParentPin(pinInput);
    if (!ok) {
      setPinError('Incorrect PIN. Please try again.');
    }
    setPinInput('');
  };

  // Real computed subject metrics from actual recorded activities
  const subjectStats = useMemo(() => {
    return ALL_MODULES.map(m => {
      const rows = childActivities.filter(a => a.module === m.id);
      const totalMinutes = rows.reduce((s, r) => s + r.timeSpentMinutes, 0);
      const averageScore =
        rows.length > 0 ? Math.round(rows.reduce((s, r) => s + r.score, 0) / rows.length) : 0;
      return {
        module: m.id,
        label: `${m.emoji} ${m.label}`,
        totalMinutes,
        activitiesCompleted: rows.length,
        averageScore,
      };
    });
  }, [childActivities]);

  const totalTimeMin = childActivities.reduce((acc, c) => acc + c.timeSpentMinutes, 0);
  const avgScoreAll =
    childActivities.length > 0
      ? Math.round(childActivities.reduce((acc, c) => acc + c.score, 0) / childActivities.length)
      : 0;

  const chartColors = ['#3b82f6', '#10b981', '#a855f7', '#14b8a6', '#ec4899', '#f59e0b'];

  const handleToggleAllowedModule = (mod: ModuleType) => {
    const current = parentSettings.allowedModules || [];
    const next = current.includes(mod) ? current.filter(m => m !== mod) : [...current, mod];
    if (next.length === 0) return; // keep at least one active
    void updateParentSettings({ allowedModules: next });
  };

  const handlePhotoAction = async (id: string, status: 'approved' | 'rejected') => {
    await apiService.reviewPhotoRequest(id, status);
    setPhotoRequests(prev => prev.map(p => (p.id === id ? { ...p, status } : p)));
  };

  const handleDeletePhoto = async (id: string) => {
    await apiService.deletePhotoRequest(id);
    setPhotoRequests(prev => prev.filter(p => p.id !== id));
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4,6}$/.test(newPin)) {
      setPinSavedMsg('PIN must be 4 to 6 digits.');
      return;
    }
    await apiService.updateParentPin('', newPin);
    await updateParentSettings({ pinConfigured: true });
    setNewPin('');
    setPinSavedMsg('Parent PIN updated securely!');
    setTimeout(() => setPinSavedMsg(''), 3000);
  };

  // PIN Gate Screen
  if (!isParentVerified) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-poppins">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-100 rounded-2xl text-indigo-700">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900">Parent Verification</h1>
              <p className="text-xs text-slate-500">Enter your Parent PIN to access reports & child-safe controls.</p>
            </div>
          </div>

          {!parentSettings.pinConfigured && (
            <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 text-xs text-sky-900 font-medium">
              Starter PIN is <strong>1234</strong>. You can change it inside Parent Controls after signing in.
            </div>
          )}

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pinInput}
              onChange={e => setPinInput(e.target.value)}
              placeholder="Enter 4-6 digit PIN"
              className="w-full border-2 border-slate-200 focus:border-indigo-500 rounded-2xl px-4 py-3 text-center text-2xl tracking-[0.4em] font-black outline-none"
              autoFocus
              required
            />
            {pinError && <p className="text-xs font-bold text-rose-600 text-center">{pinError}</p>}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  lockParentMode();
                  navigate('/');
                }}
                className="flex-1 py-3 rounded-2xl border border-slate-300 font-bold text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Back to Child Mode
              </button>
              <button
                type="submit"
                className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm cursor-pointer"
              >
                Unlock Portal
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-8 font-poppins">
      {/* Header */}
      <header className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-sm mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-100 rounded-2xl text-indigo-700">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">Parent Dashboard</h1>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                Verified
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {profiles.length} child {profiles.length === 1 ? 'profile' : 'profiles'} · Live progress & safety controls
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Users className="w-4 h-4" /> Manage Profiles
          </button>
          <button
            type="button"
            onClick={() => {
              lockParentMode();
              navigate('/');
            }}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-2xl text-xs flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Exit to Child Mode
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto space-y-6">
        {/* Multi-child Profile Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {profiles.map(p => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedChildId(p.id)}
              className={`flex items-center gap-2.5 px-4 py-2 rounded-2xl border-2 cursor-pointer transition ${
                inspectedChild.id === p.id
                  ? 'bg-indigo-600 text-white border-indigo-700 shadow'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
              }`}
            >
              <ChildAvatarPreview config={p.avatarConfig} size="xs" />
              <div className="text-left">
                <div className="text-xs font-black">{p.name}</div>
                <div className="text-[10px] opacity-80">Age {p.age} · Lv.{p.level}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Summary Banner */}
        <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-sky-600 rounded-3xl p-6 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <ChildAvatarPreview config={inspectedChild.avatarConfig} size="md" />
            <div>
              <h2 className="text-2xl font-extrabold">{inspectedChild.name}'s Learning Report</h2>
              <p className="text-xs text-indigo-100 mt-1">
                Age {inspectedChild.age} ({inspectedChild.ageGroup}) • Level {inspectedChild.level} • {inspectedChild.streakDays}-day streak
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-white/15 px-4 py-3 rounded-2xl">
              <div className="text-xl font-black">{(totalTimeMin / 60).toFixed(1)}h</div>
              <div className="text-[11px] text-indigo-100">Learning Hours</div>
            </div>
            <div className="bg-white/15 px-4 py-3 rounded-2xl">
              <div className="text-xl font-black">{childActivities.length}</div>
              <div className="text-[11px] text-indigo-100">Completed</div>
            </div>
            <div className="bg-white/15 px-4 py-3 rounded-2xl">
              <div className="text-xl font-black">{avgScoreAll}%</div>
              <div className="text-[11px] text-indigo-100">Avg Score</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap border-b border-slate-200 gap-2">
          {[
            { id: 'overview', label: 'Overview & Activity', icon: BarChart3 },
            { id: 'report', label: 'Subject Reports', icon: TrendingUp },
            { id: 'insights', label: 'Learning Insights', icon: Lightbulb },
            { id: 'controls', label: 'Parent Controls & Photos', icon: Sliders },
          ].map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as any)}
                className={`px-4 py-3 font-bold text-xs sm:text-sm border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === t.id
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="font-extrabold text-slate-900 text-base mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-600" /> Real Time Spent Per Subject (Minutes)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectStats}>
                    <XAxis dataKey="module" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip />
                    <Bar dataKey="totalMinutes" name="Minutes" radius={[8, 8, 0, 0]}>
                      {subjectStats.map((_, i) => (
                        <Cell key={i} fill={chartColors[i % chartColors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="font-extrabold text-slate-900 text-base mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" /> Learning History
              </h3>
              {childActivities.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">No recorded activities yet for {inspectedChild.name}.</p>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto">
                  {childActivities.map(rec => (
                    <div
                      key={rec.id}
                      className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-800 capitalize">{rec.module}</span> – {rec.activityName}
                        <div className="text-[11px] text-slate-500">
                          {rec.date} • {rec.timeSpentMinutes} mins
                        </div>
                      </div>
                      <span className="font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                        {rec.score}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: INDIVIDUAL SUBJECT REPORTS */}
        {activeTab === 'report' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-900 text-lg">Subject-Wise Performance</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {subjectStats.map(sec => (
                <div key={sec.module} className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-800 text-sm">{sec.label}</span>
                    <span className="font-bold text-indigo-700 text-sm">{sec.averageScore}% avg</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden mb-2">
                    <div
                      className="bg-indigo-600 h-full rounded-full"
                      style={{ width: `${sec.averageScore}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>{sec.totalMinutes} mins logged</span>
                    <span>{sec.activitiesCompleted} activities completed</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: PERSONALIZED LEARNING INSIGHTS */}
        {activeTab === 'insights' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                Progress Summary {insights?.aiEnhanced ? '(AI-Assisted)' : '(Adaptive Engine)'}
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                {insights?.summary}
              </p>

              <div>
                <h4 className="text-xs font-black uppercase text-emerald-700 mb-2">Observed Strengths</h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {insights?.strengths.map((s, i) => (
                    <li key={i} className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">✓ {s}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase text-amber-700 mb-2">Areas for Practice</h4>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {insights?.focusAreas.map((f, i) => (
                    <li key={i} className="bg-amber-50 p-2.5 rounded-xl border border-amber-200">• {f}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" /> Recommended Next Activities
              </h3>
              <div className="space-y-3">
                {recommendations.map(rec => (
                  <div key={rec.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-800">{rec.title}</span>
                      <span className="text-[11px] font-bold uppercase bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">
                        {rec.recommendedDifficulty}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{rec.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PARENT CONTROLS, PROFILE SETTINGS & PHOTO APPROVAL */}
        {activeTab === 'controls' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
              <h3 className="font-extrabold text-slate-900 text-lg">Screen Time & Content Controls</h3>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>Daily Screen-Time Limit</span>
                  <span>
                    {parentSettings.screenTimeLimitMinutes === 0
                      ? 'Unlimited'
                      : `${parentSettings.screenTimeLimitMinutes} mins/day`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={180}
                  step={15}
                  value={parentSettings.screenTimeLimitMinutes}
                  onChange={e => updateParentSettings({ screenTimeLimitMinutes: Number(e.target.value) })}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>Daily Activity Goal</span>
                  <span>{parentSettings.dailyGoalActivities} activities/day</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={15}
                  value={parentSettings.dailyGoalActivities}
                  onChange={e => updateParentSettings({ dailyGoalActivities: Number(e.target.value) })}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div className="space-y-2.5 text-xs font-semibold">
                <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
                  <span>Strict Age-Group Content Filtering</span>
                  <input
                    type="checkbox"
                    checked={parentSettings.strictAgeFiltering}
                    onChange={e => updateParentSettings({ strictAgeFiltering: e.target.checked })}
                  />
                </label>

                <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
                  <span>Allow Photo-to-Avatar Requests</span>
                  <input
                    type="checkbox"
                    checked={parentSettings.photoProcessingAllowed}
                    onChange={e => updateParentSettings({ photoProcessingAllowed: e.target.checked })}
                  />
                </label>

                <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
                  <span>Reduced Motion Mode</span>
                  <input
                    type="checkbox"
                    checked={parentSettings.reducedMotion}
                    onChange={e => updateParentSettings({ reducedMotion: e.target.checked })}
                  />
                </label>
              </div>

              <div>
                <p className="text-xs font-bold mb-2">Allowed Learning Islands</p>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_MODULES.map(m => {
                    const enabled = parentSettings.allowedModules?.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleToggleAllowedModule(m.id)}
                        className={`p-2 rounded-xl text-xs font-bold border text-left cursor-pointer ${
                          enabled ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {m.emoji} {m.label} {enabled ? '✓' : '(Locked)'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Edit Child Age Group & Delete Extra Profile */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Age Group for {inspectedChild.name}</span>
                  <select
                    value={inspectedChild.ageGroup}
                    onChange={e => updateProfile({ ...inspectedChild, ageGroup: e.target.value as AgeGroup })}
                    className="border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold"
                  >
                    <option value="3-5">3–5 Years</option>
                    <option value="6-8">6–8 Years</option>
                    <option value="9-12">9–12 Years</option>
                  </select>
                </div>

                {profiles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteProfile(inspectedChild.id)}
                    className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove {inspectedChild.name}'s Profile
                  </button>
                )}
              </div>
            </div>

            {/* Right Column: PIN Update + Photo Approval Queue */}
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-indigo-600" /> Update Parent PIN
                </h3>
                <form onSubmit={handleChangePin} className="flex gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={newPin}
                    onChange={e => setNewPin(e.target.value)}
                    placeholder="New 4-6 digit PIN"
                    className="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold"
                  />
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Save PIN
                  </button>
                </form>
                {pinSavedMsg && <p className="text-xs font-bold text-emerald-700">{pinSavedMsg}</p>}
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <Camera className="w-5 h-5 text-sky-600" /> Photo-to-Avatar Parent Approval
                </h3>
                {photoRequests.length === 0 ? (
                  <p className="text-xs text-slate-500">No pending or saved child photos.</p>
                ) : (
                  <div className="space-y-3">
                    {photoRequests.map(req => (
                      <div key={req.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                        <img
                          src={req.imageDataUrl}
                          alt={`${req.childName} private request`}
                          className="w-14 h-14 rounded-xl object-cover border border-slate-300"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-800">{req.childName}</p>
                          <p className="text-[11px] text-slate-500 capitalize">Status: {req.status}</p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handlePhotoAction(req.id, 'approved')}
                            className="p-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-700 cursor-pointer"
                            title="Approve photo"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePhotoAction(req.id, 'rejected')}
                            className="p-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-700 cursor-pointer"
                            title="Reject photo"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePhoto(req.id)}
                            className="p-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 cursor-pointer"
                            title="Delete permanently"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
