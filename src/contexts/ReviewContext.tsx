import React, { createContext, useContext, useEffect, useState } from 'react';
import { Review } from '@/src/types';
import { useRealtime } from '@/src/contexts/RealtimeContext';

interface ReviewContextType {
  reviews: Review[];
  setReviews: (r: Review[]) => void; // Disamakan namanya dengan penggunaan di komponen
  registerBook: (id: string) => void;   // Tambahkan ini
  unregisterBook: (id: string) => void; // Tambahkan ini
}

const ReviewContext = createContext<ReviewContextType | null>(null);

export const ReviewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const realtime = useRealtime();

  // Implementasi kosong jika hanya untuk tracking scope, 
  // atau bisa digunakan untuk join channel socket spesifik buku
  const registerBook = (id: string) => {
    console.log(`Subscribing to reviews for book: ${id}`);
    // Jika pakai Laravel Echo: window.Echo.join(`book.${id}`)
  };

  const unregisterBook = (id: string) => {
    console.log(`Unsubscribing from reviews for book: ${id}`);
  };

  useEffect(() => {
    realtime.on('review.created', e => {
      setReviews(prev => [e.review, ...prev]);
    });

    realtime.on('review.updated', e => {
      setReviews(prev => prev.map(r => r.id === e.review.id ? e.review : r));
    });

    realtime.on('review.deleted', e => {
      setReviews(prev => prev.filter(r => r.id !== e.id));
    });

    return () => {
      realtime.off('review.created');
      realtime.off('review.updated');
      realtime.off('review.deleted');
    };
  }, []);

  return (
    <ReviewContext.Provider value={{ reviews, setReviews, registerBook, unregisterBook }}>
      {children}
    </ReviewContext.Provider>
  );
};

export const useReview = () => {
  const ctx = useContext(ReviewContext);
  if (!ctx) throw new Error('useReview must be inside ReviewProvider');
  return ctx;
};