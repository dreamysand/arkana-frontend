import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, Receipt, CreditCard, Calendar, ChevronRight, 
  CheckCircle2, FileText, AlertCircle, Package, Info, DownloadCloud 
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Order } from '@/src/types';
import { useOrder } from '@/src/contexts/OrderContext';
import { useRealtime } from '@/src/contexts/RealtimeContext';
import { orderService } from '@/src/services/order.service';

const MyOrder: React.FC = () => {
  const { orders, refresh } = useOrder();
  const { on, off } = useRealtime();
  const [selected, setSelected] = useState<Order | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // --- CUSTOM ALERT ---
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // --- FUNGSI GENERATE PDF INVOICE ---
  const downloadInvoice = (order: Order) => {
    try {
        const doc = new jsPDF();
        const items = order.order_items || (order as any).items || [];
        const totalPrice = order.total_amount || (order as any).total_price || 0;

        doc.setFontSize(22);
        doc.setTextColor(22, 163, 74);
        doc.setFont("helvetica", "bold");
        doc.text("ARKANA BOOKSTORE", 14, 20);
        
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text("Laporan Transaksi Resmi", 14, 26);

        doc.setTextColor(0);
        doc.setFontSize(12);
        doc.text(`INVOICE: #ORD-${order.id}`, 14, 40);
        doc.setFontSize(10);
        doc.text(`Tanggal: ${new Date(order.created_at).toLocaleDateString('id-ID')}`, 14, 46);
        doc.text(`Status Pembayaran: ${order.status.toUpperCase()}`, 14, 52);

        const tableRows = items.map((item: any, index: number) => [
          index + 1,
          item.book?.title || 'Buku Tidak Diketahui',
          item.quantity,
          `Rp ${Number(item.price_at_purchase || item.price || 0).toLocaleString('id-ID')}`,
          `Rp ${(Number(item.price_at_purchase || item.price || 0) * item.quantity).toLocaleString('id-ID')}`
        ]);

        autoTable(doc, {
          startY: 60,
          head: [['No', 'Judul Buku', 'Qty', 'Harga Satuan', 'Subtotal']],
          body: tableRows,
          headStyles: { fillColor: [22, 163, 74] },
          foot: [['', '', '', 'TOTAL BAYAR', `Rp ${Number(totalPrice).toLocaleString('id-ID')}`]],
          theme: 'striped'
        });

        doc.save(`Invoice_Arkana_#${order.id}.pdf`);
        showToast("Invoice berhasil diunduh");
    } catch (err) {
        showToast("Gagal mengunduh invoice", "error");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid': return 'bg-green-100 text-green-600 border-green-200';
      case 'pending_payment': return 'bg-amber-100 text-amber-600 border-amber-200';
      case 'cancelled': return 'bg-red-100 text-red-600 border-red-200';
      case 'completed': return 'bg-blue-100 text-blue-600 border-blue-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const payNow = async (order: Order) => {
    try {
      const snapToken = order.snap_token || (await orderService.generateSnap(order.id));
      (window as any).snap.pay(snapToken, {
        onSuccess: () => { showToast("Pembayaran Berhasil!"); refresh(); },
        onPending: () => { showToast("Menunggu Pembayaran", "error"); refresh(); },
        onError: () => { showToast("Terjadi Kesalahan", "error"); refresh(); },
      });
    } catch (err) {
      showToast('Gagal memulai pembayaran', 'error');
    }
  };

  useEffect(() => {
    on('payment.notification', refresh);
    on('orders.updated', refresh);
    return () => {
      off('payment.notification');
      off('orders.updated');
    };
  }, [on, off, refresh]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12 animate-in fade-in duration-700">
      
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
      <div className="space-y-2">
        <h1 className="text-5xl font-black italic text-gray-900 tracking-tighter uppercase">My Orders</h1>
        <div className="flex items-center gap-2">
            <span className="h-1 w-10 bg-primary rounded-full"></span>
            <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest">History & Tracking</p>
        </div>
      </div>

      {/* LIST ORDERS */}
      <div className="grid gap-6">
        {!orders || orders.length === 0 ? (
          <div className="text-center py-32 bg-gray-50 rounded-[50px] border-4 border-dashed border-gray-100">
            <Receipt size={64} className="mx-auto text-gray-200 mb-6" />
            <p className="text-gray-400 font-black italic text-xl">Belum ada jejak transaksi.</p>
          </div>
        ) : (
          orders.map((order) => {
            const items = order.order_items || (order as any).items || [];
            const totalPrice = order.total_amount || (order as any).total_price || 0;

            return (
              <div key={order.id} className="group bg-white rounded-[40px] p-8 border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500">
                <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
                  <div className="flex items-center gap-4">
                    <div className="bg-gray-900 text-white p-4 rounded-2xl">
                        <Package size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">Transaction ID</p>
                        <p className="font-black text-xl text-gray-900 italic">#{order.id}</p>
                    </div>
                  </div>
                  <span className={`px-6 py-2 rounded-full text-[10px] font-black uppercase border-2 shadow-sm ${getStatusColor(order.status)}`}>
                    {order.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="space-y-4 mb-8">
                  {items.slice(0, 1).map((item: any) => (
                    <div key={item.id} className="flex justify-between items-center bg-gray-50/50 p-4 rounded-2xl border border-gray-50">
                      <span className="font-bold text-gray-700 italic">
                        {item.book?.title} <span className="text-primary ml-2 font-black">x{item.quantity}</span>
                      </span>
                      <span className="text-xs font-bold text-gray-400 tracking-widest uppercase">
                        {items.length > 1 ? `+ ${items.length - 1} Buku Lainnya` : 'Single Item'}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-center pt-8 border-t border-gray-50 gap-6">
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Bayar</p>
                    <p className="text-3xl font-black text-gray-900 tracking-tighter italic">Rp {Number(totalPrice).toLocaleString('id-ID')}</p>
                  </div>
                  <div className="flex gap-3 w-full sm:w-auto">
                    <button onClick={() => setSelected(order)} className="flex-1 px-8 py-4 rounded-[20px] text-xs font-black bg-white text-gray-900 border-2 border-gray-100 flex items-center justify-center gap-2 hover:bg-gray-50 active:scale-95 transition-all shadow-sm uppercase tracking-widest">
                      Detail <ChevronRight size={16} />
                    </button>
                    {order.status.toLowerCase() === 'pending_payment' && (
                      <button onClick={() => payNow(order)} className="flex-1 px-8 py-4 rounded-[20px] text-xs font-black bg-primary text-white shadow-xl shadow-primary/30 flex items-center justify-center gap-2 active:scale-95 transition-all uppercase tracking-widest">
                        <CreditCard size={16} /> Pay
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL DETAIL */}
      {selected && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[50px] overflow-hidden relative shadow-[0_35px_100px_-15px_rgba(0,0,0,0.5)] flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
            
            {/* Modal Header */}
            <div className="bg-gray-900 p-10 text-white relative shrink-0">
              <button onClick={() => setSelected(null)} className="absolute top-8 right-8 p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors text-gray-400 hover:text-white">
                <X size={24} />
              </button>
              <div className="flex items-center gap-4 mb-2">
                <div className="h-2 w-12 bg-primary rounded-full"></div>
                <h2 className="text-3xl font-black italic uppercase tracking-tighter">Summary</h2>
              </div>
              <p className="text-gray-500 text-xs font-bold tracking-[0.3em]">REF CODE: #{selected.id}</p>
            </div>

            {/* Modal Body */}
            <div className="p-10 overflow-y-auto space-y-8">
               
               {/* Date Info */}
               <div className="flex items-center gap-6 p-6 bg-gray-50 rounded-3xl border border-gray-100">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Waktu Transaksi</span>
                        <span className="font-bold italic text-gray-900">{new Date(selected.created_at).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}</span>
                    </div>
                    <div className="h-10 w-[1px] bg-gray-200"></div>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</span>
                        <span className="font-black text-primary uppercase text-xs">{selected.status.replace('_', ' ')}</span>
                    </div>
               </div>

               {/* Download Invoice */}
               {(selected.status.toLowerCase() === 'paid' || selected.status.toLowerCase() === 'completed') && (
                <button 
                  onClick={() => downloadInvoice(selected)}
                  className="group w-full flex items-center justify-center gap-3 bg-green-600 text-white py-5 rounded-3xl font-black text-xs hover:bg-green-700 transition-all uppercase tracking-[0.2em] shadow-xl shadow-green-100"
                >
                  <DownloadCloud size={18} className="group-hover:bounce" /> Get Official Invoice (PDF)
                </button>
              )}

              {/* Items List */}
              <div className="space-y-4">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] ml-2">Product Details</p>
                 {(selected.order_items || (selected as any).items || []).map((item: any) => (
                   <div key={item.id} className="relative bg-white border-2 border-gray-50 rounded-[30px] p-6 hover:border-primary/20 transition-all group">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 font-black">
                                {item.quantity}x
                            </div>
                            <div>
                                <p className="font-black text-gray-900 italic text-lg leading-tight">"{item.book?.title}"</p>
                                <p className="text-[10px] font-bold text-gray-400 uppercase mt-1 tracking-widest">Seller: {item.book?.seller?.name || 'Arkana Digital'}</p>
                            </div>
                        </div>
                        <p className="font-black text-gray-900 italic text-sm">Rp {Number(item.price_at_purchase || item.price || 0).toLocaleString('id-ID')}</p>
                      </div>

                      {/* ITEM REJECTION REASON */}
                      {item.status === 'REJECTED' && (
                        <div className="mt-4 flex items-start gap-3 bg-red-50 p-4 rounded-2xl border border-red-100 animate-in slide-in-from-top-2">
                            <Info size={18} className="text-red-500 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-red-400 uppercase tracking-widest">Rejection Reason</p>
                                <p className="text-sm font-bold text-red-700 italic">"{item.rejection_reason || 'Maaf, stok buku ini sedang tidak tersedia atau dalam kondisi tidak layak kirim.'}"</p>
                            </div>
                        </div>
                      )}
                   </div>
                 ))}
              </div>

              {/* Grand Total */}
              <div className="pt-8 border-t-4 border-dotted border-gray-100">
                <div className="flex justify-between items-center">
                   <div className="space-y-1">
                        <span className="font-black text-gray-900 italic text-xl uppercase tracking-tighter">Grand Total</span>
                        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest italic">Harga sudah termasuk pajak layanan</p>
                   </div>
                   <div className="text-right">
                        <span className="text-4xl font-black text-green-600 tracking-tighter">
                        Rp {Number(selected.total_amount || (selected as any).total_price || 0).toLocaleString('id-ID')}
                        </span>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrder;