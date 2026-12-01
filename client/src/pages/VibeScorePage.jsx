import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  Flame,
  Laugh,
  Sparkles,
  AlertCircle,
  MessageCircle,
  ShieldAlert,
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { soundEngine } from '../utils/soundEngine';
import MagneticButton from '../components/ui/MagneticButton';
import TiltCard from '../components/ui/TiltCard';

const FEEDBACK_ACTIONS = [
  { label: 'Genuine Spark', delta: 12, icon: Sparkles, positive: true },
  { label: 'Deep Dive', delta: 10, icon: Flame, positive: true },
  { label: 'Shared Laugh', delta: 8, icon: Laugh, positive: true },
  { label: 'Awkward Pause', delta: -10, icon: AlertCircle, positive: false },
];

export default function VibeScorePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, handleReward, pushToast } = useAuth();

  const [profiles, setProfiles] = useState([]);
  const [allInterests, setAllInterests] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState(searchParams.get('profileId') || '');
  const [customInterestIds, setCustomInterestIds] = useState([]);

  const [vibeResult, setVibeResult] = useState(null);
  const [targetProfile, setTargetProfile] = useState(null);
  const [savedScoreId, setSavedScoreId] = useState(null);
  const [calculating, setCalculating] = useState(false);

  // Live Vibe Meter Session state
  const [activeSession, setActiveSession] = useState(null);
  const [localLiveMeter, setLocalLiveMeter] = useState(65);
  const [localHistory, setLocalHistory] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/profiles/discover'), api.get('/categories')])
      .then(([pRes, cRes]) => {
        const list = pRes.profiles || [];
        setProfiles(list);
        setAllInterests((cRes.interests || []).slice(0, 18));
        if (!selectedProfileId && list.length > 0) {
          setSelectedProfileId(list[0]._id);
        }
      })
      .catch(() => {});
  }, [selectedProfileId]);

  const runCalculation = useCallback(async () => {
    if (!selectedProfileId) return;
    setCalculating(true);
    try {
      const payload = { targetProfileId: selectedProfileId };
      if (!user) {
        if (customInterestIds.length === 0 && allInterests.length > 0) {
          payload.customInterestIds = allInterests.slice(0, 4).map((i) => i._id);
        } else {
          payload.customInterestIds = customInterestIds;
        }
      }
      const data = await api.post('/vibe/calculate', payload);
      setVibeResult(data.vibe);
      setTargetProfile(data.targetProfile);
      setSavedScoreId(data.savedId);
      setLocalLiveMeter(data.vibe.overallScore);
      setLocalHistory([
        {
          label: 'Initial Baseline',
          delta: 0,
          resultingVibe: data.vibe.overallScore,
        },
      ]);
      setActiveSession(null);
      soundEngine.playReveal();
      handleReward(data.reward);
    } catch (err) {
      pushToast({ type: 'info', title: 'Vibe Check', subtitle: err.message });
    } finally {
      setCalculating(false);
    }
  }, [selectedProfileId, user, customInterestIds, allInterests, handleReward, pushToast]);

  useEffect(() => {
    if (selectedProfileId && (user || allInterests.length > 0)) {
      runCalculation();
    }
  }, [selectedProfileId, user, allInterests.length, runCalculation]);

  const startLiveSession = async () => {
    if (!user) {
      pushToast({ type: 'info', title: 'Sign in required', subtitle: 'Sign in to persist live conversation sessions.' });
      navigate('/auth');
      return;
    }
    try {
      const data = await api.post('/sessions', {
        partnerProfileId: selectedProfileId,
        vibeScoreId: savedScoreId,
        initialVibe: vibeResult?.overallScore || 65,
      });
      setActiveSession(data.session);
      setLocalLiveMeter(data.session.liveVibeMeter);
      setLocalHistory(data.session.feedbackHistory || []);
      soundEngine.playReveal();
      handleReward(data.reward);
    } catch (err) {
      pushToast({ type: 'info', title: 'Session Error', subtitle: err.message });
    }
  };

  const sendLiveFeedback = async (action) => {
    soundEngine.playClick();
    if (activeSession) {
      try {
        const data = await api.post(`/sessions/${activeSession._id}/feedback`, {
          label: action.label,
          delta: action.delta,
        });
        setActiveSession(data.session);
        setLocalLiveMeter(data.session.liveVibeMeter);
        setLocalHistory(data.session.feedbackHistory || []);
      } catch (err) {
        pushToast({ type: 'info', title: 'Error', subtitle: err.message });
      }
    } else {
      // Allow interactive preview even before saving a session
      const next = Math.min(100, Math.max(0, localLiveMeter + action.delta));
      setLocalLiveMeter(next);
      setLocalHistory((prev) => [
        ...prev,
        { label: action.label, delta: action.delta, resultingVibe: next },
      ]);
    }
  };

  const toggleCustomInterest = (id) => {
    setCustomInterestIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 relative z-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono-tech uppercase tracking-[0.22em] text-[#A66B7D]">
            Compatibility Telemetry
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mt-1">
            Vibe Score & Live Vibe Meter
          </h1>
          <p className="text-sm text-[#A6A0A5] mt-1">
            Transparent 4-factor conversation potential breakdown + interactive Live Vibe Meter.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedProfileId}
            onChange={(e) => setSelectedProfileId(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-[#29212A] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F4A6C1]"
          >
            {profiles.map((p) => (
              <option key={p._id} value={p._id}>
                Compare with: {p.displayName} (@{p.handle})
              </option>
            ))}
          </select>

          <MagneticButton variant="primary" onClick={runCalculation} disabled={calculating}>
            <Activity className="w-4 h-4" />
            <span>{calculating ? 'Analyzing...' : 'Recalculate'}</span>
          </MagneticButton>
        </div>
      </div>

      {/* Guest Custom Interest Selector */}
      {!user && allInterests.length > 0 && (
        <div className="vybora-surface rounded-2xl p-5 space-y-3">
          <p className="text-xs text-[#A6A0A5]">
            <strong className="text-white">Guest Mode:</strong> Pick your interests below (or{' '}
            <button
              type="button"
              onClick={() => navigate('/auth')}
              className="text-[#F4A6C1] underline cursor-pointer"
            >
              Sign In
            </button>{' '}
            to use your saved profile) and click Recalculate.
          </p>
          <div className="flex flex-wrap gap-2">
            {allInterests.map((int) => {
              const active = customInterestIds.includes(int._id);
              return (
                <button
                  key={int._id}
                  type="button"
                  onClick={() => toggleCustomInterest(int._id)}
                  className={`px-3 py-1.5 rounded-xl text-xs cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#F4A6C1] text-[#171111] font-semibold'
                      : 'bg-[#111111]/75 text-[#E5E5E5] border border-white/10'
                  }`}
                >
                  {int.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {vibeResult && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* SCORE & BREAKDOWN */}
          <TiltCard className="lg:col-span-7 p-7 sm:p-8 space-y-6" intensity={4}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono-tech uppercase text-[#A66B7D]">
                  Target: {targetProfile?.displayName}
                </p>
                <h2 className="font-display text-2xl font-bold text-white mt-1">
                  Estimated Vibe Score
                </h2>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-mono-tech text-3xl font-bold text-white">
                    {vibeResult.overallScore}
                    <span className="text-base text-[#A6A0A5]">/100</span>
                  </p>
                </div>
                <div className="w-16 h-16 rounded-2xl bg-[#722F43] border-2 border-[#F4A6C1] flex items-center justify-center font-display text-2xl font-bold text-[#F4A6C1] shadow-lg">
                  {vibeResult.grade}
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-3 rounded-full bg-[#111111] overflow-hidden border border-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${vibeResult.overallScore}%` }}
                transition={{ duration: 0.7 }}
                className="h-full rounded-full bg-gradient-to-r from-[#722F43] via-[#A66B7D] to-[#F4A6C1]"
              />
            </div>

            {/* 4 Weighted Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Exact Shared Interests', weight: '40%', val: vibeResult.breakdown.exactShared },
                { label: 'Related Interests', weight: '25%', val: vibeResult.breakdown.relatedInterests },
                { label: 'Topic Diversity', weight: '20%', val: vibeResult.breakdown.topicDiversity },
                { label: 'Personalization Hooks', weight: '15%', val: vibeResult.breakdown.personalization },
              ].map((b) => (
                <div
                  key={b.label}
                  className="p-4 rounded-2xl bg-[#111111]/75 border border-white/10 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#E5E5E5] font-medium">{b.label}</span>
                    <span className="font-mono-tech text-[#F4A6C1]">
                      {b.val}% <span className="text-[#A6A0A5]">({b.weight})</span>
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#29212A] overflow-hidden">
                    <div
                      className="h-full bg-[#F4A6C1] rounded-full transition-all duration-500"
                      style={{ width: `${b.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Explanation */}
            <div className="p-4 rounded-2xl bg-[#29212A]/60 border border-[#A66B7D]/30 space-y-2">
              <p className="text-xs font-mono-tech uppercase text-[#F4A6C1]">Why This Score</p>
              <p className="text-sm text-[#E5E5E5] leading-relaxed">{vibeResult.explanation}</p>
            </div>

            {/* Disclaimer */}
            <div className="flex items-start gap-2.5 text-xs text-[#A6A0A5] pt-2 border-t border-white/10">
              <ShieldAlert className="w-4 h-4 text-[#A66B7D] shrink-0 mt-0.5" />
              <p>{vibeResult.disclaimer}</p>
            </div>
          </TiltCard>

          {/* LIVE VIBE METER */}
          <div className="lg:col-span-5 vybora-surface rounded-3xl p-7 sm:p-8 flex flex-col justify-between space-y-6 border border-white/10">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-mono-tech uppercase text-[#F4A6C1]">
                    Explicit Feedback Only
                  </p>
                  <h2 className="font-display text-2xl font-bold text-white">Live Vibe Meter</h2>
                </div>
                <span className="font-mono-tech text-2xl font-bold text-[#F4A6C1]">
                  {localLiveMeter}%
                </span>
              </div>

              <p className="text-xs text-[#A6A0A5]">
                Track how your conversation feels in real time using explicit check-ins. VYBORA
                never listens to microphones or monitors private chats.
              </p>

              {/* Live Meter Gauge */}
              <div className="p-4 rounded-2xl bg-[#111111]/85 border border-white/10 space-y-2">
                <div className="w-full h-4 rounded-full bg-[#29212A] overflow-hidden">
                  <motion.div
                    animate={{ width: `${localLiveMeter}%` }}
                    transition={{ type: 'spring', stiffness: 120 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#722F43] to-[#F4A6C1]"
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono-tech text-[#A6A0A5]">
                  <span>COOL (0)</span>
                  <span>WARM (50)</span>
                  <span>ELECTRIC (100)</span>
                </div>
              </div>

              {/* Explicit Feedback Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                {FEEDBACK_ACTIONS.map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.label}
                      type="button"
                      onClick={() => sendLiveFeedback(act)}
                      className="p-3 rounded-xl bg-[#111111]/80 border border-white/10 hover:border-[#F4A6C1]/50 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <Icon
                          className={`w-4 h-4 ${
                            act.positive ? 'text-[#F4A6C1]' : 'text-[#A66B7D]'
                          }`}
                        />
                        <span className="font-mono-tech text-xs text-[#E5E5E5]">
                          {act.delta > 0 ? `+${act.delta}` : act.delta}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-white mt-1.5">{act.label}</p>
                    </button>
                  );
                })}
              </div>

              {/* Timeline */}
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {localHistory
                  .slice()
                  .reverse()
                  .map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs px-3 py-1.5 rounded-lg bg-[#111111]/60 text-[#A6A0A5]"
                    >
                      <span>{item.label}</span>
                      <span className="font-mono-tech text-[#E5E5E5]">
                        {item.resultingVibe}%
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {!activeSession && (
              <MagneticButton variant="primary" onClick={startLiveSession} className="w-full">
                <MessageCircle className="w-4 h-4" />
                <span>Start Saved Conversation Session (+30 XP)</span>
              </MagneticButton>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
