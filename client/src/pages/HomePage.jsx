import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Compass,
  Disc3,
  Activity,
  MessageSquareText,
  Sparkles,
  Award,
  ShieldCheck,
} from 'lucide-react';
import HeroArtifact from '../components/three/HeroArtifact';
import MagneticButton from '../components/ui/MagneticButton';
import TiltCard from '../components/ui/TiltCard';
import { useExperience } from '../context/ExperienceContext';
import { api } from '../utils/api';

gsap.registerPlugin(ScrollTrigger);

const STORY_STEPS = [
  {
    step: '01',
    title: 'Map Your Curiosities',
    desc: 'Select from 25 curated interest worlds across Entertainment, Lifestyle, Books & Learning, and Social Interests.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Decode the Vibe Score',
    desc: 'See transparent 0–100 compatibility indicators weighted across shared passions, adjacent bridges, and topic diversity.',
    icon: Activity,
  },
  {
    step: '03',
    title: 'Spin & Spark Real Talk',
    desc: 'Use Conversation Studio and Roulette to skip small talk and jump straight into memorable questions.',
    icon: Disc3,
  },
  {
    step: '04',
    title: 'Level Up Every Connection',
    desc: 'Earn XP, maintain discovery streaks, complete daily challenges, and unlock achievements as you explore.',
    icon: Award,
  },
];

const GROUP_HIGHLIGHTS = [
  {
    group: 'Entertainment',
    items: ['Movies', 'Web Series', 'Anime', 'TV Shows', 'Music', 'Gaming'],
    blurb: 'Cinema debates, late-night soundtracks, and co-op worlds.',
  },
  {
    group: 'Lifestyle',
    items: ['Travel', 'Food', 'Fashion', 'Fitness', 'Photography', 'Technology'],
    blurb: '35mm street frames, hidden coffee cities, and future tech.',
  },
  {
    group: 'Books & Learning',
    items: ['Fiction', 'Non-fiction', 'Self-development', 'Romance', 'Mystery', 'Science Fiction'],
    blurb: 'Speculative futures, psychology, and slow-burn narratives.',
  },
  {
    group: 'Social Interests',
    items: ['Friendship', 'Relationships', 'Personal Growth', 'Hobbies', 'Sports', 'Random Topics'],
    blurb: '2 AM shower thoughts, values, and genuine human moments.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { reducedMotion } = useExperience();
  const storyRef = useRef(null);
  const [featuredCats, setFeaturedCats] = useState([]);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setFeaturedCats((res.categories || []).slice(0, 8)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (reducedMotion || !storyRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.story-card', {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: storyRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, storyRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div className="relative">
      {/* Ambient Burgundy Radial Atmosphere */}
      <div
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full opacity-35 blur-[130px]"
        style={{ background: 'radial-gradient(circle, #722F43 0%, #29212A 50%, transparent 75%)' }}
      />

      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-16 lg:pt-16 lg:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#29212A]/85 border border-[#A66B7D]/35 text-xs font-mono-tech uppercase tracking-widest text-[#E5E5E5]">
            <Sparkles className="w-3.5 h-3.5 text-[#F4A6C1]" />
            <span>Interactive Social Discovery</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-white leading-[1.06]">
            Where{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#E5E5E5] to-[#F4A6C1]">
              Conversations
            </span>{' '}
            Begin.
          </h1>

          <p className="text-base sm:text-lg text-[#A6A0A5] max-w-xl leading-relaxed">
            VYBORA blends the tactile energy of a premium gaming platform with meaningful social
            discovery. Uncover shared curiosities, measure conversation potential, and spin into
            unforgettable dialogue.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <MagneticButton
              variant="primary"
              className="px-6 py-3.5 text-sm sm:text-base"
              onClick={() => navigate('/discover')}
            >
              <span>Discover Your Connection</span>
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>

            <MagneticButton
              variant="secondary"
              className="px-6 py-3.5 text-sm sm:text-base"
              onClick={() => navigate('/roulette')}
            >
              <Disc3 className="w-4 h-4 text-[#F4A6C1]" />
              <span>Explore VYBORA</span>
            </MagneticButton>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 max-w-md">
            <div>
              <p className="font-mono-tech text-xl font-bold text-white">25</p>
              <p className="text-xs text-[#A6A0A5]">Curated Worlds</p>
            </div>
            <div>
              <p className="font-mono-tech text-xl font-bold text-[#F4A6C1]">9 Modes</p>
              <p className="text-xs text-[#A6A0A5]">Studio Prompts</p>
            </div>
            <div>
              <p className="font-mono-tech text-xl font-bold text-white">A+ → F</p>
              <p className="text-xs text-[#A6A0A5]">Vibe Telemetry</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="lg:col-span-6 relative"
        >
          <div className="vybora-surface rounded-3xl p-2 border border-white/10 relative">
            <HeroArtifact reducedMotion={reducedMotion} />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#111111]/80 border border-white/10 backdrop-blur-md text-xs">
              <span className="font-mono-tech text-[#A6A0A5]">ARTIFACT // VYBORA-CORE</span>
              <span className="text-[#F4A6C1] font-medium">Move cursor to interact</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* SCROLL-BASED STORYTELLING */}
      <section ref={storyRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-16 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono-tech uppercase tracking-[0.22em] text-[#A66B7D]">
              How VYBORA Works
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mt-2">
              Designed for Chemistry, Not Small Talk
            </h2>
          </div>
          <p className="text-sm text-[#A6A0A5] max-w-md">
            Every interaction is crafted to turn passive profiles into active, playful, and
            thoughtful exchanges.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STORY_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <TiltCard key={item.step} className="story-card p-6">
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono-tech text-xs text-[#A66B7D]">{item.step}</span>
                  <div className="w-10 h-10 rounded-xl bg-[#722F43]/45 border border-[#A66B7D]/30 flex items-center justify-center text-[#F4A6C1]">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-[#A6A0A5] leading-relaxed">{item.desc}</p>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* FEATURED CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono-tech uppercase tracking-[0.22em] text-[#A66B7D]">
              Four Topic Pillars
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mt-2">
              Explore Featured Categories
            </h2>
          </div>
          <MagneticButton variant="secondary" onClick={() => navigate('/studio')}>
            <MessageSquareText className="w-4 h-4 text-[#F4A6C1]" />
            <span>Open Conversation Studio</span>
          </MagneticButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {GROUP_HIGHLIGHTS.map((g) => (
            <TiltCard key={g.group} className="p-6" intensity={5}>
              <div className="flex items-start justify-between gap-4 mb-3">
                <h3 className="font-display text-xl font-bold text-white">{g.group}</h3>
                <button
                  type="button"
                  onClick={() => navigate(`/discover?group=${encodeURIComponent(g.group)}`)}
                  className="text-xs font-mono-tech text-[#F4A6C1] hover:underline cursor-pointer"
                >
                  Explore →
                </button>
              </div>
              <p className="text-sm text-[#A6A0A5] mb-4">{g.blurb}</p>
              <div className="flex flex-wrap gap-2">
                {g.items.map((sub) => (
                  <span
                    key={sub}
                    className="px-3 py-1 rounded-lg bg-[#111111]/75 border border-white/10 text-xs text-[#E5E5E5]"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            </TiltCard>
          ))}
        </div>

        {featuredCats.length > 0 && (
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {featuredCats.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => navigate(`/studio?category=${cat.slug}`)}
                className="vybora-surface rounded-xl p-4 text-left hover:border-[#F4A6C1]/45 transition-colors cursor-pointer group"
              >
                <p className="text-[10px] font-mono-tech uppercase text-[#A66B7D]">{cat.group}</p>
                <p className="text-sm font-semibold text-white group-hover:text-[#F4A6C1] transition-colors mt-1">
                  {cat.name}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* BOTTOM CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 relative z-10">
        <div className="vybora-surface rounded-3xl p-8 sm:p-12 border border-[#722F43]/60 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#F4A6C1]">
              <ShieldCheck className="w-4 h-4" />
              <span>PRIVACY-FIRST LIVE VIBE METER</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
              Ready to find your next favorite conversation?
            </h2>
            <p className="text-sm sm:text-base text-[#A6A0A5]">
              Jump into Discover, test your Vibe Score, or spin the Conversation Roulette right now.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <MagneticButton variant="primary" onClick={() => navigate('/vibe')}>
              <span>Launch Vibe Analyzer</span>
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
            <MagneticButton variant="secondary" onClick={() => navigate('/auth')}>
              <span>Sign In / Demo</span>
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
}
