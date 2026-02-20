import React from 'react';
import {
  Users,
  UserCheck,
  Package,
  ArrowRight,
  ShieldCheck,
  Activity
} from 'lucide-react';
import { useDashboard } from '@/src/contexts/Admin/DashboardContext';
import { Link } from 'react-router-dom';

interface StatProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: string;
  link: string;
}

const SuperAdminDashboard: React.FC = () => {
  const { data } = useDashboard();
  
  if (!data) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* HEADER: Dibuat lebih bold sesuai tema Arkana */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-100 pb-8">
        <div>
          <h1 className="text-5xl font-black italic tracking-tighter text-gray-900 uppercase">
            System <span className="text-primary">Overview</span>
          </h1>
          <p className="text-gray-400 font-bold text-sm uppercase tracking-[0.2em] mt-2">
            Superadmin Control Panel
          </p>
        </div>
        <div className="flex items-center gap-2 text-emerald-500 bg-emerald-50 px-4 py-2 rounded-full">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-black uppercase tracking-widest">System Online</span>
        </div>
      </div>

      {/* STATS: Pakai Grid yang lebih besar dan visual yang lebih kontras */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Stat
          icon={<Users size={28} />}
          label="Total Registered Users"
          value={data.totalUsers}
          color="text-blue-600 bg-blue-50"
          link="/admin/users"
        />
        <Stat
          icon={<UserCheck size={28} />}
          label="Active Users"
          value={data.activeUsers}
          color="text-emerald-600 bg-emerald-50"
          link="/admin/users"
        />
        <Stat
          icon={<Package size={28} />}
          label="Global Products"
          value={data.totalProducts}
          color="text-amber-600 bg-amber-50"
          link="/admin/categories"
        />
      </div>

      {/* ADDITIONAL INFO: Biar gak kosong, pakai layouting dari data yang ada */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-black rounded-[32px] p-10 text-white relative overflow-hidden group">
          <div className="relative z-10">
            <ShieldCheck className="text-primary mb-6" size={48} />
            <h2 className="text-3xl font-black italic uppercase leading-none mb-4">
              Security & <br />Management
            </h2>
            <p className="text-gray-400 text-sm font-medium max-w-xs mb-8">
              Gunakan hak akses Superadmin untuk mengelola kategori global dan memantau integritas data pengguna.
            </p>
            <div className="flex gap-4">
               <Link to="/admin/users" className="bg-white text-black px-6 py-3 rounded-xl text-xs font-black uppercase hover:scale-105 transition-transform">
                 Manage Users
               </Link>
            </div>
          </div>
          <Activity className="absolute -bottom-10 -right-10 text-white/5 rotate-12 group-hover:scale-110 transition-transform duration-700" size={240} />
        </div>

        <div className="bg-gray-50 rounded-[32px] p-10 border-2 border-dashed border-gray-200 flex flex-col justify-center items-center text-center">
          <div className="p-4 bg-white rounded-2xl shadow-sm mb-4">
            <Package className="text-gray-300" size={32} />
          </div>
          <h3 className="text-lg font-black italic uppercase text-gray-400">Inventory Monitoring</h3>
          <p className="text-gray-400 text-sm font-bold mt-1">
            {data.totalProducts} produk tercatat di sistem database saat ini.
          </p>
        </div>
      </div>
    </div>
  );
};

const Stat: React.FC<StatProps> = ({ icon, label, value, color, link }) => {
  return (
    <Link to={link} className="group bg-white p-8 rounded-[32px] border-2 border-gray-50 shadow-sm hover:border-primary transition-all hover:-translate-y-2">
      <div className="flex justify-between items-start">
        <div className={`p-4 rounded-2xl transition-transform group-hover:rotate-12 ${color}`}>
          {icon}
        </div>
        <ArrowRight className="text-gray-200 group-hover:text-primary transition-colors" size={20} />
      </div>
      <div className="mt-8">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">{label}</p>
        <h3 className="text-4xl font-black italic text-gray-900 tracking-tighter">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </h3>
      </div>
    </Link>
  );
};

export default SuperAdminDashboard;