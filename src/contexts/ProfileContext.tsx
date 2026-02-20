import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@/src/types';
import { useRealtime } from '@/src/contexts/RealtimeContext';

interface ProfileContextType {
  user: User | null;
  updateLocalUser: (data: Partial<User>) => void;
}

const ProfileContext = createContext<ProfileContextType | null>(null);

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const realtime = useRealtime();

  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (!user) return;

    realtime.on('profile.updated', (payload: User) => {
      if (payload.id !== user.id) return;

      setUser(payload);
      localStorage.setItem('user', JSON.stringify(payload));
    });

    return () => {
      realtime.off('profile.updated');
    };
  }, [user?.id]);

  const updateLocalUser = (data: Partial<User>) => {
    setUser(prev => {
      if (!prev) return prev;
      const merged = { ...prev, ...data };
      localStorage.setItem('user', JSON.stringify(merged));
      return merged;
    });
  };

  return (
    <ProfileContext.Provider value={{ user, updateLocalUser }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
};
