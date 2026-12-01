import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Trash2, Sparkles, ArrowRight } from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { soundEngine } from '../utils/soundEngine';
import MagneticButton from '../components/ui/MagneticButton';
import TiltCard from '../components/ui/TiltCard';

const TABS = [
  { key: 'all', label: 'All Saved' },
  { key: 'question', label: 'Favourite Questions' },
  { key: 'starter', label: 'Conversation Starters' },
  { key: 'profile', label: 'Interesting Profiles' },
  { key: 'discovery', label: 'Discovery Results' },
];

export default function SavedPage() {
  const navigate = useNavigate();
  const { user, pushToast } = useAuth();
  const [tab, setTab] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSaved = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await api.get(`/saved?type=${tab}`);
      setItems(data.items || []);
    } catch (err) {
      pushToast({ type: 'info', title: 'Error', subtitle: err.message });
    } finally {
      setLoading(false);
    }
  }, [user, tab, pushToast]);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    loadSaved();
  }, [user, loadSaved]);

  const handleRemove = async (id) => {
    soundEngine.playClick();
    try {
      await api.delete(`/saved/${id}`);
      setItems((prev) => prev.filter((item) => item._id !== id));
      pushToast({ type: 'info', title: 'Removed', subtitle: 'Item removed from Saved Vault.' });
    } catch (err) {
      pushToast({ type: 'info', title: 'Error', subtitle: err.message });
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4 relative z-10">
        <div className="vybora-surface rounded-3xl p-10 space-y-4">
          <Bookmark className="w-10 h-10 text-[#F4A6C1] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-white">Your Saved Vault</h1>
          <p className="text-sm text-[#A6A0A5]">
            Sign in to save favourite questions, conversation starters, profiles, and discovery
            results across sessions.
          </p>
          <MagneticButton variant="primary" onClick={() => navigate('/auth')}>
            <span>Sign In or Use Demo Account</span>
            <ArrowRight className="w-4 h-4" />
          </MagneticButton>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 relative z-10 space-y-8">
      <div>
        <p className="text-xs font-mono-tech uppercase tracking-[0.22em] text-[#A66B7D]">
          Personal Collection
        </p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mt-1">
          Saved Vault
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setTab(t.key);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
              tab === t.key
                ? 'bg-[#F4A6C1] text-[#171111] font-semibold'
                : 'bg-[#29212A]/80 text-[#A6A0A5] border border-white/10 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="vybora-surface rounded-2xl p-6 h-44 animate-pulse opacity-60" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="vybora-surface rounded-3xl p-12 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-[#F4A6C1] mx-auto" />
          <h3 className="font-display text-xl font-bold text-white">Nothing saved here yet</h3>
          <p className="text-sm text-[#A6A0A5]">
            Explore Discover, Conversation Studio, or Roulette to bookmark sparks here.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <MagneticButton variant="primary" onClick={() => navigate('/studio')}>
              Open Studio
            </MagneticButton>
            <MagneticButton variant="secondary" onClick={() => navigate('/discover')}>
              Discover People
            </MagneticButton>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => {
            const title =
              item.refQuestion?.text ||
              item.refProfile?.displayName ||
              item.refCategory?.name ||
              item.snapshot?.title ||
              'Saved Item';
            const subtitle =
              item.refQuestion?.category?.name ||
              item.refProfile?.tagline ||
              item.snapshot?.subtitle ||
              item.itemType;

            return (
              <TiltCard key={item._id} className="p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-lg bg-[#722F43]/60 text-[10px] font-mono-tech uppercase text-[#F4A6C1]">
                      {item.itemType}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemove(item._id)}
                      title="Remove"
                      className="p-1.5 rounded-lg text-[#A6A0A5] hover:text-[#F4A6C1] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="font-display font-bold text-base text-white leading-snug">
                    {title}
                  </h3>
                  <p className="text-xs text-[#A6A0A5]">{subtitle}</p>
                </div>

                {item.refProfile && (
                  <MagneticButton
                    variant="secondary"
                    className="w-full py-2 text-xs"
                    onClick={() => navigate(`/vibe?profileId=${item.refProfile._id}`)}
                  >
                    Analyze Vibe Score
                  </MagneticButton>
                )}
              </TiltCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
