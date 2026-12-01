import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, LogIn, UserPlus, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import MagneticButton from '../components/ui/MagneticButton';

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', displayName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register({
          username: form.username,
          displayName: form.displayName || form.username,
          email: form.email,
          password: form.password,
        });
      }
      navigate('/discover');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await login('demo@vybora.app', 'VyboraDemo2026!');
      navigate('/discover');
    } catch (err) {
      setError(err.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="vybora-surface rounded-3xl p-7 sm:p-8 space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#722F43]/70 border border-[#F4A6C1]/40 flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6 text-[#F4A6C1]" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            {mode === 'login' ? 'Enter VYBORA' : 'Create Your VYBORA Profile'}
          </h1>
          <p className="text-xs text-[#A6A0A5]">
            Sync your interests, Vibe Scores, Saved Vault, and XP progress.
          </p>
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#111111]/70 border border-white/10">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'login' ? 'bg-[#F4A6C1] text-[#171111]' : 'text-[#A6A0A5] hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'register' ? 'bg-[#F4A6C1] text-[#171111]' : 'text-[#A6A0A5] hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#722F43]/40 border border-[#F4A6C1]/40 text-xs text-white">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#A6A0A5] mb-1.5">Username</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="nova_explorer"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/80 border border-white/15 text-sm text-white focus:outline-none focus:border-[#F4A6C1]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A6A0A5] mb-1.5">Display Name</label>
                <input
                  type="text"
                  value={form.displayName}
                  onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                  placeholder="Nova"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/80 border border-white/15 text-sm text-white focus:outline-none focus:border-[#F4A6C1]"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-[#A6A0A5] mb-1.5">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/80 border border-white/15 text-sm text-white focus:outline-none focus:border-[#F4A6C1]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A6A0A5] mb-1.5">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/80 border border-white/15 text-sm text-white focus:outline-none focus:border-[#F4A6C1]"
            />
          </div>

          <MagneticButton type="submit" variant="primary" disabled={submitting} className="w-full py-3">
            {mode === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            <span>{submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
          </MagneticButton>
        </form>

        <div className="pt-4 border-t border-white/10 space-y-2.5">
          <p className="text-[11px] text-center text-[#A6A0A5]">
            Want to explore immediately? Use the pre-seeded Demo Explorer account:
          </p>
          <MagneticButton
            type="button"
            variant="secondary"
            disabled={submitting}
            onClick={handleDemoLogin}
            className="w-full py-2.5 text-xs"
          >
            <Zap className="w-3.5 h-3.5 text-[#F4A6C1]" />
            <span>1-Click Demo Login (Nova Sterling)</span>
          </MagneticButton>
        </div>
      </motion.div>
    </div>
  );
}
