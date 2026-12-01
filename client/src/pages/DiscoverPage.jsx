import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Shuffle,
  Bookmark,
  Activity,
  Sparkles,
  MapPin,
  MessageSquare,
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import TiltCard from '../components/ui/TiltCard';
import MagneticButton from '../components/ui/MagneticButton';

const GROUPS = ['', 'Entertainment', 'Lifestyle', 'Books & Learning', 'Social Interests'];
const STYLES = [
  '',
  'Deep Thinker',
  'Playful Debater',
  'Storyteller',
  'Curious Explorer',
  'Chill Listener',
];

const AVATAR_STYLES = {
  obsidian: 'from-[#1f1f23] to-[#111111] border-[#E5E5E5]/25',
  burgundy: 'from-[#722F43] to-[#29212A] border-[#A66B7D]/40',
  silver: 'from-[#52525b] to-[#27272a] border-[#E5E5E5]/40',
  rose: 'from-[#A66B7D] to-[#722F43] border-[#F4A6C1]/45',
};

export default function DiscoverPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, handleReward, pushToast } = useAuth();

  const [profiles, setProfiles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [query, setQuery] = useState('');
  const [group, setGroup] = useState(searchParams.get('group') || '');
  const [categorySlug, setCategorySlug] = useState('');
  const [style, setStyle] = useState('');
  const [randomMode, setRandomMode] = useState(false);

  const fetchProfiles = useCallback(
    async (isRandom = false) => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set('q', query.trim());
        if (group) params.set('group', group);
        if (categorySlug) params.set('categorySlug', categorySlug);
        if (style) params.set('style', style);
        if (isRandom) params.set('random', 'true');

        const data = await api.get(`/profiles/discover?${params.toString()}`);
        setProfiles(data.profiles || []);
      } catch (err) {
        setError(err.message || 'Failed to load profiles');
      } finally {
        setLoading(false);
      }
    },
    [query, group, categorySlug, style]
  );

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchProfiles(randomMode);
  }, [fetchProfiles, randomMode]);

  const handleSaveProfile = async (p) => {
    if (!user) {
      pushToast({ type: 'info', title: 'Sign in required', subtitle: 'Sign in to save profiles to your vault.' });
      navigate('/auth');
      return;
    }
    try {
      const res = await api.post('/saved', {
        itemType: 'profile',
        refProfile: p._id,
        snapshot: { title: p.displayName, subtitle: p.tagline },
      });
      if (res.alreadySaved) {
        pushToast({ type: 'info', title: 'Already Saved', subtitle: `${p.displayName} is in your Saved Vault.` });
      } else {
        pushToast({ type: 'info', title: 'Profile Saved', subtitle: `Added ${p.displayName} to your Saved Vault.` });
        handleReward(res.reward);
      }
    } catch (err) {
      pushToast({ type: 'info', title: 'Error', subtitle: err.message });
    }
  };

  const handleSaveDiscovery = async (p) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    try {
      const res = await api.post('/saved', {
        itemType: 'discovery',
        refProfile: p._id,
        snapshot: {
          title: `Discovery: ${p.displayName}`,
          subtitle: p.vibePreview
            ? `Vibe ${p.vibePreview.overallScore}/100 (${p.vibePreview.grade})`
            : p.tagline,
          meta: p.vibePreview || {},
        },
      });
      pushToast({
        type: 'info',
        title: 'Discovery Saved',
        subtitle: `Saved ${p.displayName} discovery snapshot.`,
      });
      handleReward(res.reward);
    } catch (err) {
      pushToast({ type: 'info', title: 'Error', subtitle: err.message });
    }
  };

  const filteredCategories = group
    ? categories.filter((c) => c.group === group)
    : categories;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 relative z-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono-tech uppercase tracking-[0.22em] text-[#A66B7D]">
            Social Discovery
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mt-1">
            Discover People & Shared Worlds
          </h1>
          <p className="text-sm text-[#A6A0A5] mt-1">
            {user
              ? 'Sorted by your estimated Vibe Score compatibility. Click any card to analyze or start a session.'
              : 'Sign in or use Demo Login to unlock personalized Vibe Scores on every profile.'}
          </p>
        </div>

        <MagneticButton
          variant="primary"
          onClick={() => {
            setRandomMode(true);
            fetchProfiles(true);
          }}
        >
          <Shuffle className="w-4 h-4" />
          <span>Random Discovery</span>
        </MagneticButton>
      </div>

      {/* Search & Filters */}
      <div className="vybora-surface rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-[#A6A0A5] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setRandomMode(false);
                setQuery(e.target.value);
              }}
              placeholder="Search by name, interest, or keyword (e.g. Cinema, Coffee, Sci-Fi)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111111]/85 border border-white/15 text-sm text-white focus:outline-none focus:border-[#F4A6C1]"
            />
          </div>

          <select
            value={categorySlug}
            onChange={(e) => {
              setRandomMode(false);
              setCategorySlug(e.target.value);
            }}
            className="px-3.5 py-2.5 rounded-xl bg-[#111111]/85 border border-white/15 text-sm text-[#E5E5E5] focus:outline-none focus:border-[#F4A6C1]"
          >
            <option value="">All 25 Categories</option>
            {filteredCategories.map((c) => (
              <option key={c._id} value={c.slug}>
                {c.name} ({c.group})
              </option>
            ))}
          </select>

          <select
            value={style}
            onChange={(e) => {
              setRandomMode(false);
              setStyle(e.target.value);
            }}
            className="px-3.5 py-2.5 rounded-xl bg-[#111111]/85 border border-white/15 text-sm text-[#E5E5E5] focus:outline-none focus:border-[#F4A6C1]"
          >
            {STYLES.map((s) => (
              <option key={s || 'all'} value={s}>
                {s || 'All Conversation Styles'}
              </option>
            ))}
          </select>
        </div>

        {/* Group Pills */}
        <div className="flex flex-wrap gap-2">
          {GROUPS.map((g) => {
            const active = group === g;
            return (
              <button
                key={g || 'all'}
                type="button"
                onClick={() => {
                  setRandomMode(false);
                  setGroup(g);
                  setCategorySlug('');
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F4A6C1] text-[#171111] font-semibold'
                    : 'bg-[#111111]/70 text-[#A6A0A5] border border-white/10 hover:text-white'
                }`}
              >
                {g || 'All Pillars'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {error && (
        <div className="p-4 rounded-xl bg-[#722F43]/40 border border-[#F4A6C1]/40 text-sm text-white">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="vybora-surface rounded-2xl p-6 h-72 animate-pulse opacity-60" />
          ))}
        </div>
      ) : profiles.length === 0 ? (
        <div className="vybora-surface rounded-2xl p-12 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-[#F4A6C1] mx-auto" />
          <h3 className="font-display text-xl font-bold text-white">No matching profiles found</h3>
          <p className="text-sm text-[#A6A0A5]">
            Try clearing your search or switching category filters.
          </p>
          <MagneticButton
            variant="secondary"
            onClick={() => {
              setQuery('');
              setGroup('');
              setCategorySlug('');
              setStyle('');
            }}
          >
            Reset Filters
          </MagneticButton>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {profiles.map((p, idx) => {
            const avatarClass = AVATAR_STYLES[p.avatarPalette] || AVATAR_STYLES.burgundy;
            const vibe = p.vibePreview;
            return (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
              >
                <TiltCard className="p-6 h-full flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${avatarClass} border flex items-center justify-center font-display font-bold text-lg text-white`}
                        >
                          {p.displayName[0]}
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-lg text-white leading-tight">
                            {p.displayName}
                          </h3>
                          <p className="text-xs font-mono-tech text-[#A6A0A5]">@{p.handle}</p>
                        </div>
                      </div>

                      {vibe && (
                        <div className="text-right px-2.5 py-1 rounded-xl bg-[#722F43]/50 border border-[#F4A6C1]/35">
                          <span className="font-mono-tech text-sm font-bold text-[#F4A6C1]">
                            {vibe.grade}
                          </span>
                          <p className="text-[10px] font-mono-tech text-[#E5E5E5]">
                            {vibe.overallScore}/100
                          </p>
                        </div>
                      )}
                    </div>

                    <p className="text-sm text-white font-medium">{p.tagline}</p>
                    <p className="text-xs text-[#A6A0A5] line-clamp-2 leading-relaxed">{p.bio}</p>

                    <div className="flex items-center gap-3 text-[11px] text-[#A6A0A5]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#A66B7D]" />
                        {p.location}
                      </span>
                      <span>•</span>
                      <span className="text-[#E5E5E5]">{p.conversationStyle}</span>
                    </div>

                    {/* Shared interest suggestion */}
                    {vibe?.sharedInterestNames?.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-[#111111]/75 border border-[#F4A6C1]/25 text-xs">
                        <span className="text-[#F4A6C1] font-semibold">Shared spark: </span>
                        <span className="text-[#E5E5E5]">
                          {vibe.sharedInterestNames.slice(0, 3).join(', ')}
                        </span>
                      </div>
                    )}

                    {/* Interests */}
                    <div className="flex flex-wrap gap-1.5">
                      {(p.interests || []).slice(0, 5).map((int) => (
                        <span
                          key={int._id}
                          className="px-2.5 py-1 rounded-lg bg-[#111111]/80 border border-white/10 text-[11px] text-[#E5E5E5]"
                        >
                          {int.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                    <MagneticButton
                      variant="primary"
                      className="flex-1 py-2 text-xs"
                      onClick={() => navigate(`/vibe?profileId=${p._id}`)}
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>Vibe & Chat</span>
                    </MagneticButton>

                    <button
                      type="button"
                      onClick={() => handleSaveProfile(p)}
                      title="Save Profile"
                      className="p-2.5 rounded-xl btn-vybora-secondary cursor-pointer"
                    >
                      <Bookmark className="w-4 h-4 text-[#F4A6C1]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSaveDiscovery(p)}
                      title="Save Discovery Snapshot"
                      className="p-2.5 rounded-xl btn-vybora-secondary cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 text-[#E5E5E5]" />
                    </button>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
