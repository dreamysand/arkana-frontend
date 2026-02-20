import React, { createContext, useContext, useEffect, useState } from 'react';
import { superadminService } from '@/src/services/superadmin.service';
import { useRealtime } from '@/src/contexts/RealtimeContext';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'SELLER' | 'BUYER';
  lastLogin: string | null; // Boleh null
}

interface UserManagementContextType {
  users: AdminUser[];
  role: 'SELLER' | 'BUYER';
  setRole: (r: 'SELLER' | 'BUYER') => void;
  refresh: () => Promise<void>; // Tambahkan refresh ke interface
}

const UserManagementContext = createContext<UserManagementContextType | null>(null);

export const UserManagementProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<'SELLER' | 'BUYER'>('SELLER');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const realtime = useRealtime();

  const refresh = async () => {
    try {
      const response = await superadminService.getUsers(role);
      // MAPPING: Ubah snake_case dari Laravel ke camelCase untuk Frontend
      const mappedData = response.map((u: any) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        lastLogin: u.last_login, // Ambil dari last_login (API)
      }));
      setUsers(mappedData);
    } catch (error) {
      console.error("Gagal mengambil data users:", error);
    }
  };

  useEffect(() => {
    refresh();
  }, [role]);

  // Sinkronisasi Realtime dengan nama event dari Log Laravel kamu: "user.updated"
  useEffect(() => {
    realtime.on('user.updated', refresh); 
    return () => {
      realtime.off('user.updated');
    };
  }, [role, realtime]);

  return (
    <UserManagementContext.Provider value={{ users, role, setRole, refresh }}>
      {children}
    </UserManagementContext.Provider>
  );
};

export const useUserManagement = () => {
  const ctx = useContext(UserManagementContext);
  if (!ctx) throw new Error('useUserManagement must be inside UserManagementProvider');
  return ctx;
};