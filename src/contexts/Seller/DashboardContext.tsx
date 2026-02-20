import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import { sellerService, SellerDashboardData } from '@/src/services/seller.service';
import { useRealtime } from '@/src/contexts/RealtimeContext';

interface SellerDashboardContextType {
  data: SellerDashboardData | null;
  refresh: () => Promise<void>;
}

const SellerDashboardContext =
  createContext<SellerDashboardContextType | null>(null);

export const SellerDashboardProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [data, setData] =
    useState<SellerDashboardData | null>(null);

  const realtime = useRealtime();

  const refresh = async () => {
    try {
      const res = await sellerService.getDashboard();
      setData(res);
    } catch (error) {
      console.error("Seller Dashboard refresh failed:", error);
    }
  };

  useEffect(() => {
    refresh();

    realtime.on('order.updated', refresh);
    realtime.on('order_item.updated', refresh);

    return () => {
      realtime.off('order.updated');
      realtime.off('order_item.updated');
    };
  }, []);

  return (
    <SellerDashboardContext.Provider value={{ data, refresh }}>
      {children}
    </SellerDashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const ctx = useContext(SellerDashboardContext);
  if (!ctx) {
    throw new Error(
      'useDashboard must be used inside SellerDashboardProvider'
    );
  }
  return ctx;
};