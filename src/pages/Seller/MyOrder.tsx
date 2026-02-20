import React, { useState, useEffect } from 'react';
import { useOrder } from '@/src/contexts/OrderContext';
import { orderService } from '@/src/services/order.service';
import { 
  X, Package, Truck, AlertCircle, CheckCircle2, 
  Loader2, Hash, ExternalLink, Inbox, ChevronRight, 
  Ban, Clock, Search
} from 'lucide-react';

interface Order {
  id: string;
  status: string;
  [key: string]: any;
}

// --- CUSTOM TOAST COMPONENT ---
const Toast = ({ message, type, onClose }: { message: string, type: 'success' | 'error', onClose: () => void }) => (
  <div className={`fixed bottom-10 right-10 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl animate-in slide-in-from-bottom duration-300 ${type === 'success' ? 'bg-black text-white' : 'bg-red-600 text-white'}`}>
    {type === 'success' ? <CheckCircle2 className="text-green-400" size={20} /> : <AlertCircle size={20} />}
    <p className="font-bold text-sm tracking-wide">{message}</p>
    <button onClick={onClose} className="ml-4 opacity-50 hover:opacity-100"><X size={16}/></button>
  </div>
);

const MyOrderSeller: React.FC = () => {
  const { sellerOrders = [], refreshSeller } = useOrder();
  const [selected, setSelected] = useState<Order | null>(null);
  const [isRejecting, setIsRejecting] = useState(false);
  const [trackingLink, setTrackingLink] = useState('');
  const [receiptId, setReceiptId] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    if (refreshSeller) refreshSeller();
  }, [refreshSeller]);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const getImageUrl = (path: string | null) => {
    if (!path) return 'https://via.placeholder.com/150?text=No+Cover';
    const fileName = path.includes('/') ? path.split('/').pop() : path;
    return `http://localhost:8000/api/books/cover/${fileName}`;
  };

  const reset = () => {
    setSelected(null);
    setIsRejecting(false);
    setTrackingLink('');
    setReceiptId('');
    setReason('');
    setLoading(false);
  };

  const confirmAction = async () => {
    if (!selected || !receiptId) return;
    setLoading(true);
    try {
      await orderService.updateOrderItem(selected.id, {
        status: 'CONFIRMED',
        trackingLink: trackingLink,
        receiptId: receiptId,
      });
      showToast("Pesanan berhasil dikonfirmasi!");
      reset();
      if (refreshSeller) await refreshSeller();
    } catch (err) {
      showToast("Gagal memproses pengiriman", "error");
    } finally {
      setLoading(false);
    }
  };

  const rejectAction = async () => {
    if (!selected || !reason) {
      showToast("Alasan penolakan wajib diisi", "error");
      return;
    }
    setLoading(true);
    try {
      await orderService.updateOrderItem(selected.id, {
        status: 'REJECTED',
        rejectionReason: reason,
      });
      showToast("Pesanan telah ditolak", "error");
      reset();
      if (refreshSeller) await refreshSeller();
    } catch (err) {
      showToast("Gagal menolak pesanan", "error");
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = sellerOrders.filter((item: any) => {
    if (activeTab === 'pending') return item.status === 'PENDING_CONFIRMATION' || item.status === 'CONFIRMED';
    return item.status === 'SHIPPED' || item.status === 'REJECTED' || item.status === 'DELIVERED';
  });

  const formatIDR = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-10 space-y-10 min-h-screen">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-6xl font-black text-gray-900 uppercase tracking-tighter leading-none italic">
            Sales <span className="text-primary" style={{ WebkitTextStroke: '1px #16a34a', color: 'transparent' }}>Orders</span>
          </h1>
          <p className="text-gray-400 font-bold text-xs uppercase tracking-[0.3em] mt-3 flex items-center gap-2">
            <Inbox size={14} className="text-primary" /> Logistik & Distribusi Produk
          </p>
        </div>

        {/* Tabs Control */}
        <div className="flex bg-gray-100 p-1.5 rounded-[24px] border border-gray-200 w-fit">
          <button 
            onClick={() => setActiveTab('pending')}
            className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'pending' ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <Clock size={14} /> Need to Ship
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'history' ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <CheckCircle2 size={14} /> History
          </button>
        </div>
      </div>

      {/* ORDER LIST */}
      <div className="grid grid-cols-1 gap-8">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((item: any) => (
            <div key={item.id} className="group bg-white border border-gray-100 rounded-[45px] overflow-hidden hover:shadow-2xl hover:shadow-gray-200/50 transition-all duration-500">
              
              {/* Top Bar */}
              <div className="px-10 py-5 bg-gray-50/50 flex flex-wrap justify-between items-center gap-4 border-b border-gray-50">
                <div className="flex items-center gap-4">
                  <div className="bg-white px-4 py-1.5 rounded-full border border-gray-200 flex items-center gap-2">
                    <Hash size={12} className="text-primary" />
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-tighter">ORD-{item.id}</span>
                  </div>
                  <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">{item.created_at || 'Recently'}</span>
                </div>
                <div className={`px-5 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] shadow-sm ${
                  item.status === 'CONFIRMED' || item.status === 'DELIVERED' ? 'bg-black text-white' : 
                  item.status === 'REJECTED' ? 'bg-red-500 text-white' : 'bg-primary text-white'
                }`}>
                  {item.status}
                </div>
              </div>

              {/* Main Info */}
              <div className="p-10 flex flex-col lg:flex-row gap-10">
                <div className="flex-1 flex flex-col md:flex-row gap-8">
                  <div className="relative group/img">
                    <div className="w-32 h-44 bg-gray-100 rounded-[35px] flex-shrink-0 overflow-hidden shadow-xl shadow-gray-200/50 group-hover:rotate-2 transition-transform duration-500">
                      <img 
                        src={getImageUrl(item.book?.cover_image || item.book?.image_path)} 
                        alt="cover" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-white w-10 h-10 rounded-full flex items-center justify-center shadow-lg border border-gray-100 font-black text-xs">
                      x{item.quantity}
                    </div>
                  </div>

                  <div className="space-y-4 flex-1">
                    <div>
                      <h3 className="text-3xl font-black text-gray-900 leading-[0.9] uppercase italic tracking-tighter mb-2">
                        {item.book?.title || 'Unknown Title'}
                      </h3>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Author: {item.book?.author || 'N/A'}</p>
                    </div>

                    {/* REJECTION REASON INFO - Added for History */}
                    {item.status === 'REJECTED' && (
                      <div className="p-5 bg-red-50 rounded-[25px] border border-red-100 space-y-2 animate-in slide-in-from-left duration-500">
                        <div className="flex items-center gap-2 text-red-500">
                          <Ban size={14} />
                          <span className="text-[10px] font-black uppercase tracking-widest">Rejection Reason</span>
                        </div>
                        <p className="text-sm font-bold text-red-700 italic">
                          "{item.rejection_reason || item.reason || 'No detailed reason provided'}"
                        </p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 max-w-sm">
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <p className="text-[9px] font-black text-gray-300 uppercase mb-1">Unit Price</p>
                        <p className="font-bold text-gray-700 text-sm">{formatIDR(item.book?.price || 0)}</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <p className="text-[9px] font-black text-gray-300 uppercase mb-1">Buyer ID</p>
                        <p className="font-bold text-gray-700 text-sm italic">User#{item.order?.user_id || '---'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Action */}
                <div className="lg:w-80 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-gray-50 pt-8 lg:pt-0 lg:pl-10">
                  <div className="mb-6">
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-2 flex items-center gap-2">
                      <div className="w-6 h-[1px] bg-primary" /> Net Earnings
                    </p>
                    <h4 className="text-4xl font-black text-gray-900 tracking-tighter italic">{formatIDR(item.price_at_purchase || 0)}</h4>
                  </div>
                  
                  {activeTab === 'pending' ? (
                    <button
                      onClick={() => setSelected(item)}
                      className="w-full py-5 bg-black text-white rounded-[25px] font-black uppercase tracking-widest text-[10px] hover:bg-primary transition-all active:scale-95 shadow-xl shadow-gray-200 flex items-center justify-center gap-3 group/btn"
                    >
                      Process Shipping <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  ) : (
                    <div className="space-y-2">
                       {item.receiptId && (
                         <div className="bg-gray-100 p-4 rounded-2xl">
                            <p className="text-[8px] font-black text-gray-400 uppercase">Receipt No.</p>
                            <p className="font-black text-xs text-gray-600">{item.receiptId}</p>
                         </div>
                       )}
                       <p className={`text-center text-[9px] font-black uppercase py-2 ${item.status === 'REJECTED' ? 'text-red-400' : 'text-gray-300'}`}>
                        {item.status === 'REJECTED' ? 'Transaction Cancelled' : 'Order Finalized'}
                       </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-40 bg-white rounded-[60px] border-2 border-dashed border-gray-100 flex flex-col items-center">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
              <Search className="text-gray-200" size={40} />
            </div>
            <h3 className="text-xl font-black text-gray-300 uppercase italic tracking-widest">No orders found</h3>
            <p className="text-gray-400 font-bold text-xs mt-2">Maybe it's time for a marketing push?</p>
          </div>
        )}
      </div>

      {/* MODAL PENGIRIMAN (DUAL MODE: CONFIRM / REJECT) */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xl flex items-center justify-center z-50 p-6 animate-in fade-in duration-300">
          <div className="bg-white p-10 md:p-14 rounded-[55px] shadow-2xl w-full max-w-lg relative overflow-hidden border border-white/20">
            <div className={`absolute top-0 left-0 w-full h-4 ${isRejecting ? 'bg-red-500' : 'bg-primary'}`}></div>
            
            <button onClick={reset} className="absolute top-10 right-10 text-gray-300 hover:text-black hover:rotate-90 transition-all p-2">
              <X size={24} />
            </button>

            <div className="space-y-10">
              <div className="text-center">
                <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4 block italic">
                  Order Fulfillment
                </span>
                <h2 className="text-4xl font-black text-gray-900 uppercase italic tracking-tighter leading-none">
                  {isRejecting ? 'Reject Order' : 'Confirm Shipment'}
                </h2>
              </div>

              <div className="space-y-6">
                {!isRejecting ? (
                  /* Form Konfirmasi */
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-gray-400 uppercase ml-3 tracking-widest">Courier Receipt ID (AWB)</label>
                      <div className="relative">
                        <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={16} />
                        <input
                          className="w-full bg-gray-50 border-2 border-gray-50 p-5 pl-12 rounded-3xl text-sm font-black outline-none focus:border-primary/20 focus:bg-white transition-all text-gray-900"
                          placeholder="Ex: JNE882910..."
                          value={receiptId}
                          onChange={(e) => setReceiptId(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-gray-400 uppercase ml-3 tracking-widest">Live Tracking URL (Optional)</label>
                      <div className="relative">
                        <ExternalLink className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={16} />
                        <input
                          className="w-full bg-gray-50 border-2 border-gray-50 p-5 pl-12 rounded-3xl text-sm font-black outline-none focus:border-primary/20 focus:bg-white transition-all text-gray-900"
                          placeholder="https://tracker.com/..."
                          value={trackingLink}
                          onChange={(e) => setTrackingLink(e.target.value)}
                        />
                      </div>
                    </div>

                    <button
                      disabled={loading || !receiptId}
                      onClick={confirmAction}
                      className="w-full py-6 bg-black text-white rounded-[30px] font-black uppercase tracking-[0.2em] text-xs hover:bg-primary disabled:opacity-30 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-primary/20 mt-4"
                    >
                      {loading ? <Loader2 className="animate-spin" /> : <><Truck size={18} /> Proceed Shipping</>}
                    </button>
                    
                    <button 
                      onClick={() => setIsRejecting(true)}
                      className="w-full py-2 text-red-400 font-black text-[9px] uppercase tracking-widest hover:text-red-600 transition-all"
                    >
                      I can't fulfill this order
                    </button>
                  </div>
                ) : (
                  /* Form Reject */
                  <div className="space-y-5 animate-in slide-in-from-right duration-300">
                    <div className="p-6 bg-red-50 rounded-3xl border border-red-100">
                      <p className="text-red-600 text-[10px] font-bold leading-relaxed">
                        Perhatian: Menolak pesanan yang sudah dibayar dapat mempengaruhi rating toko anda.
                      </p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-gray-400 uppercase ml-3 tracking-widest">Reason of Rejection</label>
                      <textarea
                        className="w-full bg-gray-50 border-2 border-gray-50 p-5 rounded-3xl text-sm font-bold outline-none focus:border-red-200 transition-all text-gray-900 h-32 resize-none"
                        placeholder="Ex: Stock damaged or unavailable..."
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => setIsRejecting(false)} className="flex-1 py-5 bg-gray-100 rounded-[25px] font-black uppercase text-[10px] tracking-widest">Go Back</button>
                      <button 
                        onClick={rejectAction}
                        disabled={loading || !reason}
                        className="flex-[2] py-5 bg-red-600 text-white rounded-[25px] font-black uppercase text-[10px] tracking-widest hover:bg-red-700 transition-all shadow-xl shadow-red-200"
                      >
                         Confirm Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrderSeller;