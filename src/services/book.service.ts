import api from '@/src/lib/axios';
import { Book } from '@/src/types';

/* =========================
   TYPE TAMBAHAN
========================= */

export interface BookQueryParams {
  search?: string;
  category_id?: string;
}

/* =========================
   BOOK SERVICE
========================= */

export const bookService = {
  /* ======================
     GET ALL BOOKS (PUBLIC)
     -> index()
  ======================= */
  async getAll(params?: BookQueryParams): Promise<Book[]> {
    const res = await api.get('/books', { params });
    return res.data.data;
  },

  /* ======================
     GET SELLER BOOKS
     -> getSellerBooks()
  ======================= */
  async getSellerBooks(params?: BookQueryParams): Promise<Book[]> {
    const res = await api.get('/books/get-seller-books', { params });
    return res.data.data;
  },

  /* ======================
     GET SINGLE BOOK
     -> getBook(Book $book)
  ======================= */
  async getById(bookId: string): Promise<Book> {
    const res = await api.get(`/books/get-book/${bookId}`);
    return res.data.data;
  },

  /* ======================
     ADD BOOK
     -> addBook()
  ======================= */
  async addBook(payload: FormData): Promise<void> {
    await api.post('/books/add-book', payload, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /* ======================
     UPDATE BOOK
     -> updateBook()
  ======================= */
  async updateBook(bookId: string, payload: FormData): Promise<void> {
    payload.append('_method', 'PUT'); // Laravel trick

    await api.post(`/books/update-book/${bookId}`, payload, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /* ======================
     UPDATE STOCK
     -> updateBookStock()
  ======================= */
  async updateStock(bookId: string, stock: number): Promise<void> {
    await api.patch(`/books/${bookId}/stock`, {
      stock,
    });
  },

  /* ======================
     DELETE BOOK
     -> deleteBook()
  ======================= */
  async deleteBook(bookId: string): Promise<void> {
    await api.delete(`/books/${bookId}`);
  },
};
