import React, { useState } from 'react';
import { FileSpreadsheet, Loader2, FileText, Layers, TrendingUp } from 'lucide-react';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid
} from 'recharts';
import { useSellerReport } from '@/src/contexts/Seller/SellerReportContext';

type ReportType = 'day' | 'month' | 'year';

const SellerReport: React.FC = () => {
  const { data, type, setType } = useSellerReport();
  const [isExporting, setIsExporting] = useState<'excel' | 'pdf' | null>(null);

  const formatIDR = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const exportExcel = async () => {
    if (!data || data.length === 0) return;
    setIsExporting('excel');

    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Laporan Penjualan');

      worksheet.columns = [
        { header: 'ID ORDER', key: 'id', width: 20 },
        { header: 'JUDUL BUKU', key: 'title', width: 45 },
        { header: 'QTY', key: 'qty', width: 10 },
        { header: 'TOTAL PENDAPATAN', key: 'total', width: 25 },
        { header: 'TANGGAL', key: 'date', width: 20 },
      ];

      worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
      worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '16A34A' } };

      data.forEach(item => {
        worksheet.addRow({
          id: `ID-${item.order_id}`,
          title: item.book_title,
          qty: item.quantity,
          total: item.total_price,
          date: item.date
        });
      });

      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `Laporan_Arkana_${type.toUpperCase()}.xlsx`);
    } catch (error) {
      console.error(error);
    } finally {
      setIsExporting(null);
    }
  };

  const exportPDF = async () => {
    if (!data || data.length === 0) return;
    setIsExporting('pdf');

    try {
      const element = document.getElementById('full-report');
      if (!element) return;

      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Laporan_Lengkap_Arkana.pdf`);
    } catch (error) {
      console.error(error);
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500 pb-20">
      
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div>
          <h1 className="text-5xl font-black italic uppercase tracking-tighter">
            Sales <span className="text-green-600">Report</span>
          </h1>
          <div className="flex items-center gap-2 mt-2 text-gray-400">
            <Layers size={14} />
            <p className="font-bold text-[10px] uppercase tracking-[0.3em]">Arkana Executive Analytics</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex bg-gray-100 p-1.5 rounded-2xl border border-gray-200">
            {(['day', 'month', 'year'] as ReportType[]).map(t => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${
                  type === t ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button onClick={exportExcel} disabled={!!isExporting} className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm">
              {isExporting === 'excel' ? <Loader2 className="animate-spin" size={20} /> : <FileSpreadsheet size={20} />}
            </button>
            <button onClick={exportPDF} disabled={!!isExporting} className="flex items-center gap-3 bg-black text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl">
              {isExporting === 'pdf' ? <Loader2 className="animate-spin" size={18} /> : <FileText size={18} />}
              Export PDF
            </button>
          </div>
        </div>
      </div>

      <div id="full-report" className="space-y-10 bg-white">
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 bg-gray-50 rounded-[32px] border-2 border-transparent">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Revenue</p>
            <h3 className="text-3xl font-black italic mt-1">{formatIDR(data?.reduce((acc: number, curr: any) => acc + curr.total_price, 0) || 0)}</h3>
          </div>
          <div className="p-8 bg-gray-50 rounded-[32px]">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Books Sold</p>
            <h3 className="text-3xl font-black italic mt-1">{data?.reduce((acc: number, curr: any) => acc + curr.quantity, 0) || 0} Units</h3>
          </div>
          <div className="p-8 bg-black text-white rounded-[32px]">
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Active Filter</p>
            <h3 className="text-3xl font-black italic mt-1 uppercase text-white">{type} REPORT</h3>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="flex items-center gap-3 font-black uppercase italic text-xl tracking-tight">
            <div className="w-8 h-[2px] bg-green-500" /> Transaction Registry
          </h2>
          <div className="bg-white rounded-[40px] border-2 border-gray-50 overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Book Information</th>
                  <th className="p-6 text-[10px] font-black uppercase text-gray-400 text-center">Qty</th>
                  <th className="p-6 text-[10px] font-black uppercase text-gray-400">Total Settlement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-bold">
                {data && data.length > 0 ? data.map((item: any, idx: number) => (
                  <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-6">
                      <div className="text-sm text-gray-900">{item.book_title}</div>
                      <div className="text-[10px] text-gray-400 font-black uppercase mt-1">ID-{item.order_id} • {item.date}</div>
                    </td>
                    <td className="p-6 text-center">
                      <span className="bg-gray-100 px-3 py-1 rounded-full text-[10px] font-black">{item.quantity}</span>
                    </td>
                    <td className="p-6 text-green-600 font-black italic">{formatIDR(item.total_price)}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={3} className="p-20 text-center text-gray-300 font-black uppercase text-xs">No Data Registry Found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="flex items-center gap-3 font-black uppercase italic text-xl tracking-tight">
            <div className="w-8 h-[2px] bg-green-500" /> Revenue Visualization
          </h2>
          <div className="bg-gray-50 p-8 rounded-[40px] border-2 border-gray-100">
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#9ca3af' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#9ca3af' }} />
                  <Tooltip 
                    cursor={{ fill: '#f0fdf4' }} 
                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 'black' }} 
                  />
                  <Bar dataKey="total_price" radius={[12, 12, 0, 0]}>
                    {data?.map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#16a34a' : '#22c55e'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SellerReport;