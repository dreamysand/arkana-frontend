import React, { useMemo, useState } from 'react';
import { Search, Store, Mail, Calendar, ExternalLink } from 'lucide-react';
import { useUserManagement, AdminUser } from '@/src/contexts/Admin/UserManagementContext';

const SellerList: React.FC = () => {
  const { users, refresh } = useUserManagement();
  const [searchQuery, setSearchQuery] = useState('');

  // Filter khusus untuk role SELLER dan pencarian
  const sellers = useMemo(() => {
    return users.filter((u: AdminUser) => {
      const isSeller = u.role?.toUpperCase() === 'SELLER';
      const matchSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchQuery.toLowerCase());
      return isSeller && matchSearch;
    });
  }, [users, searchQuery]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black italic text-gray-900 tracking-tight">DAFTAR SELLER</h1>
          <p className="text-gray-400 font-medium text-sm">Direktori penjual yang terdaftar di sistem Arkana.</p>
        </div>
        
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={18} />
          <input 
            type="text"
            placeholder="Cari nama atau email toko..."
            className="pl-12 pr-6 py-3 border-2 border-gray-100 rounded-[20px] outline-none w-full md:w-80 focus:border-black transition-all bg-white shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* STATS SUMMARY (Optional) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-black p-6 rounded-[30px] text-white">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Total Seller</p>
          <h3 className="text-3xl font-black">{sellers.length} <span className="text-sm font-normal text-gray-400 italic">Toko</span></h3>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Info Toko</th>
                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Kontak</th>
                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Aktivitas Terakhir</th>
                <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-widest text-gray-400">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sellers.length > 0 ? sellers.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-black group-hover:text-white transition-all">
                        <Store size={20} />
                      </div>
                      <div>
                        <p className="font-black text-gray-900 leading-tight uppercase italic">{u.name}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">ID: #{u.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-2 text-sm font-bold text-gray-600">
                      <Mail size={14} className="text-gray-300" />
                      {u.email}
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-2 text-sm font-bold text-gray-600">
                      <Calendar size={14} className="text-gray-300" />
                      {u.lastLogin ? (
                        new Date(u.lastLogin).toLocaleDateString('id-ID', {
                          day: 'numeric', month: 'long', year: 'numeric'
                        })
                      ) : (
                        <span className="text-gray-300 italic font-medium">Belum aktif</span>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-black bg-green-100 text-green-600 border border-green-200 uppercase">
                      Active
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Store size={48} className="text-gray-100" />
                      <p className="text-gray-400 font-bold italic">Tidak ada seller yang ditemukan.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SellerList;