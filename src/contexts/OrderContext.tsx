import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Order } from '@/src/types';
import { orderService } from '@/src/services/order.service';
import { useRealtime } from '@/src/contexts/RealtimeContext';

interface OrderContextType {
  orders: Order[];
  sellerOrders: any[];
  refresh: () => Promise<void>;
  refreshSeller: () => Promise<void>;
}

const OrderContext = createContext<OrderContextType | null>(null);

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [sellerOrders, setSellerOrders] = useState<any[]>([]);
  const { on, off } = useRealtime();

  const refresh = useCallback(async () => {
    try {
      const data = await orderService.getMyOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch buyer orders error", err);
    }
  }, []);

  const refreshSeller = useCallback(async () => {
    try {
      const data = await orderService.getSellerOrderItems();
      
      // NORMALISASI: Mengubah Object {5: Array(1)} menjadi Array murni [ {} ]
      let normalizedData = [];
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        normalizedData = Object.values(data).flat(); 
      } else if (Array.isArray(data)) {
        normalizedData = data;
      }

      console.log("Data Seller Berhasil Dimuat:", normalizedData);
      setSellerOrders(normalizedData);
    } catch (err) {
      console.error("Fetch seller orders error", err);
    }
  }, []);

  useEffect(() => {
    refresh();
    refreshSeller();

    on('orders.updated', refresh);
    on('orders.updated', refreshSeller);
    
    return () => {
      off('orders.updated');
    };
  }, [on, off, refresh, refreshSeller]);

  return (
    <OrderContext.Provider value={{ orders, sellerOrders, refresh, refreshSeller }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrder = () => {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrder must be used inside OrderProvider');
  return ctx;
};