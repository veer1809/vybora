import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ExperienceProvider, useExperience } from './context/ExperienceContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/ui/Navbar';
import Footer from './components/ui/Footer';
import CustomCursor from './components/ui/CustomCursor';
import ToastContainer from './components/ui/ToastContainer';
import ParticleField from './components/three/ParticleField';

import HomePage from './pages/HomePage';
import DiscoverPage from './pages/DiscoverPage';
import StudioPage from './pages/StudioPage';
import RoulettePage from './pages/RoulettePage';
import VibeScorePage from './pages/VibeScorePage';
import ProfilePage from './pages/ProfilePage';
import SavedPage from './pages/SavedPage';
import AuthPage from './pages/AuthPage';

function AnimatedRoutes() {
  const location = useLocation();
  const { reducedMotion } = useExperience();

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={location.pathname}
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="min-h-[calc(100vh-160px)]"
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/roulette" element={<RoulettePage />} />
          <Route path="/vibe" element={<VibeScorePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="/auth" element={<AuthPage />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  );
}

function AppShell() {
  const { reducedMotion } = useExperience();
  return (
    <div className="min-h-screen bg-[#111111] text-[#E5E5E5] flex flex-col relative overflow-x-hidden">
      <ParticleField reducedMotion={reducedMotion} />
      <CustomCursor />
      <Navbar />
      <div className="flex-1">
        <AnimatedRoutes />
      </div>
      <Footer />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ExperienceProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </ExperienceProvider>
    </BrowserRouter>
  );
}
