import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Notification } from '@/src/types';
import { notificationService } from '@/src/services/notification.service';
import { echo } from '@/src/lib/echo';
import { useProfile } from '@/src/contexts/ProfileContext'; // Gunakan ProfileContext

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteOne: (id: string) => Promise<void>;
  deleteAll: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export const NotificationProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  // Ambil user langsung dari useProfile seperti di ChatContext
  const { user } = useProfile();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const unreadCount = notifications.filter(n => !n.is_read).length;

  /* ======================
      FETCH INITIAL
  ====================== */
  useEffect(() => {
    // Hanya fetch jika user ada
    if (user) {
      notificationService.getAll()
        .then(setNotifications)
        .catch(err => console.error("Gagal fetch notifications:", err));
    } else {
      setNotifications([]);
    }
  }, [user?.id]); // Trigger ulang jika ID user berubah (login/logout)

  /* ======================
      REALTIME (PRIVATE USER)
  ====================== */
  useEffect(() => {
    if (!user) return;

    const channel = echo.private(`user.${user.id}`);

    channel.listen('.notification.sent', (n: Notification) => {
      setNotifications(prev => [n, ...prev]);
    });

    channel.listen('.notification.read', (e: { id: string }) => {
      setNotifications(prev =>
        prev.map(n =>
          n.id === e.id ? { ...n, isRead: true } : n
        )
      );
    });

    channel.listen('.notification.deleted', (e: { id: string }) => {
      setNotifications(prev =>
        prev.filter(n => n.id !== e.id)
      );
    });

    return () => {
      echo.leave(`user.${user.id}`); // Pastikan nama channel sesuai dengan Echo
    };
  }, [user?.id]);

  /* ======================
      ACTIONS
  ====================== */
  const markAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev =>
        prev.map(n =>
          n.id === id ? { ...n, isRead: true } : n
        )
      );
    } catch (err) {
      console.error("Gagal mark read:", err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev =>
        prev.map(n => ({ ...n, isRead: true }))
      );
    } catch (err) {
      console.error("Gagal mark all read:", err);
    }
  };

  const deleteOne = async (id: string) => {
    try {
      await notificationService.delete(id);
      setNotifications(prev =>
        prev.filter(n => n.id !== id)
      );
    } catch (err) {
      console.error("Gagal delete notification:", err);
    }
  };

  const deleteAll = async () => {
    try {
      await notificationService.deleteAll();
      setNotifications([]);
    } catch (err) {
      console.error("Gagal delete all:", err);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        deleteOne,
        deleteAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx)
    throw new Error(
      'useNotification must be inside NotificationProvider'
    );
  return ctx;
};