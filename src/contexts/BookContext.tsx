import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { bookService } from '@/src/services/book.service';
import { useRealtime } from '@/src/contexts/RealtimeContext';
import { Book, Seller } from '@/src/types';

interface BookContextType {
  books: Record<string, Book>; // global cache
  book: Book | null;           // active detail book
  seller: Seller | null;       // seller dari detail book

  loadPublicBooks: () => Promise<void>;
  loadSellerBooks: (sellerId: string) => Promise<void>;
  setActiveBook: (bookId: string | null) => void;
  setBookData: (book: Book, seller: Seller) => void;
}

const BookContext = createContext<BookContextType | null>(null);

export const BookProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const realtime = useRealtime();

  const [books, setBooks] = useState<Record<string, Book>>({});
  const [book, setBook] = useState<Book | null>(null);
  const [seller, setSeller] = useState<Seller | null>(null);

  const activeBookId = useRef<string | null>(null);
  const sellerScope = useRef<string | null>(null);

  /* =====================
     LOAD PUBLIC BOOKS
  ====================== */
  const loadPublicBooks = async () => {
    sellerScope.current = null;
    const data = await bookService.getAll();

    const mapped: Record<string, Book> = {};
    data.forEach(b => (mapped[b.id] = b));
    setBooks(mapped);
  };

  /* =====================
     LOAD SELLER BOOKS
  ====================== */
  const loadSellerBooks = async (sellerId: string) => {
    sellerScope.current = sellerId;

    const data = await bookService.getSellerBooks();
    const mapped: Record<string, Book> = {};

    data.forEach(b => {
      if (b.seller_id === sellerId) {
        mapped[b.id] = b;
      }
    });

    setBooks(mapped);
  };

  /* =====================
     DETAIL BOOK HANDLER
  ====================== */
  const setActiveBook = (bookId: string | null) => {
    activeBookId.current = bookId;
    setBook(bookId ? books[bookId] ?? null : null);
  };

  const setBookData = (book: Book, seller: Seller) => {
    setBook(book);
    setSeller(seller);

    setBooks(prev => ({
      ...prev,
      [book.id]: book,
    }));
  };

  /* =====================
     REALTIME EVENTS
  ====================== */
  useEffect(() => {
    const refreshBooks = async () => {
      if (sellerScope.current) {
        await loadSellerBooks(sellerScope.current);
      } else {
        await loadPublicBooks();
      }
    };

    realtime.on('books.updated', refreshBooks);

    return () => {
      realtime.off('books.updated');
    };
  }, []);

  return (
    <BookContext.Provider
      value={{
        books,
        book,
        seller,
        loadPublicBooks,
        loadSellerBooks,
        setActiveBook,
        setBookData,
      }}
    >
      {children}
    </BookContext.Provider>
  );
};

export const useBook = () => {
  const ctx = useContext(BookContext);
  if (!ctx)
    throw new Error('useBook must be used inside BookProvider');
  return ctx;
};
