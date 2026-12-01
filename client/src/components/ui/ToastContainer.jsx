import { AnimatePresence, motion } from 'framer-motion';
import { Award, Sparkles, Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ToastContainer() {
  const { toasts } = useAuth();

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            className="vybora-surface rounded-xl px-4 py-3 border border-[#F4A6C1]/35 shadow-2xl flex items-start gap-3 pointer-events-auto"
          >
            <div className="mt-0.5 p-1.5 rounded-lg bg-[#722F43]/60 text-[#F4A6C1]">
              {t.type === 'achievement' ? (
                <Award className="w-4 h-4" />
              ) : t.type === 'xp' ? (
                <Zap className="w-4 h-4" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{t.title}</p>
              {t.subtitle && <p className="text-xs text-[#A6A0A5] mt-0.5">{t.subtitle}</p>}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
