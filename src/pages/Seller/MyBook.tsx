import React, { useEffect, useState } from 'react';
import { useBook } from '@/src/contexts/BookContext';
import { bookService } from '@/src/services/book.service';
import { useCategory } from '@/src/contexts/CategoryContext';
import { Book } from '@/src/types';
import { X, Edit, Plus, ImageIcon, Layers, Wallet, TrendingUp, Trash2, CheckCircle2, AlertCircle, Info } from 'lucide-react';

// --- CUSTOM ALERT COMPONENT ---
const Toast = ({ message, type, onClose }: { message: string, type: 'success' | 'error', onClose: () => void }) => (
  <div className={`fixed bottom-10 right-10 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl animate-in slide-in-from-right duration-300 ${type === 'success' ? 'bg-black text-white' : 'bg-red-600 text-white'}`}>
    {type === 'success' ? <CheckCircle2 className="text-green-400" /> : <AlertCircle />}
    <p className="font-bold text-sm tracking-wide">{message}</p>
    <button onClick={onClose} className="ml-4 opacity-50 hover:opacity-100"><X size={16}/></button>
  </div>
);

const MyBook: React.FC = () => {
  const { books, loadSellerBooks } = useBook();
  const { categories } = useCategory();

  const [form, setForm] = useState<any>({});
  const [editing, setEditing] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    if (user?.id) {
      loadSellerBooks(user.id).finally(() => setLoading(false));
    }
  }, []);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const bookList: Book[] = Object.values(books);

  const getImageUrl = (path: string | null) => {
    if (!path) return 'https://via.placeholder.com/150';
    const fileName = path.includes('/') ? path.split('/').pop() : path;
    return `http://localhost:8000/api/books/cover/${fileName}`;
  };

  const resetForm = () => {
    setForm({});
    setEditing(null);
  };

  const submit = async () => {
    if (!form.title || !form.price || !form.fund) {
      showToast("Judul, Harga, dan Modal wajib diisi!", "error");
      return;
    }

    const fd = new FormData();
    Object.keys(form).forEach(key => {
      if (form[key] !== undefined && form[key] !== null) {
        fd.append(key, form[key]);
      }
    });

    try {
      if (editing) {
        await bookService.updateBook(editing.id, fd);
        showToast("Buku berhasil diperbarui!");
      } else {
        await bookService.addBook(fd);
        showToast("Buku baru berhasil diterbitkan!");
      }
      resetForm();
      if (user?.id) loadSellerBooks(user.id);
    } catch (error) {
      showToast("Gagal menyimpan data ke server", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Yakin ingin menghapus karya ini dari rak?")) {
      try {
        await bookService.delete(id);
        showToast("Buku telah dihapus");
        if (user?.id) loadSellerBooks(user.id);
      } catch (err) {
        showToast("Gagal menghapus buku", "error");
      }
    }
  };

  const handleEdit = (book: Book) => {
    setEditing(book);
    setForm({
      category_id: book.category_id,
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      price: book.price,
      stock: book.stock,
      description: book.description,
      fund: (book as any).fund || 0,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) return (
    <div className="flex flex-col justify-center items-center h-screen bg-gray-50">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
      <p className="font-black text-xs uppercase tracking-[0.3em] text-gray-400">Organizing Library...</p>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-[#fcfcfc] p-4 md:p-8 pb-24">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="max-w-6xl mx-auto space-y-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-2">Inventory Management</p>
            <h1 className="text-5xl font-black text-gray-900 tracking-tighter italic uppercase">
              My <span className="text-primary" style={{ WebkitTextStroke: '1px #16a34a', color: 'transparent' }}>Shelves</span>
            </h1>
          </div>
          <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-6">
            <div className="text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Total Items</p>
              <p className="font-black text-lg">{bookList.length}</p>
            </div>
            <div className="w-px h-8 bg-gray-100" />
            <div className="text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Status</p>
              <p className="font-black text-lg text-green-500 italic">LIVE</p>
            </div>
          </div>
        </header>

        {/* --- FORM SECTION --- */}
        <div className="bg-white p-8 rounded-[40px] shadow-xl shadow-gray-200/50 border border-gray-100 space-y-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none"><Layers size={150} /></div>

          <h2 className="font-black text-2xl flex items-center gap-3 text-gray-800 italic uppercase">
            {editing ? <Edit className="text-blue-500" /> : <Plus className="text-primary" />}
            {editing ? 'Modify Book' : 'Draft New Masterpiece'}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-gray-400 ml-1 tracking-widest uppercase">Category</label>
                <select 
                  className="border-2 border-gray-50 p-4 rounded-2xl outline-none focus:border-primary/20 focus:ring-4 focus:ring-primary/5 transition-all bg-gray-50 font-bold text-sm cursor-pointer"
                  value={form.category_id || ''}
                  onChange={e => setForm({...form, category_id: e.target.value})}
                >
                  <option value="">Pilih Kategori</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.category}</option>)}
                </select>
            </div>

            <div className="md:col-span-2 flex flex-col gap-2">
                <label className="text-[10px] font-black text-gray-400 ml-1 tracking-widest uppercase">Book Title</label>
                <input
                  className="border-2 border-gray-50 p-4 rounded-2xl outline-none focus:border-primary/20 focus:ring-4 focus:ring-primary/5 transition-all font-bold"
                  placeholder="Masukkan judul buku yang menarik..."
                  value={form.title || ''}
                  onChange={e => setForm({...form, title: e.target.value})}
                />
            </div>

            <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-gray-400 ml-1 tracking-widest uppercase">Author</label>
                <input
                  className="border-2 border-gray-50 p-4 rounded-2xl outline-none focus:border-primary/20 focus:ring-4 focus:ring-primary/5 transition-all font-bold"
                  placeholder="Nama Penulis"
                  value={form.author || ''}
                  onChange={e => setForm({...form, author: e.target.value})}
                />
            </div>

            <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-gray-400 ml-1 tracking-widest uppercase">ISBN Number</label>
                <input
                  className="border-2 border-gray-50 p-4 rounded-2xl outline-none focus:border-primary/20 focus:ring-4 focus:ring-primary/5 transition-all font-bold"
                  placeholder="Contoh: 978-3-16..."
                  value={form.isbn || ''}
                  onChange={e => setForm({...form, isbn: e.target.value})}
                />
            </div>

            <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-gray-400 ml-1 tracking-widest uppercase">Available Stock</label>
                <input
                  type="number"
                  className="border-2 border-gray-50 p-4 rounded-2xl outline-none focus:border-primary/20 focus:ring-4 focus:ring-primary/5 transition-all font-bold"
                  placeholder="0"
                  value={form.stock || ''}
                  onChange={e => setForm({...form, stock: e.target.value})}
                />
            </div>

            <div className="flex flex-col gap-2 bg-gray-50 p-4 rounded-3xl border border-gray-100">
                <label className="text-[10px] font-black text-primary ml-1 tracking-widest uppercase flex items-center gap-2"><Wallet size={12}/> Modal (Fund)</label>
                <input
                  type="number"
                  className="bg-transparent border-b-2 border-gray-200 py-2 outline-none focus:border-primary transition-all font-black text-lg"
                  placeholder="Rp 0"
                  value={form.fund || ''}
                  onChange={e => setForm({...form, fund: e.target.value})}
                />
            </div>

            <div className="md:col-span-2 flex flex-col gap-2 bg-primary/5 p-4 rounded-3xl border border-primary/10">
                <label className="text-[10px] font-black text-primary ml-1 tracking-widest uppercase flex items-center gap-2"><TrendingUp size={12}/> Selling Price (IDR)</label>
                <input
                  type="number"
                  className="bg-transparent border-b-2 border-primary/20 py-2 outline-none focus:border-primary transition-all font-black text-2xl text-primary"
                  placeholder="Rp 0"
                  value={form.price || ''}
                  onChange={e => setForm({...form, price: e.target.value})}
                />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-black text-gray-400 ml-1 tracking-widest uppercase">Synopsis</label>
            <textarea
                className="border-2 border-gray-50 p-6 rounded-[32px] outline-none w-full h-32 focus:border-primary/20 focus:ring-4 focus:ring-primary/5 transition-all resize-none font-medium text-gray-600"
                placeholder="Deskripsikan buku ini agar pembeli tertarik..."
                value={form.description || ''}
                onChange={e => setForm({...form, description: e.target.value})}
            />
          </div>

          <div className="p-6 bg-gray-50 rounded-[32px] border-2 border-dashed border-gray-200 group hover:border-primary/40 transition-all">
            <label className="text-xs font-black text-gray-500 block mb-4 uppercase tracking-widest">Cover Visual</label>
            <div className="flex items-center gap-6">
                <input
                  type="file"
                  className="flex-1 text-xs text-gray-400 file:mr-6 file:py-3 file:px-8 file:rounded-2xl file:border-0 file:text-xs file:font-black file:uppercase file:bg-black file:text-white hover:file:bg-primary cursor-pointer transition-all"
                  onChange={e => setForm({ ...form, cover_image: e.target.files?.[0] })}
                />
                {editing && editing.cover_image && (
                    <div className="relative group-hover:scale-110 transition-transform">
                      <img src={getImageUrl(editing.cover_image)} alt="Current" className="h-20 w-16 object-cover rounded-xl shadow-lg border-2 border-white" />
                      <div className="absolute -top-2 -right-2 bg-blue-500 text-white p-1 rounded-full shadow-md"><Info size={10}/></div>
                    </div>
                )}
            </div>
          </div>

          <div className="flex gap-4">
            <button onClick={submit} className="flex-1 px-8 py-5 bg-black text-white rounded-[24px] font-black uppercase tracking-widest hover:bg-primary hover:shadow-2xl hover:shadow-primary/40 transition-all active:scale-[0.98] flex items-center justify-center gap-3">
              {editing ? <CheckCircle2 size={20}/> : <Plus size={20}/>}
              {editing ? 'Apply Changes' : 'Publish Book'}
            </button>
            {editing && (
              <button onClick={resetForm} className="px-8 py-5 bg-gray-100 text-gray-500 rounded-[24px] font-black uppercase tracking-widest hover:bg-red-50 hover:text-red-500 transition-all flex items-center gap-2">
                <X size={20}/> Cancel
              </button>
            )}
          </div>
        </div>

        {/* --- LIST SECTION --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bookList.length === 0 ? (
            <div className="col-span-full bg-white rounded-[40px] py-32 text-center border-2 border-dashed border-gray-100 flex flex-col items-center justify-center">
                <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                  <ImageIcon size={40} className="text-gray-200" />
                </div>
                <p className="text-gray-400 font-black uppercase tracking-widest text-sm">Your Library is Empty</p>
                <p className="text-gray-300 text-xs mt-2 italic font-medium">Start by adding your first book above.</p>
            </div>
          ) : (
            bookList.map(book => (
              <div key={book.id} onClick={() => setSelectedBook(book)} className="group bg-white p-5 rounded-[35px] shadow-sm border border-gray-50 hover:shadow-2xl hover:shadow-gray-200/50 transition-all cursor-pointer relative flex flex-col">
                <div className="relative aspect-[3/4] mb-5 overflow-hidden rounded-[25px]">
                  <img src={getImageUrl(book.cover_image)} alt={book.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150' }} />
                  <div className="absolute top-4 right-4 flex flex-col gap-2 translate-x-12 group-hover:translate-x-0 transition-transform duration-500">
                    <button onClick={(e) => { e.stopPropagation(); handleEdit(book); }} className="p-3 bg-white/90 backdrop-blur-md text-blue-600 rounded-2xl shadow-lg hover:bg-blue-600 hover:text-white transition-all"><Edit size={18}/></button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(book.id); }} className="p-3 bg-white/90 backdrop-blur-md text-red-500 rounded-2xl shadow-lg hover:bg-red-500 hover:text-white transition-all"><Trash2 size={18}/></button>
                  </div>
                </div>
                <div className="px-2 space-y-1">
                  <h3 className="font-black text-lg line-clamp-1 text-gray-800 uppercase italic leading-none">{book.title}</h3>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">{book.author}</p>
                  <div className="pt-4 flex justify-between items-end">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black text-gray-300 uppercase">Settlement</span>
                      <span className="text-xl font-black text-primary italic">Rp {Number(book.price).toLocaleString()}</span>
                    </div>
                    <div className="px-3 py-1 bg-gray-50 rounded-full text-[10px] font-black text-gray-400 border border-gray-100">STOK: {book.stock}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* --- MODAL DETAIL BUKU --- */}
      {selectedBook && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-6">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xl animate-in fade-in duration-500" onClick={() => setSelectedBook(null)} />
          <div className="bg-white w-full max-w-4xl rounded-[50px] overflow-hidden shadow-2xl relative z-10 animate-in zoom-in-95 duration-300 flex flex-col md:flex-row max-h-[90vh]">
            <button onClick={() => setSelectedBook(null)} className="absolute top-8 right-8 p-3 bg-gray-100 hover:bg-black hover:text-white rounded-full transition-all z-20"><X size={20} /></button>
            <div className="w-full md:w-[45%] bg-gray-100 p-12 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-10 font-black text-9xl text-black break-all select-none leading-none">{selectedBook.title}</div>
              <img src={getImageUrl(selectedBook.cover_image)} alt={selectedBook.title} className="w-full aspect-[3/4.5] object-cover rounded-[30px] shadow-2xl relative z-10 transform -rotate-1 hover:rotate-0 transition-transform duration-500" />
            </div>
            <div className="w-full md:w-[55%] p-10 md:p-16 overflow-y-auto flex flex-col">
              <div className="flex-1 space-y-8">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-4 py-1.5 bg-primary text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em]">Book Master</span>
                    <span className="text-gray-300 font-bold text-xs">/ ISBN {selectedBook.isbn || 'N/A'}</span>
                  </div>
                  <h2 className="text-5xl font-black text-gray-900 leading-[0.9] italic uppercase tracking-tighter mb-2">{selectedBook.title}</h2>
                  <p className="text-xl text-gray-400 font-black italic uppercase">{selectedBook.author}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-6 bg-gray-50 rounded-[30px] border border-gray-100">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Store Stock</p>
                    <p className="text-2xl font-black text-gray-800">{selectedBook.stock} <span className="text-xs italic opacity-30 tracking-normal">Units</span></p>
                  </div>
                  <div className="p-6 bg-gray-50 rounded-[30px] border border-gray-100">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Production Modal</p>
                    <p className="text-2xl font-black text-gray-800 italic">Rp {Number((selectedBook as any).fund || 0).toLocaleString()}</p>
                  </div>
                </div>

                {/* FIXED: Ganti <p> pembungkus div dekorasi menjadi <div> untuk menghindari hydration error */}
                <div>
                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <div className="w-10 h-[2px] bg-primary" /> Story Synopsis
                  </div>
                  <p className="text-gray-500 leading-relaxed font-medium text-sm">
                    {selectedBook.description || 'No detailed synopsis available for this title.'}
                  </p>
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-gray-300 uppercase mb-1 tracking-[0.2em]">Settlement Price</p>
                  <span className="text-4xl font-black text-primary italic tracking-tighter">Rp {Number(selectedBook.price).toLocaleString()}</span>
                </div>
                <button onClick={() => { handleEdit(selectedBook); setSelectedBook(null); }} className="px-8 py-5 bg-black text-white rounded-[24px] font-black uppercase tracking-widest hover:bg-primary transition-all flex items-center gap-3 shadow-xl">
                  <Edit size={20} /> Edit Info
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBook;