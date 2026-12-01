import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="border-t border-white/10 bg-[#111111]/90 relative z-10 mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#722F43] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#F4A6C1]" />
            </div>
            <span className="font-display font-bold text-lg tracking-wider text-white">VYBORA</span>
          </div>
          <p className="text-sm text-[#A6A0A5] max-w-md">
            Where Conversations Begin. An interactive social discovery platform built to turn shared
            curiosities into unforgettable conversations.
          </p>
          <p className="text-xs text-[#A66B7D]">
            Vibe Scores are estimated compatibility indicators for conversation discovery, not a
            guarantee of chemistry.
          </p>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-mono-tech uppercase tracking-widest text-[#A6A0A5]">Explore</h4>
          <ul className="space-y-2 text-sm text-[#E5E5E5]">
            <li><Link to="/discover" className="hover:text-[#F4A6C1] transition-colors">Discover People</Link></li>
            <li><Link to="/studio" className="hover:text-[#F4A6C1] transition-colors">Conversation Studio</Link></li>
            <li><Link to="/roulette" className="hover:text-[#F4A6C1] transition-colors">Conversation Roulette</Link></li>
            <li><Link to="/vibe" className="hover:text-[#F4A6C1] transition-colors">Vibe Score & Live Meter</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-mono-tech uppercase tracking-widest text-[#A6A0A5]">Account</h4>
          <ul className="space-y-2 text-sm text-[#E5E5E5]">
            <li><Link to="/profile" className="hover:text-[#F4A6C1] transition-colors">Profile & Interests</Link></li>
            <li><Link to="/saved" className="hover:text-[#F4A6C1] transition-colors">Saved Vault</Link></li>
            <li><Link to="/auth" className="hover:text-[#F4A6C1] transition-colors">Sign In / Register</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5 py-4 px-4 sm:px-6 text-center text-xs text-[#A6A0A5]">
        © {new Date().getFullYear()} VYBORA — Crafted with Obsidian, Burgundy, Silver & Spark.
      </div>
    </motion.footer>
  );
}
