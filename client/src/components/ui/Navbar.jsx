import { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Compass,
  MessageSquareText,
  Disc3,
  Activity,
  Bookmark,
  User,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Sparkles,
  Menu,
  X,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useExperience } from '../../context/ExperienceContext';
import { soundEngine } from '../../utils/soundEngine';

const NAV_ITEMS = [
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/studio', label: 'Studio', icon: MessageSquareText },
  { to: '/roulette', label: 'Roulette', icon: Disc3 },
  { to: '/vibe', label: 'Vibe Score', icon: Activity },
  { to: '/saved', label: 'Saved', icon: Bookmark },
];

export default function Navbar() {
  const { user, profile, progress } = useAuth();
  const { soundEnabled, toggleSound, isFullscreen, toggleFullscreen, reducedMotion, toggleReducedMotion } =
    useExperience();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 vybora-glass border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => soundEngine.playClick()}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#722F43] to-[#29212A] border border-[#E5E5E5]/20 flex items-center justify-center shadow-lg group-hover:border-[#F4A6C1]/60 transition-colors">
            <Sparkles className="w-4 h-4 text-[#F4A6C1]" />
          </div>
          <div className="leading-tight">
            <span className="font-display font-bold text-lg tracking-wider text-white">
              VYBORA
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-[0.2em] text-[#A6A0A5]">
              Where Conversations Begin
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#111111]/60 p-1 rounded-2xl border border-white/10">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => soundEngine.playClick()}
                className={`relative px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors ${
                  active ? 'text-[#171111]' : 'text-[#A6A0A5] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="vybora-nav-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-[#F4A6C1] shadow-[0_4px_18px_rgba(244,166,193,0.28)]"
                  />
                )}
                <Icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Accessibility & Immersion Controls */}
          <button
            type="button"
            onClick={toggleSound}
            title={soundEnabled ? 'Sound ON (click to mute)' : 'Sound OFF (click to enable)'}
            aria-label="Toggle sound effects"
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              soundEnabled
                ? 'border-[#F4A6C1]/40 text-[#F4A6C1] bg-[#29212A]/70'
                : 'border-white/10 text-[#A6A0A5] bg-[#111111]/60 hover:text-white'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={toggleReducedMotion}
            title={reducedMotion ? 'Reduced Motion: ON' : 'Reduced Motion: OFF'}
            aria-label="Toggle reduced motion"
            className={`hidden sm:inline-flex p-2 rounded-xl border transition-colors cursor-pointer ${
              reducedMotion
                ? 'border-[#F4A6C1]/40 text-[#F4A6C1] bg-[#29212A]/70'
                : 'border-white/10 text-[#A6A0A5] bg-[#111111]/60 hover:text-white'
            }`}
          >
            <EyeOff className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            aria-label="Toggle fullscreen"
            className="hidden sm:inline-flex p-2 rounded-xl border border-white/10 text-[#A6A0A5] bg-[#111111]/60 hover:text-white transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Profile / Auth */}
          {user ? (
            <Link
              to="/profile"
              onClick={() => soundEngine.playClick()}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl bg-[#29212A]/80 border border-white/15 hover:border-[#F4A6C1]/50 transition-colors"
            >
              <div className="w-7 h-7 rounded-lg bg-[#722F43] flex items-center justify-center text-xs font-bold text-white">
                {(profile?.displayName || user.username || 'V')[0].toUpperCase()}
              </div>
              <div className="hidden md:block text-left leading-tight">
                <p className="text-xs font-semibold text-white truncate max-w-[100px]">
                  {profile?.displayName || user.username}
                </p>
                <p className="text-[10px] font-mono-tech text-[#F4A6C1]">
                  LVL {progress?.level || 1} · {progress?.xp || 0} XP
                </p>
              </div>
            </Link>
          ) : (
            <Link
              to="/auth"
              onClick={() => soundEngine.playClick()}
              className="btn-vybora-primary px-4 py-2 rounded-xl text-xs sm:text-sm inline-flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMobileOpen((v) => !v);
            }}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-xl border border-white/10 text-[#E5E5E5]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#111111]/95 px-4 py-3 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => {
                  soundEngine.playClick();
                  setMobileOpen(false);
                }}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium ${
                  active
                    ? 'bg-[#F4A6C1] text-[#171111] font-semibold'
                    : 'text-[#E5E5E5] hover:bg-[#29212A]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
          <div className="flex items-center gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={toggleReducedMotion}
              className="flex-1 py-2 px-3 rounded-xl border border-white/10 text-xs text-[#A6A0A5]"
            >
              Reduced Motion: {reducedMotion ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="flex-1 py-2 px-3 rounded-xl border border-white/10 text-xs text-[#A6A0A5]"
            >
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
