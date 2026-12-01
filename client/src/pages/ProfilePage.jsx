import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  Flame,
  LogOut,
  Save,
  Sparkles,
  Trophy,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useExperience } from '../context/ExperienceContext';
import MagneticButton from '../components/ui/MagneticButton';
import TiltCard from '../components/ui/TiltCard';

const STYLES = [
  'Deep Thinker',
  'Playful Debater',
  'Storyteller',
  'Curious Explorer',
  'Chill Listener',
];

const PALETTES = ['obsidian', 'burgundy', 'silver', 'rose'];

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, profile, setProfile, logout, handleReward, pushToast } = useAuth();
  const { soundEnabled, toggleSound, reducedMotion, toggleReducedMotion } = useExperience();

  const [categories, setCategories] = useState([]);
  const [gamification, setGamification] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    displayName: '',
    tagline: '',
    bio: '',
    location: '',
    conversationStyle: 'Curious Explorer',
    avatarPalette: 'burgundy',
    interestIds: [],
  });

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (profile) {
      setForm({
        displayName: profile.displayName || '',
        tagline: profile.tagline || '',
        bio: profile.bio || '',
        location: profile.location || '',
        conversationStyle: profile.conversationStyle || 'Curious Explorer',
        avatarPalette: profile.avatarPalette || 'burgundy',
        interestIds: (profile.interests || []).map((i) => i._id || i),
      });
    }

    Promise.all([api.get('/categories'), api.get('/gamification/me')])
      .then(([catRes, gamRes]) => {
        setCategories(catRes.categories || []);
        setGamification(gamRes);
      })
      .catch(() => {});
  }, [user, profile, navigate]);

  const toggleInterest = (id) => {
    setForm((prev) => ({
      ...prev,
      interestIds: prev.interestIds.includes(id)
        ? prev.interestIds.filter((x) => x !== id)
        : [...prev.interestIds, id],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/profiles/me', form);
      setProfile(res.profile);
      pushToast({ type: 'info', title: 'Profile Updated', subtitle: 'Your interests & profile are live.' });
      handleReward(res.reward);
      const gamRes = await api.get('/gamification/me');
      setGamification(gamRes);
    } catch (err) {
      pushToast({ type: 'info', title: 'Update Failed', subtitle: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const levelInfo = gamification?.levelInfo || { level: 1, currentLevelXp: 0, nextLevelXp: 100 };
  const progressPct = Math.min(
    100,
    Math.round((levelInfo.currentLevelXp / Math.max(1, levelInfo.nextLevelXp)) * 100)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 relative z-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono-tech uppercase tracking-[0.22em] text-[#A66B7D]">
            Identity & Progression
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mt-1">
            Profile, Interests & Rewards
          </h1>
        </div>

        <MagneticButton
          variant="secondary"
          onClick={() => {
            logout();
            navigate('/');
          }}
        >
          <LogOut className="w-4 h-4 text-[#F4A6C1]" />
          <span>Sign Out</span>
        </MagneticButton>
      </div>

      {/* GAMIFICATION HUB */}
      {gamification && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <TiltCard className="lg:col-span-5 p-6 space-y-4" intensity={4}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#722F43] border border-[#F4A6C1]/40 flex items-center justify-center text-[#F4A6C1]">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-mono-tech text-[#A6A0A5]">PLAYER LEVEL</p>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Level {levelInfo.level}
                  </h2>
                </div>
              </div>

              <div className="text-right">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#111111]/80 border border-white/10 text-xs font-mono-tech text-[#F4A6C1]">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{gamification.progress?.streakDays || 1}d Streak</span>
                </div>
                <p className="text-xs font-mono-tech text-[#A6A0A5] mt-1">
                  {gamification.progress?.xp || 0} Total XP
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono-tech text-[#A6A0A5]">
                <span>Next Level Progress</span>
                <span>
                  {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#111111] overflow-hidden border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-[#722F43] to-[#F4A6C1] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {gamification.progress?.unlockableRewards?.length > 0 && (
              <div className="pt-3 border-t border-white/10 space-y-2">
                <p className="text-[11px] font-mono-tech uppercase text-[#F4A6C1]">
                  Unlocked Rewards
                </p>
                {gamification.progress.unlockableRewards.map((r) => (
                  <div
                    key={r.key}
                    className="p-2.5 rounded-xl bg-[#111111]/70 border border-[#F4A6C1]/25 text-xs"
                  >
                    <p className="font-semibold text-white">{r.title}</p>
                    <p className="text-[#A6A0A5]">{r.description}</p>
                  </div>
                ))}
              </div>
            )}
          </TiltCard>

          {/* Daily Challenges */}
          <div className="lg:col-span-4 vybora-surface rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">Daily Challenges</h3>
              <Sparkles className="w-4 h-4 text-[#F4A6C1]" />
            </div>
            <div className="space-y-3">
              {(gamification.progress?.dailyChallenges || []).map((ch) => (
                <div
                  key={ch.key}
                  className="p-3 rounded-xl bg-[#111111]/75 border border-white/10 flex items-start gap-3"
                >
                  {ch.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#F4A6C1] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#A6A0A5] shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-white">{ch.title}</p>
                    <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#A6A0A5] mt-1">
                      <span>
                        {ch.progress}/{ch.target}
                      </span>
                      <span className="text-[#F4A6C1]">+{ch.xpReward} XP</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div className="lg:col-span-3 vybora-surface rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">Badges</h3>
              <Award className="w-4 h-4 text-[#F4A6C1]" />
            </div>
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {(gamification.achievements || []).map((ach) => (
                <div
                  key={ach._id}
                  className={`p-2.5 rounded-xl border text-xs ${
                    ach.unlocked
                      ? 'bg-[#722F43]/40 border-[#F4A6C1]/40 text-white'
                      : 'bg-[#111111]/60 border-white/10 text-[#A6A0A5] opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>{ach.title}</span>
                    <span className="font-mono-tech text-[10px] text-[#F4A6C1]">
                      {ach.unlocked ? 'UNLOCKED' : `${ach.xpReward} XP`}
                    </span>
                  </div>
                  <p className="text-[11px] mt-0.5 opacity-85">{ach.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PROFILE & INTERESTS FORM */}
      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 vybora-surface rounded-3xl p-6 sm:p-7 space-y-4 h-fit">
          <h2 className="font-display text-xl font-bold text-white">Profile Details</h2>

          <div>
            <label className="block text-xs text-[#A6A0A5] mb-1">Display Name</label>
            <input
              type="text"
              required
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/85 border border-white/15 text-sm text-white focus:outline-none focus:border-[#F4A6C1]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A6A0A5] mb-1">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/85 border border-white/15 text-sm text-white focus:outline-none focus:border-[#F4A6C1]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A6A0A5] mb-1">Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/85 border border-white/15 text-sm text-white focus:outline-none focus:border-[#F4A6C1]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#A6A0A5] mb-1">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/85 border border-white/15 text-sm text-white focus:outline-none focus:border-[#F4A6C1]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A6A0A5] mb-1">Style</label>
              <select
                value={form.conversationStyle}
                onChange={(e) => setForm({ ...form, conversationStyle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/85 border border-white/15 text-sm text-white focus:outline-none focus:border-[#F4A6C1]"
              >
                {STYLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A6A0A5] mb-1.5">Avatar Theme</label>
            <div className="flex gap-2">
              {PALETTES.map((pal) => (
                <button
                  key={pal}
                  type="button"
                  onClick={() => setForm({ ...form, avatarPalette: pal })}
                  className={`px-3 py-1.5 rounded-xl text-xs capitalize cursor-pointer border ${
                    form.avatarPalette === pal
                      ? 'bg-[#F4A6C1] text-[#171111] border-[#F4A6C1] font-semibold'
                      : 'bg-[#111111]/75 text-[#E5E5E5] border-white/15'
                  }`}
                >
                  {pal}
                </button>
              ))}
            </div>
          </div>

          {/* Preferences */}
          <div className="pt-4 border-t border-white/10 space-y-2.5">
            <p className="text-xs font-mono-tech uppercase text-[#A6A0A5]">Experience Preferences</p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#E5E5E5]">Sound Effects</span>
              <button
                type="button"
                onClick={toggleSound}
                className={`px-3 py-1 rounded-lg cursor-pointer ${
                  soundEnabled ? 'bg-[#F4A6C1] text-[#171111] font-semibold' : 'bg-[#111111] text-[#A6A0A5]'
                }`}
              >
                {soundEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#E5E5E5]">Reduced Motion</span>
              <button
                type="button"
                onClick={toggleReducedMotion}
                className={`px-3 py-1 rounded-lg cursor-pointer ${
                  reducedMotion ? 'bg-[#F4A6C1] text-[#171111] font-semibold' : 'bg-[#111111] text-[#A6A0A5]'
                }`}
              >
                {reducedMotion ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          <MagneticButton type="submit" variant="primary" disabled={saving} className="w-full py-3">
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile & Interests'}</span>
          </MagneticButton>
        </div>

        {/* INTEREST PICKER */}
        <div className="lg:col-span-7 vybora-surface rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Your Interests</h2>
              <p className="text-xs text-[#A6A0A5]">
                Selected: {form.interestIds.length} interests (powers your Vibe Scores)
              </p>
            </div>
          </div>

          <div className="space-y-5 max-h-[560px] overflow-y-auto pr-2">
            {categories.map((cat) => (
              <div key={cat._id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono-tech uppercase tracking-wider text-[#F4A6C1]">
                    {cat.name} <span className="text-[#A6A0A5]">· {cat.group}</span>
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(cat.interests || []).map((int) => {
                    const selected = form.interestIds.includes(int._id);
                    return (
                      <button
                        key={int._id}
                        type="button"
                        onClick={() => toggleInterest(int._id)}
                        className={`px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#F4A6C1] text-[#171111] font-semibold'
                            : 'bg-[#111111]/80 text-[#E5E5E5] border border-white/10 hover:border-[#F4A6C1]/40'
                        }`}
                      >
                        {int.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
