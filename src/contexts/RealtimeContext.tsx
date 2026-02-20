import React, { createContext, useContext, useEffect, useRef, useCallback } from 'react';
import { echo } from '@/src/lib/echo';
import { Role } from '@/src/types';

type Listener = (payload?: any) => void;

interface RealtimeContextType {
  on: (event: string, cb: Listener) => void;
  off: (event: string) => void;
}

const RealtimeContext = createContext<RealtimeContextType | null>(null);

export const RealtimeProvider: React.FC<{
  user?: any;
  children: React.ReactNode;
}> = ({ user, children }) => {
  const listeners = useRef<Record<string, Listener>>({});

  // Memoize fungsi on agar referensi tidak berubah tiap render
  const on = useCallback((event: string, cb: Listener) => {
    listeners.current[event] = cb;
  }, []);

  // Memoize fungsi off
  const off = useCallback((event: string) => {
    delete listeners.current[event];
  }, []);

  useEffect(() => {
    if (!user) return;

    // 1. PUBLIC CHANNELS
    const categoriesChannel = echo.channel('categories');
    ['created', 'updated', 'deleted'].forEach(action => {
      categoriesChannel.listen(`.category.${action}`, () => {
        listeners.current['categories.updated']?.();
      });
    });

    const booksChannel = echo.channel('books');
    ['created', 'updated', 'deleted'].forEach(action => {
      booksChannel.listen(`.book.${action}`, () => {
        listeners.current['books.updated']?.();
      });
    });

    // 2. SUPERADMIN CHANNELS
    if (user?.role === Role.SUPERADMIN) {
      const adminUsersChannel = echo.channel('users.superadmin');
      ['created', 'updated', 'deleted'].forEach(action => {
        adminUsersChannel.listen(`.user.${action}`, () => {
          listeners.current['users.updated']?.();
        });
      });
    }

    // 3. PRIVATE USER CHANNELS
    const userChannel = echo.private(`user.${user.id}`);

    userChannel.listen('.profile.updated', (e: any) => {
      listeners.current['profile.updated']?.(e.user);
    });

    ['created', 'updated'].forEach(action => {
      userChannel.listen(`.chat.${action}`, () => {
        listeners.current['chats.updated']?.();
      });
    });

    ['order', 'order_item'].forEach(entity => {
      ['created', 'updated', 'deleted'].forEach(action => {
        userChannel.listen(`.${entity}.${action}`, () => {
          listeners.current['orders.updated']?.();
        });
      });
    });

    userChannel.listen('.order.status.updated', (e: any) => {
      listeners.current['orders.updated']?.();
      listeners.current['payment.notification']?.(e);
    });

    // 4. SELLER CHANNELS
    if (user?.role === Role.SELLER) {
      const sellerChannel = echo.private(`seller.${user.id}`);
      ['created', 'updated', 'deleted'].forEach(action => {
        sellerChannel.listen(`.seller.book.${action}`, () => {
          listeners.current['seller.books.updated']?.();
        });
      });
    }

    return () => {
      echo.leave('categories');
      echo.leave('books');
      if (user?.role === Role.SUPERADMIN) echo.leave('users.superadmin');
      echo.leave(`user.${user.id}`);
      if (user?.role === Role.SELLER) echo.leave(`seller.${user.id}`);
    };
  }, [user]);

  return (
    <RealtimeContext.Provider value={{ on, off }}>
      {children}
    </RealtimeContext.Provider>
  );
};

export const useRealtime = () => {
  const ctx = useContext(RealtimeContext);
  if (!ctx) throw new Error('useRealtime must be used inside RealtimeProvider');
  return ctx;
};