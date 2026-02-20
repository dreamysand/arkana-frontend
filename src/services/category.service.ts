import axios from '@/src/lib/axios';
import { Category } from '@/src/types';

/* =======================
   CATEGORY SERVICE
======================= */

export const categoryService = {
  /* =======================
     GET ALL CATEGORY
     GET /categories
  ======================= */
  async getAll(): Promise<Category[]> {
    const res = await axios.get('/categories');
    return res.data.data ?? res.data;
  },

  /* =======================
     GET SINGLE CATEGORY
     GET /categories/{id}
  ======================= */
  async getById(categoryId: string): Promise<Category> {
    const res = await axios.get(`/categories/${categoryId}`);
    return res.data.data ?? res.data;
  },

  /* =======================
     ADD CATEGORY
     POST /categories
  ======================= */
  async add(category: string): Promise<void> {
    await axios.post('/categories/add-category', {
      category,
    });
  },

  /* =======================
     UPDATE CATEGORY
     PUT /categories/{id}
  ======================= */
  async update(
    categoryId: string,
    category: string
  ): Promise<void> {
    await axios.put(`/categories/update-category/${categoryId}`, {
      category,
    });
  },

  /* =======================
     DELETE CATEGORY
     DELETE /categories/{id}
  ======================= */
  async delete(categoryId: string): Promise<void> {
    await axios.delete(`/categories/${categoryId}`);
  },
};
