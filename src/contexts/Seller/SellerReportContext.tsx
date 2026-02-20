import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import { sellerService, ReportItem } from '@/src/services/seller.service';
import { useRealtime } from '@/src/contexts/RealtimeContext';

type ReportType = 'day' | 'month' | 'year';

interface SellerReportContextType {
  data: ReportItem[];
  type: ReportType;
  setType: (type: ReportType) => void;
  refresh: () => Promise<void>;
}

const SellerReportContext =
  createContext<SellerReportContextType | null>(null);

export const SellerReportProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [data, setData] = useState<ReportItem[]>([]);
  const [type, setType] = useState<ReportType>('month');
  const realtime = useRealtime();

  const refresh = async () => {
    const result = await sellerService.getReport({ type });
    setData(result);
  };

  useEffect(() => {
    refresh();
  }, [type]);

  useEffect(() => {
    // 🔥 realtime orders & order_items
    realtime.on('orders.updated', refresh);
    realtime.on('order_items.updated', refresh);

    return () => {
      realtime.off('orders.updated');
      realtime.off('order_items.updated');
    };
  }, [type]);

  return (
    <SellerReportContext.Provider
      value={{ data, type, setType, refresh }}
    >
      {children}
    </SellerReportContext.Provider>
  );
};

export const useSellerReport = () => {
  const ctx = useContext(SellerReportContext);
  if (!ctx) {
    throw new Error(
      'useSellerReport must be used inside SellerReportProvider'
    );
  }
  return ctx;
};
