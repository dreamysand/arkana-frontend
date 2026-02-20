import React from 'react';
import { DollarSign, BookOpen, Package, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useDashboard } from '@/src/contexts/Seller/DashboardContext';

const SellerDashboard: React.FC = () => {
  const { data } = useDashboard();

  if (!data) return <p>Loading...</p>;

  // --- FUNGSI FORMAT TANGGAL ---
  const formatXAxis = (tickItem: string) => {
    try {
      const date = new Date(tickItem);
      return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    } catch (e) {
      return tickItem;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="space-y-8 p-6 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div>
        <h1 className="text-4xl font-black text-gray-900 tracking-tight">DASHBOARD</h1>
        <p className="text-gray-500 font-medium">Ringkasan performa tokomu di Arkana</p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Stat 
          icon={<DollarSign className="text-green-600" />} 
          label="Pendapatan" 
          value={formatCurrency(data.revenue)} 
          color="border-green-100"
        />
        <Stat 
          icon={<BookOpen className="text-blue-600" />} 
          label="Buku Terjual" 
          value={`${data.sold_books} Eks`} 
          color="border-blue-100"
        />
        <Stat 
          icon={<Package className="text-orange-600" />} 
          label="Pesanan Baru" 
          value={data.new_orders} 
          color="border-orange-100"
        />
        <Stat 
          icon={<TrendingUp className="text-purple-600" />} 
          label="Kepuasan" 
          value={`${data.satisfaction}/5`} 
          color="border-purple-100"
        />
      </div>

      {/* CHART SECTION */}
      <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-black uppercase tracking-tight">Statistik Penjualan (Unit)</h2>
          <span className="text-xs font-bold bg-green-100 text-green-700 px-3 py-1 rounded-full">
            7 Hari Terakhir
          </span>
        </div>
        
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.chart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis 
                dataKey="label" 
                tickFormatter={formatXAxis} 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 600 }}
                dy={10}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 600 }}
              />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ 
                  borderRadius: '16px', 
                  border: 'none', 
                  boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                  fontWeight: 'bold' 
                }}
                labelFormatter={formatXAxis}
              />
              {/* WARNA CHART: Hijau Emerald dengan radius melengkung di atas */}
              <Bar 
                dataKey="value" 
                fill="#10b981" 
                radius={[8, 8, 0, 0]} 
                barSize={40} 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const Stat: React.FC<{ icon: React.ReactNode; label: string; value: string | number; color: string }> = ({
  icon,
  label,
  value,
  color
}) => {
  return (
    <div className={`bg-white p-6 rounded-[28px] border-2 ${color} shadow-sm hover:shadow-md transition-all space-y-3`}>
      <div className="p-3 bg-gray-50 w-fit rounded-2xl">{icon}</div>
      <div>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</p>
        <h3 className="text-2xl font-black text-gray-900">{value}</h3>
      </div>
    </div>
  );
};

export default SellerDashboard;