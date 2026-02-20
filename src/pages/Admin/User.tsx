import React, { useState, useMemo } from 'react';
import { Trash, Edit, Plus, Search, X, Users, CheckCircle2, AlertCircle, Clock, Lock } from 'lucide-react';
import { useUserManagement, AdminUser } from '@/src/contexts/Admin/UserManagementContext';
import { superadminService } from '@/src/services/superadmin.service';
import { useAuth } from '@/src/contexts/AuthContext';

const SuperAdminUser: React.FC = () => {
  const { users, role, setRole, refresh } = useUserManagement();
  const { user: currentUser } = useAuth();
  
  const [form, setForm] = useState<any>({
    name: '',
    email: '',
    password: '',
    passwordConfirmation: ''
  });
  
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{show: boolean, msg: string, type: 'success' | 'error'} | null>(null);

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // LOGIKA DISABLE DELETE (Login < 7 hari atau host)
  const canDelete = (u: AdminUser) => {
    if (u.id === currentUser?.id) return false;
    if (!u.lastLogin) return false;
    const lastLoginDate = new Date(u.lastLogin).getTime();
    const oneWeekAgo = new Date().getTime() - (7 * 24 * 60 * 60 * 1000);
    return lastLoginDate < oneWeekAgo;
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u: AdminUser) => {
      const matchRole = u.role?.toUpperCase() === role.toUpperCase();
      const matchSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchQuery.toLowerCase());
      return matchRole && matchSearch;
    });
  }, [users, role, searchQuery]);

  const submit = async () => {
    if (!form.name || !form.email) return;
    
    // Validasi password hanya saat tambah seller baru
    if (!editing && (!form.password || form.password !== form.passwordConfirmation)) {
      showToast('Password tidak cocok atau kosong', 'error');
      return;
    }

    setLoading(true);
    try {
      if (editing) {
        // Saat edit hanya kirim name & email
        await superadminService.updateSeller(editing.id, { 
          name: form.name, 
          email: form.email 
        });
        showToast('Data user diperbarui', 'success');
      } else {
        await superadminService.addSeller(form);
        showToast('Seller baru ditambahkan', 'success');
      }
      resetForm();
      await refresh(); 
    } catch (error) {
      showToast('Gagal memproses data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({ name: '', email: '', password: '', password_confirmation: '' });
    setEditing(null);
  };

  const handleEditClick = (u: AdminUser) => {
    setEditing(u);
    setForm({ 
      name: u.name, 
      email: u.email, 
      password: '********', // Placeholder visual
      password_confirmation: '********' 
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-20">
      {/* TOAST */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border animate-in slide-in-from-right ${
          toast.type === 'success' ? 'bg-white border-emerald-100 text-emerald-600' : 'bg-white border-red-100 text-red-600'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="text-sm font-black uppercase tracking-tight">{toast.msg}</span>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-black text-white rounded-[24px]">
            <Users size={32} />
          </div>
          <div>
            <h1 className="text-4xl font-black italic tracking-tighter uppercase leading-none">Access <span className="text-primary text-outline">Registry</span></h1>
            <p className="text-gray-400 font-bold text-[10px] uppercase tracking-[0.3em] mt-1">Rule: Password modification locked during edit</p>
          </div>
        </div>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text"
            placeholder="Search identity..."
            className="pl-12 pr-6 py-4 bg-gray-50 border-2 border-transparent rounded-2xl outline-none w-80 focus:bg-white focus:border-primary transition-all font-bold text-sm shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* ROLE TABS */}
      <div className="flex gap-2 p-1.5 bg-gray-100 w-fit rounded-[20px]">
        {['SELLER', 'BUYER'].map(r => (
          <button
            key={r}
            onClick={() => { setRole(r as any); resetForm(); }}
            className={`px-10 py-3 rounded-[16px] text-xs font-black uppercase tracking-widest transition-all ${
              role === r ? 'bg-white shadow-xl text-black' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* FORM SECTION (Only for Sellers) */}
      {role === 'SELLER' && (
        <div className="bg-white p-8 rounded-[32px] border-2 border-gray-50 shadow-sm max-w-4xl space-y-8">
          <div className="flex items-center gap-2">
             <div className={`h-3 w-3 rounded-full ${editing ? 'bg-blue-500 animate-pulse' : 'bg-primary'}`} />
             <h2 className="font-black italic uppercase text-xl">{editing ? 'Edit Member Authority' : 'Provision New Seller'}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {/* Identity Info */}
            <div className="space-y-4 border-r border-gray-50 pr-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                <input
                  placeholder="Full Name"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-gray-50 border-2 border-transparent px-5 py-3 rounded-xl outline-none focus:border-black focus:bg-white transition-all font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Email Address</label>
                <input
                  placeholder="Email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-gray-50 border-2 border-transparent px-5 py-3 rounded-xl outline-none focus:border-black focus:bg-white transition-all font-bold"
                />
              </div>
            </div>

            {/* Password Info (Disabled during Edit) */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1 flex items-center gap-2">
                  Access Key {editing && <Lock size={10} className="text-amber-500" />}
                </label>
                <input
                  type="password"
                  placeholder="Password"
                  disabled={!!editing}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className={`w-full border-2 px-5 py-3 rounded-xl outline-none transition-all font-bold ${
                    editing ? 'bg-gray-100 border-gray-100 text-gray-400 cursor-not-allowed' : 'bg-gray-50 border-transparent focus:border-black focus:bg-white'
                  }`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1 flex items-center gap-2">
                  Verify Key {editing && <Lock size={10} className="text-amber-500" />}
                </label>
                <input
                  type="password"
                  placeholder="Confirm Password"
                  disabled={!!editing}
                  value={form.password_confirmation}
                  onChange={e => setForm({ ...form, password_confirmation: e.target.value })}
                  className={`w-full border-2 px-5 py-3 rounded-xl outline-none transition-all font-bold ${
                    editing ? 'bg-gray-100 border-gray-100 text-gray-400 cursor-not-allowed' : 'bg-gray-50 border-transparent focus:border-black focus:bg-white'
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-50">
            <button 
              onClick={submit} 
              disabled={loading} 
              className="flex items-center gap-3 bg-black text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] hover:bg-primary transition-all disabled:opacity-50 shadow-xl"
            >
              {loading ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : (editing ? <Edit size={16} /> : <Plus size={16} />)}
              {editing ? 'Update Registry' : 'Initialize Access'}
            </button>
            {editing && (
              <button onClick={resetForm} className="px-10 py-4 bg-gray-100 text-gray-400 font-black uppercase text-[10px] rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all">
                Cancel
              </button>
            )}
          </div>
        </div>
      )}

      {/* TABLE SECTION */}
      <div className="bg-white rounded-[32px] border-2 border-gray-50 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50/50">
              <th className="p-6 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">User Identity</th>
              <th className="p-6 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Activity Status</th>
              {role === 'SELLER' && <th className="p-6 text-center text-[10px] font-black uppercase tracking-widest text-gray-400">Security Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 font-bold">
            {filteredUsers.length > 0 ? filteredUsers.map(u => {
              const allowedToDelete = canDelete(u);
              const isSelf = u.id === currentUser?.id;

              return (
                <tr key={u.id} className="group hover:bg-gray-50/50 transition-colors">
                  <td className="p-6">
                    <div>
                      <div className="text-gray-900 flex items-center gap-2">
                        {u.name}
                        {isSelf && <span className="bg-primary/10 text-primary text-[8px] px-2 py-0.5 rounded-full uppercase tracking-widest italic">Host</span>}
                      </div>
                      <div className="text-[10px] text-gray-400 font-medium lowercase tracking-normal">{u.email}</div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-2">
                      <div className={`h-1.5 w-1.5 rounded-full ${u.lastLogin ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                      <span className="text-xs uppercase">
                        {u.lastLogin ? `Seen: ${new Date(u.lastLogin).toLocaleDateString('id-ID')}` : 'Active / New'}
                      </span>
                    </div>
                  </td>
                  {role === 'SELLER' && (
                    <td className="p-6">
                      <div className="flex gap-2 justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEditClick(u)} 
                                className="p-3 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-xl transition-all">
                          <Edit size={16}/>
                        </button>
                        <button 
                          onClick={() => remove(u)} 
                          disabled={!allowedToDelete}
                          className={`p-3 rounded-xl transition-all ${
                            allowedToDelete 
                            ? 'bg-red-50 text-red-500 hover:bg-red-600 hover:text-white' 
                            : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                          }`}
                        >
                          {!allowedToDelete ? <Clock size={16} /> : <Trash size={16} />}
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            }) : (
              <tr><td colSpan={4} className="p-20 text-center text-gray-400 uppercase text-xs font-black">Registry Empty</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SuperAdminUser;