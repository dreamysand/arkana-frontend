import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import { superadminService, SuperAdminDashboardData } from '@/src/services/superadmin.service';
import { useRealtime } from '@/src/contexts/RealtimeContext';

interface SuperAdminDashboardContextType {
  data: SuperAdminDashboardData | null;
  refresh: () => Promise<void>;
}

const SuperAdminDashboardContext =
  createContext<SuperAdminDashboardContextType | null>(null);

export const SuperAdminDashboardProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [data, setData] =
    useState<SuperAdminDashboardData | null>(null);

  const realtime = useRealtime();

  const refresh = async () => {
    const res = await superadminService.getDashboard();
    setData(res);
  };

  useEffect(() => {
    // initial load
    refresh();

    // realtime update
    realtime.on('users.updated', refresh);
    realtime.on('books.updated', refresh);

    return () => {
      realtime.off('users.updated');
      realtime.off('books.updated');
    };
  }, []);

  return (
    <SuperAdminDashboardContext.Provider value={{ data, refresh }}>
      {children}
    </SuperAdminDashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const ctx = useContext(SuperAdminDashboardContext);
  if (!ctx) {
    throw new Error(
      'useDashboard must be used inside SuperAdminDashboardProvider'
    );
  }
  return ctx;
};
