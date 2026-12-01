import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Sparkles,
  Copy,
  Check,
  Bookmark,
  RefreshCw,
  MessageSquareText,
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { soundEngine } from '../utils/soundEngine';
import MagneticButton from '../components/ui/MagneticButton';
import TiltCard from '../components/ui/TiltCard';

const STUDIO_TYPES = [
  'All',
  'Icebreaker',
  'Deep',
  'Funny',
  'Would You Rather',
  'This or That',
  'Hypothetical',
  'Personal',
  'Friendship',
  'Random',
];

export default function StudioPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, handleReward, pushToast } = useAuth();

  const [selectedType, setSelectedType] = useState('All');
  const [categorySlug, setCategorySlug] = useState(searchParams.get('category') || 'all');
  const [categories, setCategories] = useState([]);
  const [activeQuestion, setActiveQuestion] = useState(null);
  const [questionList, setQuestionList] = useState([]);
  const [seenIds, setSeenIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [votedOption, setVotedOption] = useState(null);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedType !== 'All') params.set('type', selectedType);
      if (categorySlug !== 'all') params.set('categorySlug', categorySlug);
      const data = await api.get(`/questions?${params.toString()}`);
      const list = data.questions || [];
      setQuestionList(list);
      if (list.length > 0) {
        setActiveQuestion(list[0]);
        setVotedOption(null);
      } else {
        setActiveQuestion(null);
      }
    } catch (err) {
      pushToast({ type: 'info', title: 'Error', subtitle: err.message });
    } finally {
      setLoading(false);
    }
  }, [selectedType, categorySlug, pushToast]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const handleGenerate = async () => {
    try {
      const res = await api.post('/questions/generate', {
        type: selectedType,
        categorySlug,
        excludeIds: seenIds.slice(-10),
      });
      if (res.question) {
        soundEngine.playReveal();
        setActiveQuestion(res.question);
        setSeenIds((prev) => [...prev, res.question._id]);
        setVotedOption(null);
      }
      handleReward(res.reward);
    } catch (err) {
      pushToast({ type: 'info', title: 'Error', subtitle: err.message });
    }
  };

  const handleCopy = (q) => {
    const text =
      q.optionA && q.optionB ? `${q.text} (${q.optionA} vs ${q.optionB})` : q.text;
    navigator.clipboard.writeText(text);
    setCopiedId(q._id);
    soundEngine.playClick();
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSave = async (q, itemType = 'question') => {
    if (!user) {
      pushToast({ type: 'info', title: 'Sign in required', subtitle: 'Sign in to save questions.' });
      navigate('/auth');
      return;
    }
    try {
      const res = await api.post('/saved', {
        itemType,
        refQuestion: q._id,
        snapshot: { title: q.text, subtitle: `${q.type} · ${q.category?.name || ''}` },
      });
      pushToast({
        type: 'info',
        title: res.alreadySaved ? 'Already Saved' : 'Saved to Vault',
        subtitle: itemType === 'starter' ? 'Added to Conversation Starters' : 'Added to Favourite Questions',
      });
      handleReward(res.reward);
    } catch (err) {
      pushToast({ type: 'info', title: 'Error', subtitle: err.message });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 relative z-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono-tech uppercase tracking-[0.22em] text-[#A66B7D]">
            Conversation Generator
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mt-1">
            Conversation Studio
          </h1>
          <p className="text-sm text-[#A6A0A5] mt-1">
            Select a conversation mode and topic world to generate tailored prompts.
          </p>
        </div>

        <MagneticButton variant="primary" onClick={handleGenerate}>
          <RefreshCw className="w-4 h-4" />
          <span>Generate Prompt</span>
        </MagneticButton>
      </div>

      {/* Mode & Category Controls */}
      <div className="vybora-surface rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {STUDIO_TYPES.map((type) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedType(type);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F4A6C1] text-[#171111] font-semibold'
                    : 'bg-[#111111]/75 text-[#A6A0A5] border border-white/10 hover:text-white'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-white/10">
          <label className="text-xs font-mono-tech uppercase text-[#A6A0A5]">Category:</label>
          <select
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#111111]/85 border border-white/15 text-sm text-white focus:outline-none focus:border-[#F4A6C1] max-w-xs"
          >
            <option value="all">All 25 Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c.slug}>
                {c.name} ({c.group})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Featured Spotlight Card */}
      <AnimatePresence mode="wait">
        {loading ? (
          <div className="vybora-surface rounded-3xl p-10 h-60 animate-pulse opacity-60" />
        ) : activeQuestion ? (
          <motion.div
            key={activeQuestion._id}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <TiltCard className="p-8 sm:p-10 border border-[#A66B7D]/35" intensity={4}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-lg bg-[#722F43]/70 text-xs font-mono-tech text-[#F4A6C1] border border-[#F4A6C1]/30">
                    {activeQuestion.type}
                  </span>
                  {activeQuestion.category?.name && (
                    <span className="px-3 py-1 rounded-lg bg-[#111111]/80 text-xs text-[#E5E5E5] border border-white/10">
                      {activeQuestion.category.name}
                    </span>
                  )}
                  <span className="text-xs font-mono-tech text-[#A6A0A5]">
                    · {activeQuestion.depth}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(activeQuestion)}
                    className="px-3 py-1.5 rounded-xl btn-vybora-secondary text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedId === activeQuestion._id ? (
                      <Check className="w-3.5 h-3.5 text-[#F4A6C1]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === activeQuestion._id ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSave(activeQuestion, 'question')}
                    className="px-3 py-1.5 rounded-xl btn-vybora-secondary text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-[#F4A6C1]" />
                    <span>Save</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSave(activeQuestion, 'starter')}
                    className="px-3 py-1.5 rounded-xl btn-vybora-secondary text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquareText className="w-3.5 h-3.5 text-[#E5E5E5]" />
                    <span>Save as Starter</span>
                  </button>
                </div>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-snug max-w-4xl">
                {activeQuestion.text}
              </h2>

              {activeQuestion.optionA && activeQuestion.optionB && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-7">
                  {['A', 'B'].map((opt) => {
                    const label = opt === 'A' ? activeQuestion.optionA : activeQuestion.optionB;
                    const picked = votedOption === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setVotedOption(opt);
                        }}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          picked
                            ? 'bg-[#F4A6C1] text-[#171111] border-[#F4A6C1] font-semibold'
                            : 'bg-[#111111]/75 text-white border-white/15 hover:border-[#F4A6C1]/50'
                        }`}
                      >
                        <span className="text-[11px] font-mono-tech uppercase opacity-75">
                          Option {opt}
                        </span>
                        <p className="text-base mt-1">{label}</p>
                      </button>
                    );
                  })}
                </div>
              )}
            </TiltCard>
          </motion.div>
        ) : (
          <div className="vybora-surface rounded-2xl p-10 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-[#F4A6C1] mx-auto" />
            <p className="text-white font-semibold">No questions matched this exact filter.</p>
            <MagneticButton variant="secondary" onClick={handleGenerate}>
              Generate Any Prompt
            </MagneticButton>
          </div>
        )}
      </AnimatePresence>

      {/* Deck of matching prompts */}
      {questionList.length > 1 && (
        <div className="space-y-3">
          <h3 className="text-xs font-mono-tech uppercase tracking-widest text-[#A6A0A5]">
            Deck Preview ({questionList.length} prompts)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {questionList.map((q) => (
              <button
                key={q._id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveQuestion(q);
                  setVotedOption(null);
                }}
                className={`vybora-surface rounded-2xl p-5 text-left transition-all cursor-pointer ${
                  activeQuestion?._id === q._id
                    ? 'border-[#F4A6C1]/60'
                    : 'hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#A66B7D] mb-2">
                  <span>{q.type}</span>
                  <span>{q.category?.name}</span>
                </div>
                <p className="text-sm text-[#E5E5E5] line-clamp-3">{q.text}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
