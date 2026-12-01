import { createContext, useContext, useEffect, useState } from 'react';
import { soundEngine } from '../utils/soundEngine';

const ExperienceContext = createContext(null);

export function ExperienceProvider({ children }) {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('vybora_sound');
    return saved === null ? true : saved === 'true';
  });

  const [reducedMotion, setReducedMotion] = useState(() => {
    const saved = localStorage.getItem('vybora_reduced_motion');
    if (saved !== null) return saved === 'true';
    return typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;
  });

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    localStorage.setItem('vybora_sound', String(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem('vybora_reduced_motion', String(reducedMotion));
    if (reducedMotion) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  }, [reducedMotion]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleSound = () => {
    soundEngine.markInteracted();
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playClick();
      return next;
    });
  };

  const toggleReducedMotion = () => {
    soundEngine.playClick();
    setReducedMotion((prev) => !prev);
  };

  const toggleFullscreen = async () => {
    soundEngine.playClick();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  return (
    <ExperienceContext.Provider
      value={{
        soundEnabled,
        toggleSound,
        reducedMotion,
        toggleReducedMotion,
        isFullscreen,
        toggleFullscreen,
      }}
    >
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  return useContext(ExperienceContext);
}
