import React from 'react';
import { 
  Bell, 
  Check, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  BellOff,
  MoreVertical,
  CheckCheck
} from 'lucide-react';
import { useNotification } from '@/src/contexts/NotificationContext';

const Notifications: React.FC = () => {
  const {
    notifications,
    markAsRead,
    markAllAsRead,
    deleteOne,
    deleteAll,
  } = useNotification();

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <Bell size={24} />
            </div>
            <h1 className="text-4xl font-black tracking-tight text-gray-900">
              Notifikasi
            </h1>
          </div>
          <p className="text-gray-500 font-medium">
            Kamu memiliki <span className="text-primary">{notifications.filter(n => !n.isRead).length} pesan</span> yang belum dibaca
          </p>
        </div>

        {notifications.length > 0 && (
          <div className="flex items-center gap-3">
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-gray-100 hover:border-primary/30 hover:bg-primary/5 text-gray-700 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-sm"
            >
              <CheckCheck size={16} />
              Mark All Read
            </button>
            <button
              onClick={deleteAll}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-sm"
            >
              <Trash2 size={16} />
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* CONTENT CARD */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden">
        {notifications.length === 0 ? (
          <div className="py-24 text-center">
            <div className="relative inline-block mb-6">
              <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full"></div>
              <BellOff size={80} className="relative mx-auto text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-1">Kotak masuk kosong</h3>
            <p className="text-gray-400 max-w-xs mx-auto">
              Semua berita terbaru tentang pesanan dan aktivitasmu akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {notifications.map((n, index) => (
              <div
                key={n.id}
                style={{ animationDelay: `${index * 50}ms` }}
                className={`group p-6 flex gap-5 transition-all animate-in fade-in slide-in-from-right-4 duration-500 ${
                  n.isRead ? 'opacity-75 hover:opacity-100' : 'bg-primary/[0.02] border-l-4 border-l-primary'
                }`}
              >
                {/* ICON STATUS */}
                <div className="relative shrink-0">
                  <div className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-300 ${
                    n.isRead ? 'bg-gray-100 text-gray-400' : 'bg-primary text-white shadow-lg shadow-primary/30'
                  }`}>
                    {n.isRead ? <CheckCircle2 size={20} /> : <Clock size={20} className="animate-pulse" />}
                  </div>
                  {!n.isRead && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                    </span>
                  )}
                </div>

                {/* TEXT CONTENT */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className={`text-base font-bold truncate pr-4 ${n.isRead ? 'text-gray-700' : 'text-gray-900'}`}>
                      {n.title}
                    </h4>
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tight whitespace-nowrap bg-gray-50 px-2 py-1 rounded-md">
                      {new Date(n.created_at).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">
                    {n.message}
                  </p>
                </div>

                {/* ACTIONS */}
                <div className="flex flex-col sm:flex-row gap-2 self-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  {!n.is_read && (
                    <button
                      onClick={() => markAsRead(n.id)}
                      title="Tandai dibaca"
                      className="p-2.5 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-xl transition-all shadow-sm"
                    >
                      <Check size={18} />
                    </button>
                  )}
                  <button
                    onClick={() => deleteOne(n.id)}
                    title="Hapus"
                    className="p-2.5 bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;