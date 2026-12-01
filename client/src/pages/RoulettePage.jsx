import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Disc3, Sparkles, RotateCcw, Bookmark, Copy, Check } from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useExperience } from '../context/ExperienceContext';
import { soundEngine } from '../utils/soundEngine';
import MagneticButton from '../components/ui/MagneticButton';
import TiltCard from '../components/ui/TiltCard';

const WHEEL_SEGMENTS = [
  'Movies',
  'Music',
  'Gaming',
  'Anime',
  'Travel',
  'Food',
  'Technology',
  'Fiction',
  'Science Fiction',
  'Friendship',
  'Personal Growth',
  'Random Topics',
];

const GROUPS = ['', 'Entertainment', 'Lifestyle', 'Books & Learning', 'Social Interests'];

export default function RoulettePage() {
  const navigate = useNavigate();
  const { user, handleReward, pushToast } = useAuth();
  const { reducedMotion } = useExperience();

  const [preferredGroup, setPreferredGroup] = useState('');
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const tickTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (tickTimerRef.current) clearInterval(tickTimerRef.current);
    };
  }, []);

  const handleSpin = async () => {
    if (spinning) return;
    soundEngine.markInteracted();
    setSpinning(true);
    setResult(null);

    try {
      const data = await api.post('/roulette/spin', { preferredGroup });

      // Calculate target wheel angle
      const idx = WHEEL_SEGMENTS.findIndex(
        (s) => s.toLowerCase() === (data.category?.name || '').toLowerCase()
      );
      const sliceAngle = 360 / WHEEL_SEGMENTS.length;
      const targetSlice = idx >= 0 ? idx : Math.floor(Math.random() * WHEEL_SEGMENTS.length);
      const extraSpins = reducedMotion ? 360 : 1800 + Math.floor(Math.random() * 360);
      const nextRotation = rotation + extraSpins + (360 - targetSlice * sliceAngle);
      setRotation(nextRotation);

      // Play tick cadence during spin
      if (!reducedMotion) {
        let ticks = 0;
        tickTimerRef.current = setInterval(() => {
          ticks += 1;
          soundEngine.playTick(360 + (ticks % 4) * 45);
          if (ticks >= 16) {
            clearInterval(tickTimerRef.current);
          }
        }, 160);
      }

      const duration = reducedMotion ? 250 : 2900;
      setTimeout(() => {
        if (tickTimerRef.current) clearInterval(tickTimerRef.current);
        soundEngine.playReveal();
        setResult(data);
        setSpinning(false);
        handleReward(data.reward);
      }, duration);
    } catch (err) {
      setSpinning(false);
      pushToast({ type: 'info', title: 'Spin failed', subtitle: err.message });
    }
  };

  const handleSaveResult = async () => {
    if (!result?.question) return;
    if (!user) {
      navigate('/auth');
      return;
    }
    try {
      const res = await api.post('/saved', {
        itemType: 'question',
        refQuestion: result.question._id,
        snapshot: {
          title: result.question.text,
          subtitle: `Roulette · ${result.category?.name || ''}`,
        },
      });
      pushToast({
        type: 'info',
        title: res.alreadySaved ? 'Already Saved' : 'Saved to Vault',
        subtitle: 'Added Roulette prompt to your Saved Vault.',
      });
      handleReward(res.reward);
    } catch (err) {
      pushToast({ type: 'info', title: 'Error', subtitle: err.message });
    }
  };

  const handleCopy = () => {
    if (!result?.question) return;
    navigator.clipboard.writeText(result.question.text);
    setCopied(true);
    soundEngine.playClick();
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 relative z-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono-tech uppercase tracking-[0.22em] text-[#A66B7D]">
            Chance & Discovery
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mt-1">
            Conversation Roulette
          </h1>
          <p className="text-sm text-[#A6A0A5] mt-1">
            Let the wheel choose a topic world and deal a curated conversation spark.
          </p>
        </div>

        {/* Optional Pillar Filter */}
        <div className="flex flex-wrap gap-2">
          {GROUPS.map((g) => (
            <button
              key={g || 'all'}
              type="button"
              disabled={spinning}
              onClick={() => {
                soundEngine.playClick();
                setPreferredGroup(g);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                preferredGroup === g
                  ? 'bg-[#F4A6C1] text-[#171111] font-semibold'
                  : 'bg-[#29212A]/70 text-[#A6A0A5] border border-white/10 hover:text-white'
              }`}
            >
              {g || 'All Pillars'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* WHEEL STAGE */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center relative py-6">
          {/* Pointer */}
          <div className="z-20 -mb-3 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-[#F4A6C1] drop-shadow-[0_4px_12px_rgba(244,166,193,0.6)]" />

          <div className="relative w-[310px] h-[310px] sm:w-[390px] sm:h-[390px] rounded-full p-2 bg-gradient-to-br from-[#E5E5E5]/25 via-[#722F43]/40 to-[#111111] shadow-[0_25px_70px_rgba(0,0,0,0.75)]">
            <div
              className="w-full h-full rounded-full overflow-hidden relative border-2 border-[#E5E5E5]/20"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: spinning
                  ? `transform ${reducedMotion ? 0.25 : 2.9}s cubic-bezier(0.14, 0.85, 0.2, 1)`
                  : 'none',
              }}
            >
              <svg viewBox="0 0 200 200" className="w-full h-full">
                {WHEEL_SEGMENTS.map((label, i) => {
                  const count = WHEEL_SEGMENTS.length;
                  const angle = (2 * Math.PI) / count;
                  const startAngle = i * angle - Math.PI / 2;
                  const endAngle = startAngle + angle;
                  const x1 = 100 + 100 * Math.cos(startAngle);
                  const y1 = 100 + 100 * Math.sin(startAngle);
                  const x2 = 100 + 100 * Math.cos(endAngle);
                  const y2 = 100 + 100 * Math.sin(endAngle);
                  const fill =
                    i % 3 === 0 ? '#722F43' : i % 3 === 1 ? '#29212A' : '#181419';

                  const midAngle = startAngle + angle / 2;
                  const textDeg = (midAngle * 180) / Math.PI;

                  return (
                    <g key={label}>
                      <path
                        d={`M 100 100 L ${x1} ${y1} A 100 100 0 0 1 ${x2} ${y2} Z`}
                        fill={fill}
                        stroke="rgba(229,229,229,0.14)"
                        strokeWidth="0.6"
                      />
                      <text
                        x="100"
                        y="100"
                        fill="#E5E5E5"
                        fontSize="5.2"
                        fontWeight="600"
                        fontFamily="Space Grotesk, sans-serif"
                        textAnchor="end"
                        dominantBaseline="middle"
                        transform={`rotate(${textDeg} 100 100) translate(90, 0)`}
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Center Hub */}
            <button
              type="button"
              onClick={handleSpin}
              disabled={spinning}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full btn-vybora-primary border-4 border-[#111111] flex flex-col items-center justify-center shadow-2xl cursor-pointer z-20"
            >
              <Disc3 className={`w-6 h-6 ${spinning ? 'animate-spin' : ''}`} />
              <span className="text-[10px] font-mono-tech font-bold uppercase mt-0.5">
                {spinning ? 'SPIN' : 'PLAY'}
              </span>
            </button>
          </div>

          <div className="mt-7">
            <MagneticButton
              variant="primary"
              disabled={spinning}
              onClick={handleSpin}
              className="px-8 py-3.5 text-base"
            >
              <Disc3 className={`w-5 h-5 ${spinning ? 'animate-spin' : ''}`} />
              <span>{spinning ? 'Spinning the Wheel...' : 'Spin Conversation Roulette'}</span>
            </MagneticButton>
          </div>
        </div>

        {/* RESULT REVEAL PANEL */}
        <div className="lg:col-span-6">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key={result.question?._id}
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4 }}
              >
                <TiltCard className="p-7 sm:p-9 border border-[#F4A6C1]/40 space-y-6">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-lg bg-[#F4A6C1] text-[#171111] text-xs font-mono-tech font-bold">
                        {result.category?.name}
                      </span>
                      <span className="px-3 py-1 rounded-lg bg-[#29212A] text-xs text-[#E5E5E5] border border-white/10">
                        {result.question?.type}
                      </span>
                    </div>
                    <span className="text-xs font-mono-tech text-[#A66B7D]">
                      {result.category?.group}
                    </span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-snug">
                    {result.question?.text}
                  </h2>

                  {result.question?.optionA && result.question?.optionB && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="p-3.5 rounded-xl bg-[#111111]/80 border border-white/10 text-sm text-[#E5E5E5]">
                        <span className="text-[10px] font-mono-tech text-[#F4A6C1] block">A</span>
                        {result.question.optionA}
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#111111]/80 border border-white/10 text-sm text-[#E5E5E5]">
                        <span className="text-[10px] font-mono-tech text-[#F4A6C1] block">B</span>
                        {result.question.optionB}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
                    <MagneticButton variant="primary" onClick={handleSpin}>
                      <RotateCcw className="w-4 h-4" />
                      <span>Spin Again</span>
                    </MagneticButton>
                    <MagneticButton variant="secondary" onClick={handleSaveResult}>
                      <Bookmark className="w-4 h-4 text-[#F4A6C1]" />
                      <span>Save Prompt</span>
                    </MagneticButton>
                    <MagneticButton variant="secondary" onClick={handleCopy}>
                      {copied ? <Check className="w-4 h-4 text-[#F4A6C1]" /> : <Copy className="w-4 h-4" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </MagneticButton>
                  </div>
                </TiltCard>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="vybora-surface rounded-3xl p-8 sm:p-10 text-center space-y-4 border border-white/10"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#722F43]/50 border border-[#A66B7D]/30 flex items-center justify-center mx-auto text-[#F4A6C1]">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h3 className="font-display text-2xl font-bold text-white">
                  {spinning ? 'Selecting Your Prompt...' : 'Ready for a Spin?'}
                </h3>
                <p className="text-sm text-[#A6A0A5] max-w-md mx-auto">
                  Hit the Spin button to randomly land on one of VYBORA’s topic worlds and reveal a
                  tailored question. Each spin awards +25 XP.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
