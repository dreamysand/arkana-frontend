import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Minus, Plus, Trash2, ShoppingBag, ArrowLeft, 
  CheckCircle2, AlertCircle, ShoppingCart, CreditCard, Package 
} from 'lucide-react';

import { CartItem } from '@/src/types/cart';
import { cartService } from '@/src/services/cart.service';
import { useBook } from '@/src/contexts/BookContext';

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const { books } = useBook();

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  /* ================= CUSTOM TOAST ================= */
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const getImageUrl = (path: string | null) => {
    if (!path) return 'https://via.placeholder.com/150?text=No+Cover';
    const fileName = path.includes('/') ? path.split('/').pop() : path;
    return `http://localhost:8000/api/books/cover/${fileName}`;
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const res = await cartService.carts();
        const cartsArray = Array.isArray(res) ? res : (res as any)?.data || [];
        
        const allFlattenedItems = cartsArray.flatMap((cart: any) => 
          cart.cart_items.map((item: any) => ({
            ...item,
            checked: false 
          }))
        );

        setItems(allFlattenedItems);
      } catch (err) {
        showToast("Gagal memuat keranjang", "error");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const toggleCheck = (id: string | number) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const updateQty = async (id: string | number, delta: number) => {
    const targetItem = items.find(i => i.id === id);
    if (!targetItem) return;

    const latestStock = books[targetItem.book.id]?.stock ?? targetItem.book.stock;
    const newQty = Math.max(1, Math.min(targetItem.quantity + delta, latestStock));

    if (newQty === targetItem.quantity) return;

    try {
      await cartService.updateCartQuantity(id.toString(), newQty);
      setItems(prev => prev.map(item => item.id === id ? { ...item, quantity: newQty } : item));
      showToast("Jumlah diperbarui");
    } catch (err) {
      showToast("Gagal memperbarui jumlah", "error");
    }
  };

  const removeItem = async (id: string | number) => {
    try {
      await cartService.deleteBookFromCart(id.toString());
      setItems(prev => prev.filter(item => item.id !== id));
      showToast("Item dihapus dari keranjang");
    } catch (err) {
      showToast("Gagal menghapus item", "error");
    }
  };

  const checkedItems = useMemo(() => items.filter(i => i.checked), [items]);

  const total = useMemo(() => {
    return checkedItems.reduce((sum, i) => {
      const price = typeof i.book.price === 'string' ? parseFloat(i.book.price) : i.book.price;
      return sum + (price * i.quantity);
    }, 0);
  }, [checkedItems]);

  const checkout = async () => {
    if (checkedItems.length === 0) return showToast('Pilih item dulu!', 'error');
    try {
      await cartService.checkout(checkedItems);
      showToast("Checkout Berhasil!");
      navigate('/buyer/orders');
    } catch {
      showToast('Checkout gagal', 'error');
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-pulse">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-gray-400 font-black italic tracking-widest uppercase text-xs">Menyiapkan Rak Belanjamu...</p>
    </div>
  );

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-32 space-y-8 animate-in zoom-in duration-500">
        <div className="relative inline-block">
          <div className="absolute -inset-4 bg-primary/20 rounded-full blur-2xl animate-pulse"></div>
          <div className="relative bg-white w-32 h-32 rounded-full flex items-center justify-center mx-auto shadow-2xl border border-gray-50">
            <ShoppingBag size={56} className="text-gray-200" />
          </div>
        </div>
        <div className="space-y-3">
          <h2 className="text-4xl font-black italic tracking-tighter text-gray-900 uppercase">Keranjang Kosong</h2>
          <p className="text-gray-400 font-medium max-w-xs mx-auto">Sepertinya petualangan belanjamu belum dimulai. Cari buku impianmu sekarang!</p>
        </div>
        <button 
          onClick={() => navigate('/buyer/catalog')}
          className="bg-primary text-white px-12 py-5 rounded-[24px] font-black italic hover:shadow-2xl hover:shadow-primary/40 active:scale-95 transition-all uppercase tracking-widest text-sm"
        >
          Mulai Eksplorasi
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-12 animate-in fade-in duration-700">
      
      {/* TOAST NOTIF */}
      {toast && (
        <div className={`fixed top-10 right-10 z-[100] flex items-center gap-4 px-8 py-5 rounded-[25px] shadow-2xl border animate-in slide-in-from-right-20 duration-500 ${
          toast.type === 'success' ? 'bg-white border-green-100 text-green-800' : 'bg-white border-red-100 text-red-800'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 size={24} className="text-green-500" /> : <AlertCircle size={24} className="text-red-500" />}
          <p className="font-black italic text-sm tracking-tight">{toast.msg}</p>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-6xl font-black text-gray-900 tracking-tighter italic flex items-center gap-4 uppercase">
            My Cart <span className="w-3 h-3 bg-primary rounded-full animate-bounce"></span>
          </h1>
          <p className="text-gray-400 font-bold uppercase tracking-[0.3em] text-[10px]">Total {items.length} Karya Terpilih</p>
        </div>
        <button onClick={() => navigate('/buyer/catalog')} className="group flex items-center gap-3 text-primary font-black text-xs uppercase tracking-widest hover:translate-x-1 transition-all">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Katalog
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* LIST ITEMS */}
        <div className="lg:col-span-8 space-y-6">
          {items.map(item => {
            const bookId = item.book?.id;
            const stock = books[bookId]?.stock ?? item.book?.stock ?? 0;
            const isOutOfStock = stock === 0;

            return (
              <div
                key={item.id}
                className={`group relative flex flex-col sm:flex-row items-center gap-6 bg-white p-6 rounded-[40px] border transition-all duration-500 ${
                  item.checked ? 'border-primary/40 shadow-xl shadow-primary/5 bg-primary/[0.01]' : 'border-gray-100 shadow-sm hover:shadow-xl'
                }`}
              >
                {/* CHECKBOX */}
                <label className="relative cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => toggleCheck(item.id)}
                    disabled={isOutOfStock}
                    className="peer sr-only"
                  />
                  <div className={`w-8 h-8 rounded-2xl border-2 flex items-center justify-center transition-all ${
                    item.checked ? 'bg-primary border-primary rotate-12 scale-110' : 'bg-gray-50 border-gray-200'
                  }`}>
                    {item.checked && <CheckCircle2 size={16} className="text-white" />}
                  </div>
                </label>

                {/* COVER */}
                <div className="relative">
                  <img
                    src={getImageUrl(item.book?.cover_image)}
                    alt={item.book?.title}
                    className={`w-28 h-40 object-cover rounded-[25px] shadow-2xl transition-transform duration-500 group-hover:scale-105 ${isOutOfStock ? 'grayscale opacity-50' : ''}`}
                  />
                  {isOutOfStock && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-[25px]">
                      <span className="text-white font-black text-[10px] uppercase tracking-widest rotate-[-15deg]">Habis</span>
                    </div>
                  )}
                </div>

                {/* INFO */}
                <div className="flex-1 text-center sm:text-left min-w-0">
                  <h3 className="text-xl font-black text-gray-900 truncate italic tracking-tight uppercase">{item.book?.title}</h3>
                  <p className="text-primary font-black text-lg mt-1">
                    Rp {Number(item.book?.price || 0).toLocaleString('id-ID')}
                  </p>
                  <div className="flex items-center justify-center sm:justify-start gap-4 mt-3">
                    <span className="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      <Package size={12} /> Stok: {stock}
                    </span>
                  </div>
                </div>

                {/* ACTIONS */}
                <div className="flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-6 w-full sm:w-auto border-t sm:border-t-0 sm:border-l border-gray-100 pt-4 sm:pt-0 sm:pl-6">
                  <div className="flex items-center bg-gray-50 rounded-[20px] p-1.5 border border-gray-100">
                    <button
                      onClick={() => updateQty(item.id, -1)}
                      disabled={item.quantity <= 1 || isOutOfStock}
                      className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white hover:text-primary disabled:opacity-20 transition-all shadow-sm active:scale-90"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-10 text-center font-black text-lg italic">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.id, 1)}
                      disabled={item.quantity >= stock || isOutOfStock}
                      className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white hover:text-primary disabled:opacity-20 transition-all shadow-sm active:scale-90"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => removeItem(item.id)} 
                    className="p-4 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all active:scale-90"
                    title="Hapus Buku"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* SUMMARY PANEL */}
        <div className="lg:col-span-4">
          <div className="bg-gray-900 text-white p-10 rounded-[50px] sticky top-10 shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] border border-white/5 overflow-hidden">
            {/* Dekorasi BG */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl"></div>
            
            <h2 className="text-2xl font-black italic mb-10 flex items-center gap-3 uppercase tracking-tighter">
              Review Order <div className="h-1 flex-1 bg-white/10 rounded-full"></div>
            </h2>
            
            <div className="space-y-6 mb-10">
              <div className="flex justify-between items-center group">
                <span className="text-gray-400 font-bold text-xs uppercase tracking-widest">Karya Terpilih</span>
                <span className="font-black text-lg italic">{checkedItems.length} <span className="text-[10px] text-gray-500 uppercase not-italic">Item</span></span>
              </div>
              
              <div className="flex justify-between items-center group">
                <span className="text-gray-400 font-bold text-xs uppercase tracking-widest">Metode</span>
                <span className="flex items-center gap-2 font-black text-[10px] uppercase bg-white/5 px-3 py-1.5 rounded-full border border-white/10 tracking-widest">
                  <CreditCard size={12} className="text-primary" /> Automatic
                </span>
              </div>

              <div className="pt-6 border-t border-white/10 space-y-1">
                <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest">Total Bayar</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-white font-black text-4xl tracking-tighter italic">Rp {total.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>

            <button
              onClick={checkout}
              disabled={checkedItems.length === 0}
              className="group relative w-full bg-primary py-6 rounded-[25px] overflow-hidden font-black italic uppercase tracking-[0.2em] text-sm shadow-2xl shadow-primary/30 transition-all hover:translate-y-[-2px] active:translate-y-[1px] disabled:opacity-50 disabled:grayscale"
            >
              <div className="relative z-10 flex items-center justify-center gap-3">
                Checkout Now <ShoppingCart size={18} />
              </div>
              <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            </button>
            
            <p className="text-[9px] text-center text-gray-500 mt-6 uppercase tracking-[0.2em] font-black italic leading-loose">
              Terima kasih telah mendukung <br/> para penulis lokal
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;