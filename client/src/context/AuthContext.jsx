import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../utils/api';
import { soundEngine } from '../utils/soundEngine';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  const pushToast = useCallback((toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const handleReward = useCallback(
    (reward) => {
      if (!reward) return;
      if (reward.xpAwarded > 0) {
        pushToast({
          type: 'xp',
          title: `+${reward.xpAwarded} XP`,
          subtitle: reward.levelUp ? `Level Up! You reached Level ${reward.level}` : 'Progress synced',
        });
      }
      if (Array.isArray(reward.newlyUnlocked) && reward.newlyUnlocked.length > 0) {
        soundEngine.playAchievement();
        reward.newlyUnlocked.forEach((ach) => {
          pushToast({
            type: 'achievement',
            title: `Achievement Unlocked: ${ach.title}`,
            subtitle: `${ach.description} (+${ach.xpReward} XP)`,
          });
        });
      }
      if (reward.xp !== undefined) {
        setProgress((prev) =>
          prev
            ? {
                ...prev,
                xp: reward.xp,
                level: reward.level,
              }
            : prev
        );
      }
    },
    [pushToast]
  );

  const refreshMe = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await api.get('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
      setProgress(data.progress);
    } catch {
      setStoredToken(null);
      setUser(null);
      setProfile(null);
      setProgress(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    setStoredToken(data.token);
    setUser(data.user);
    setProfile(data.profile);
    setProgress(data.progress);
    pushToast({ type: 'info', title: 'Welcome back', subtitle: `Signed in as ${data.profile?.displayName || data.user.username}` });
    return data;
  };

  const register = async (payload) => {
    const data = await api.post('/auth/register', payload);
    setStoredToken(data.token);
    setUser(data.user);
    setProfile(data.profile);
    setProgress(data.progress);
    pushToast({ type: 'info', title: 'Account Created', subtitle: 'Your VYBORA journey begins!' });
    return data;
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    setProfile(null);
    setProgress(null);
    pushToast({ type: 'info', title: 'Signed out', subtitle: 'See you next conversation.' });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        setProfile,
        progress,
        setProgress,
        loading,
        login,
        register,
        logout,
        refreshMe,
        handleReward,
        pushToast,
        toasts,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
