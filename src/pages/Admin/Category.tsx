import React, { useState, useEffect } from 'react';
import { Plus, Trash, Edit, X, CheckCircle2, AlertCircle, Layers } from 'lucide-react';
import { useCategory, Category } from '@/src/contexts/CategoryContext';
import { categoryService } from '@/src/services/category.service';

const SuperAdminCategory: React.FC = () => {
  const { categories, refresh } = useCategory();
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<Category | null>(null);
  const [loading, setLoading] = useState(false);
  
  // State untuk Custom Alert/Toast
  const [toast, setToast] = useState<{show: boolean, msg: string, type: 'success' | 'error'} | null>(null);

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const resetForm = () => {
    setName('');
    setEditing(null);
  };

  const submit = async () => {
    if (!name) return;
    setLoading(true);

    try {
      if (editing) {
        await categoryService.update(editing.id, name);
        showToast('Kategori berhasil diperbarui', 'success');
      } else {
        await categoryService.add(name);
        showToast('Kategori baru ditambahkan', 'success');
      }
      resetForm();
      refresh(); // Pastikan list terupdate
    } catch (error) {
      showToast('Gagal memproses permintaan', 'error');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: string) => {
    if (window.confirm('Hapus kategori ini? Semua produk di dalamnya akan kehilangan kategori.')) {
      try {
        await categoryService.delete(id);
        showToast('Kategori telah dihapus', 'success');
        refresh();
      } catch (error) {
        showToast('Gagal menghapus kategori', 'error');
      }
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-20">
      
      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border animate-in slide-in-from-right duration-300 ${
          toast.type === 'success' ? 'bg-white border-emerald-100 text-emerald-600' : 'bg-white border-red-100 text-red-600'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="text-sm font-black uppercase tracking-tight">{toast.msg}</span>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3 text-primary">
          <Layers size={32} />
          <h1 className="text-4xl font-black italic tracking-tighter uppercase">Category <span className="text-black text-outline">Vault</span></h1>
        </div>
        <p className="text-gray-400 font-bold text-xs uppercase tracking-[0.2em]">Strukturisasi produk global platform</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* FORM SIDE (STUCK ON SCROLL) */}
        <div className="lg:col-span-4 sticky top-6">
          <div className="bg-white p-8 rounded-[32px] border-2 border-gray-100 shadow-sm space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-black italic uppercase tracking-tight text-gray-900">
                {editing ? 'Modify Mode' : 'New Archive'}
              </h2>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                {editing ? 'Perbarui data kategori yang sudah ada' : 'Input kategori produk baru ke sistem'}
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Category Name</label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. ELECTRONICS"
                  className="w-full bg-gray-50 border-2 border-gray-50 rounded-2xl px-5 py-4 outline-none focus:border-primary focus:bg-white transition-all font-bold text-sm"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={submit}
                  disabled={loading || !name}
                  className="flex-1 flex items-center justify-center gap-2 bg-black text-white px-6 py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] hover:bg-primary transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    editing ? <Edit size={16} /> : <Plus size={16} />
                  )}
                  {editing ? 'Update' : 'Deploy'}
                </button>

                {editing && (
                  <button
                    onClick={resetForm}
                    className="flex items-center justify-center bg-gray-100 text-gray-400 p-4 rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* LIST SIDE */}
        <div className="lg:col-span-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map(cat => (
              <div
                key={cat.id}
                className={`group bg-white p-6 rounded-[28px] border-2 transition-all flex justify-between items-center ${
                  editing?.id === cat.id ? 'border-primary bg-primary/5' : 'border-gray-50 hover:border-gray-200'
                }`}
              >
                <div className="space-y-1">
                  <h3 className="font-black italic uppercase tracking-tight text-lg leading-tight group-hover:text-primary transition-colors">
                    {cat.category}
                  </h3>
                  <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-tighter">
                    <span className="bg-gray-100 px-2 py-0.5 rounded-md">{cat.products_count ?? 0} Products</span>
                    <span>•</span>
                    <span>System Category</span>
                  </div>
                </div>

                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      setEditing(cat);
                      setName(cat.category);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="p-3 bg-gray-50 text-gray-400 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => remove(cat.id)}
                    className="p-3 bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all"
                  >
                    <Trash size={16} />
                  </button>
                </div>
              </div>
            ))}

            {categories.length === 0 && (
              <div className="col-span-full py-20 text-center border-2 border-dashed border-gray-100 rounded-[40px]">
                <Layers className="mx-auto text-gray-200 mb-4" size={48} />
                <p className="text-gray-400 font-black uppercase text-xs tracking-widest">No Categories Found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminCategory;