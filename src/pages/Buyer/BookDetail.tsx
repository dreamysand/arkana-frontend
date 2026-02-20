import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ShoppingCart, MessageSquare, ArrowLeft, Star, 
  Clock, Package, Send, Edit3, X, CheckCircle, AlertCircle 
} from 'lucide-react';

import { reviewService } from '@/src/services/review.service';
import { chatService } from '@/src/services/chat.service';
import { bookService } from '@/src/services/book.service';
import { cartService } from '@/src/services/cart.service';
import { useBook } from '@/src/contexts/BookContext';
import { useReview } from '@/src/contexts/ReviewContext';

const BookDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { book, seller, setBookData, setActiveBook } = useBook();
  const { reviews, setReviews, registerBook, unregisterBook } = useReview();

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  
  const [hasPurchased, setHasPurchased] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const user = useMemo(() => JSON.parse(localStorage.getItem('user') || 'null'), []);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const getImageUrl = (path: string | null) => {
    if (!path) return 'https://via.placeholder.com/300x450?text=No+Cover';
    const fileName = path.includes('/') ? path.split('/').pop() : path;
    return `http://localhost:8000/api/books/cover/${fileName}`;
  };

  useEffect(() => {
    if (!id) return;
    setActiveBook(id);
    registerBook(id);
    return () => {
      setActiveBook(null);
      unregisterBook(id);
    };
  }, [id]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    Promise.all([
      bookService.getById(id),
      reviewService.getByBook(id),
      user ? reviewService.checkEligibility(id) : Promise.resolve({ canReview: false })
    ])
      .then(([bookRes, reviewRes, eligibility]) => {
        setBookData(bookRes.book, bookRes.seller);
        setReviews(reviewRes);
        setHasPurchased(eligibility.can_review);
      })
      .catch(err => console.error("Gagal memuat data", err))
      .finally(() => setLoading(false));
  }, [id]);

  const stats = useMemo(() => {
    if (!reviews.length) return { avg: 0, count: 0 };
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    return { avg: +(total / reviews.length).toFixed(1), count: reviews.length };
  }, [reviews]);

  const handleAddToCart = async () => {
    if (!user) return navigate('/login');
    if (!book) return;
    try {
      setAdding(true);
      await cartService.addToCart(book.id);
      showToast('Buku berhasil masuk keranjang!');
    } catch {
      showToast('Gagal menambahkan ke keranjang', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      if (editingId) {
        await reviewService.update(editingId, { rating, comment });
        showToast('Ulasan berhasil diperbarui');
      } else {
        await reviewService.create({ book_id: id, rating, comment });
        showToast('Ulasan berhasil dikirim');
      }
      const updated = await reviewService.getByBook(id);
      setReviews(updated);
      setComment('');
      setShowReviewForm(false);
      setEditingId(null);
    } catch {
      showToast('Gagal mengirim ulasan', 'error');
    }
  };

  const startEdit = (review: any) => {
    setEditingId(review.id);
    setRating(review.rating);
    setComment(review.comment);
    setShowReviewForm(true);
  };

  if (loading || !book) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-pulse">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-400 font-bold italic tracking-widest">ARKANA LOADING...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-12 animate-in fade-in duration-700">
      
      {toast && (
        <div className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border animate-in slide-in-from-right-10 duration-300 ${
          toast.type === 'success' ? 'bg-white border-green-100 text-green-800' : 'bg-white border-red-100 text-red-800'
        }`}>
          {toast.type === 'success' ? <CheckCircle size={20} className="text-green-500" /> : <AlertCircle size={20} className="text-red-500" />}
          <p className="text-sm font-black italic">{toast.msg}</p>
          <div className={`absolute bottom-0 left-0 h-1 bg-current opacity-20 transition-all duration-[4000ms] w-full`} />
        </div>
      )}

      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-400 hover:text-primary font-black uppercase text-[10px] tracking-widest transition-all group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Katalog
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-white p-6 md:p-12 rounded-[50px] shadow-2xl shadow-gray-200/50 border border-gray-100 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl" />
        
        <div className="lg:col-span-5">
          <div className="sticky top-10 group">
            <div className="absolute -inset-4 bg-primary/10 rounded-[40px] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <img
              src={getImageUrl(book.cover_image)}
              alt={book.title}
              className="relative w-full aspect-[3/4.5] object-cover rounded-[40px] shadow-2xl border-8 border-white group-hover:scale-[1.02] transition-transform duration-500"
            />
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center space-y-8">
          <div>
            <span className="bg-primary text-white text-[9px] px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em]">
              {book.category?.category || 'General'}
            </span>
            <h1 className="text-5xl font-black text-gray-900 mt-6 leading-tight italic tracking-tighter">
              {book.title}
            </h1>
            <p className="text-2xl text-gray-400 font-medium mt-2 italic">by {book.author}</p>
          </div>

          <div className="flex items-center gap-8 py-8 border-y border-gray-100">
            <div className="flex flex-col items-center px-4">
              <div className="flex items-center gap-2">
                <Star size={28} fill="#FFC107" className="text-[#FFC107]" />
                <span className="text-3xl font-black text-gray-800">{stats.avg}</span>
              </div>
              <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mt-1">{stats.count} Ulasan</p>
            </div>
            <div className="h-12 w-[1px] bg-gray-100" />
            <div className="flex flex-col items-center px-4">
              <div className="flex items-center gap-2 text-primary">
                <Package size={24} />
                <span className="text-3xl font-black">{book.stock}</span>
              </div>
              <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mt-1">Stok Tersedia</p>
            </div>
          </div>

          <p className="text-gray-600 leading-relaxed text-lg italic bg-gray-50 p-6 rounded-[30px] border border-gray-100">
            "{book.description || 'Tidak ada deskripsi untuk buku ini.'}"
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center gap-6">
            <div className="mr-auto">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Harga Terbaik</p>
                <p className="text-4xl font-black text-primary tracking-tighter">Rp {book.price.toLocaleString('id-ID')}</p>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
                <button
                    onClick={handleAddToCart}
                    disabled={adding || book.stock === 0}
                    className="flex-1 sm:flex-none bg-primary text-white px-10 py-5 rounded-[24px] font-black flex items-center justify-center gap-3 hover:shadow-2xl hover:shadow-primary/40 transition-all active:scale-95 disabled:grayscale shadow-lg"
                >
                    <ShoppingCart size={22} /> {adding ? '...' : 'Keranjang'}
                </button>
                <button 
                  onClick={() => navigate(`/buyer/chats?seller=${seller?.id}&book=${book.id}`)} 
                  className="bg-gray-900 text-white p-5 rounded-[24px] hover:bg-black transition-all shadow-xl active:scale-95"
                >
                    <MessageSquare size={22} />
                </button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-10">
        <div className="flex justify-between items-end">
          <div>
            <h3 className="text-3xl font-black italic text-gray-900 flex items-center gap-3">
              Ulasan Pembaca <span className="h-2 w-2 bg-primary rounded-full" />
            </h3>
            <p className="text-gray-400 text-sm mt-1">Apa kata mereka tentang karya ini?</p>
          </div>

          {hasPurchased && !showReviewForm && (
            <button 
              onClick={() => setShowReviewForm(true)}
              className="bg-primary/10 text-primary px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-primary hover:text-white transition-all shadow-sm"
            >
              <Edit3 size={16} /> Tulis Ulasan
            </button>
          )}
        </div>

        {showReviewForm && (
          <form onSubmit={handleReviewSubmit} className="bg-gray-900 p-8 rounded-[40px] text-white shadow-2xl animate-in zoom-in duration-300">
             <div className="flex justify-between items-center mb-6">
                <h4 className="text-xl font-black italic">{editingId ? 'Update Ulasan Anda' : 'Bagikan Pengalaman Anda'}</h4>
                <button type="button" onClick={() => { setShowReviewForm(false); setEditingId(null); }} className="text-gray-500 hover:text-white"><X /></button>
            </div>
            
            <div className="space-y-6">
              <div className="flex gap-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button 
                    key={star} 
                    type="button" 
                    onClick={() => setRating(star)}
                    className="hover:scale-125 transition-transform"
                  >
                    <Star size={32} fill={star <= rating ? "#FFC107" : "transparent"} className={star <= rating ? "text-[#FFC107]" : "text-gray-600"} />
                  </button>
                ))}
              </div>

              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
                placeholder="Ceritakan kesanmu terhadap buku ini..."
                className="w-full bg-white/5 border border-white/10 rounded-[24px] p-6 focus:outline-none focus:border-primary transition-all min-h-[140px] text-lg italic"
              />

              <button 
                type="submit"
                className="w-full bg-primary py-5 rounded-[24px] font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 hover:bg-blue-600 shadow-lg shadow-primary/20"
              >
                <Send size={18} /> {editingId ? 'Perbarui Ulasan' : 'Kirim Ulasan Sekarang'}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {!reviews.length ? (
            <div className="md:col-span-2 p-16 bg-gray-50 rounded-[40px] border-2 border-dashed border-gray-200 text-center">
              <p className="text-gray-400 font-black italic text-xl">Belum ada ulasan. Jadilah pembaca pertama yang mengulas!</p>
            </div>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="group bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm hover:shadow-xl transition-all relative">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary font-black text-xl italic shadow-inner">
                      {r.userName?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-black text-gray-900 italic">{r.userName}</p>
                      <div className="flex gap-0.5 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={14} fill={i < r.rating ? "#FFC107" : "#E5E7EB"} className={i < r.rating ? "text-[#FFC107]" : "text-gray-200"} />
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {user && r.userId === user.id && (
                    <button 
                      onClick={() => startEdit(r)}
                      className="p-2 bg-gray-50 text-gray-400 hover:text-primary rounded-xl transition-colors"
                    >
                      <Edit3 size={16} />
                    </button>
                  )}
                </div>

                <p className="text-gray-600 italic leading-relaxed text-lg">"{r.comment}"</p>
                
                <div className="mt-6 flex items-center gap-2 text-[10px] font-black text-gray-300 uppercase tracking-widest">
                  <Clock size={12} /> {new Date(r.createdAt).toLocaleDateString('id-ID', { day: 'long', month: 'long', year: 'numeric' })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default BookDetail;