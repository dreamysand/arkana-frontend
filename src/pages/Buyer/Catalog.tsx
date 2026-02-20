import React, { useMemo, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, ShoppingBag, Tag, ChevronRight, Filter, Sparkles } from 'lucide-react';

import { Book } from '@/src/types';
import { useBook } from '@/src/contexts/BookContext';
import { useCategory } from '@/src/contexts/CategoryContext';

const Catalog: React.FC = () => {
  const navigate = useNavigate();
  const { books, loadPublicBooks, loading: bookLoading } = useBook();
  const { categories, loading: categoryLoading } = useCategory();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');

  useEffect(() => {
    loadPublicBooks();
  }, []);

  const getImageUrl = (path: string | null) => {
    if (!path) return 'https://via.placeholder.com/300x450?text=No+Cover';
    const fileName = path.includes('/') ? path.split('/').pop() : path;
    return `http://localhost:8000/api/books/cover/${fileName}`;
  };

  const bookList: Book[] = useMemo(() => Object.values(books), [books]);

  const filteredBooks = useMemo(() => {
    const keyword = search.toLowerCase();
    return bookList.filter(book => {
      const matchesSearch = book.title.toLowerCase().includes(keyword) || book.author.toLowerCase().includes(keyword);
      const matchesCategory = category === 'Semua' || book.category?.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [bookList, search, category]);

  if (bookLoading || categoryLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-pulse">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-400 font-black italic tracking-widest uppercase text-xs">Menyusun Rak Buku...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 animate-in fade-in duration-700">
      
      <section className="relative overflow-hidden bg-gray-900 rounded-[50px] p-12 md:p-20 text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/20 to-transparent"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white text-xs font-black italic tracking-widest uppercase">
            <Sparkles size={14} /> Koleksi Terbaru 2026
          </div>
          <h1 className="text-5xl md:text-7xl font-black italic leading-[0.9] tracking-tighter">
            BACALAH <br /> <span className="text-primary">SEGALANYA.</span>
          </h1>
          <p className="text-gray-400 text-lg font-medium max-w-md leading-relaxed">
            Dari sastra klasik hingga dokumen Pentagon. Temukan ilmu yang mengubah cara pandangmu di Arkana.
          </p>
        </div>
      </section>

      <div className="sticky top-24 z-30 flex flex-col md:flex-row items-center gap-4 bg-white/80 backdrop-blur-xl p-4 rounded-[30px] border border-gray-100 shadow-xl shadow-gray-200/50 transition-all">
        
        <div className="relative flex-1 w-full">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Cari buku atau penulis impianmu..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-14 pr-6 py-4 rounded-2xl bg-gray-50 text-gray-900 border-2 border-transparent focus:border-primary/20 focus:bg-white outline-none transition-all font-bold text-sm"
          />
        </div>

        <div className="h-10 w-[1px] bg-gray-100 hidden md:block"></div>

        <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 no-scrollbar">
          <Filter size={18} className="text-primary hidden md:block" />
          <div className="flex gap-2">
            {['Semua', ...categories.map(c => c.category)].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`whitespace-nowrap px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
                  category === cat 
                  ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-105' 
                  : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-black text-gray-900 italic tracking-tighter uppercase">The Library</h2>
            <div className="h-1 w-12 bg-primary mt-1 rounded-full"></div>
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
            {filteredBooks.length} Hasil ditemukan
          </p>
        </div>

        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-10">
            {filteredBooks.map(book => (
              <div
                key={book.id}
                onClick={() => navigate(`/buyer/book/${book.id}`)}
                className="group relative flex flex-col cursor-pointer transition-all duration-500"
              >
                <div className="relative aspect-[3/4.5] overflow-hidden rounded-[35px] shadow-sm group-hover:shadow-2xl group-hover:-translate-y-3 transition-all duration-500">
                  <img
                    src={getImageUrl(book.cover_image)}
                    alt={book.title}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                  />
                  
                  {book.category && (
                    <div className="absolute bottom-4 left-4">
                      <span className="bg-black/20 backdrop-blur-xl text-white text-[8px] px-3 py-1.5 rounded-full font-black uppercase tracking-widest border border-white/20">
                        {book.category.category}
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-6">
                     <div className="flex items-center gap-2 text-white font-black italic text-xs translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                        Lihat Detail <ChevronRight size={14} />
                     </div>
                  </div>
                </div>

                <div className="mt-6 px-2 space-y-1">
                  <h3 className="font-black text-gray-900 group-hover:text-primary transition-colors line-clamp-1 italic uppercase text-sm tracking-tight">
                    {book.title}
                  </h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                    {book.author}
                  </p>
                  
                  <div className="flex items-center justify-between pt-3">
                    <span className="text-lg font-black text-gray-900 tracking-tighter">
                      Rp {Number(book.price).toLocaleString('id-ID')}
                    </span>
                    <div className={`text-[9px] font-black px-2 py-1 rounded-md uppercase ${book.stock > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                      {book.stock > 0 ? `Stok: ${book.stock}` : 'Habis'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-40 bg-gray-50 rounded-[60px] border-2 border-dashed border-gray-100 animate-in zoom-in duration-500">
            <div className="relative inline-block mb-8">
                <div className="absolute inset-0 bg-primary/10 rounded-full blur-2xl animate-pulse"></div>
                <div className="relative bg-white w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-xl">
                    <BookOpen size={40} className="text-gray-200" />
                </div>
            </div>
            <h3 className="text-3xl font-black text-gray-900 italic uppercase tracking-tighter">Pencarian Nihil</h3>
            <p className="text-gray-400 mt-2 font-medium max-w-xs mx-auto">
              Buku yang kamu cari mungkin sedang dipinjam semesta. Coba kata kunci lain!
            </p>
            <button 
              onClick={() => {setSearch(''); setCategory('Semua');}}
              className="mt-8 px-10 py-4 bg-gray-900 text-white rounded-2xl font-black italic text-xs uppercase tracking-[0.2em] hover:bg-primary transition-all active:scale-95 shadow-2xl"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Catalog;