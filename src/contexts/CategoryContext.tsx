import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import { categoryService } from '@/src/services/category.service';
import { useRealtime } from '@/src/contexts/RealtimeContext';

export interface Category {
  id: string;
  name: string;
  productCount: number;
}

interface CategoryContextType {
  categories: Category[];
  refresh: () => Promise<void>;
}

const CategoryContext =
  createContext<CategoryContextType | null>(null);

export const CategoryProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const realtime = useRealtime();

  const refresh = async () => {
    const data = await categoryService.getAll();
    setCategories(data);
  };

  useEffect(() => {
    refresh();

    realtime.on('categories.updated', refresh);

    return () => {
      realtime.off('categories.updated');
    };
  }, []);

  return (
    <CategoryContext.Provider value={{ categories, refresh }}>
      {children}
    </CategoryContext.Provider>
  );
};

export const useCategory = () => {
  const ctx = useContext(CategoryContext);
  if (!ctx) {
    throw new Error(
      'useCategory must be inside CategoryProvider'
    );
  }
  return ctx;
};
