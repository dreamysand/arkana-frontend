import React, { useState, useRef, useEffect } from 'react';
import { 
  Bell, ChevronDown, LogOut, User, 
  LayoutDashboard, Tags, Users, ShoppingCart, 
  BookOpen, BarChart3, ShieldCheck, 
  Package, Store, MessageSquare, ClipboardList, PieChart
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom'; // Tambahkan useNavigate
import { Role } from '@/src/types'; 
import SecureImage from './SecureImage';

interface NavigationProps {
  user: any;
  unreadNotificationCount: number;
  onLogout: () => void;
  onEditProfile: () => void;
  isLoading?: boolean; 
}

const Navigation: React.FC<NavigationProps> = ({
  user,
  unreadNotificationCount,
  onLogout,
  onEditProfile,
  isLoading = false
}) => {
  const [openProfile, setOpenProfile] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate(); // Inisialisasi navigate

  const isActive = (path: string) => location.pathname === path;

  const hasAccess = (allowedRoles: Role[]) => {
    return user && allowedRoles.includes(user.role);
  };

  const getAvatarPath = (path: string | null) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    const fileName = path.includes('/') ? path.split('/').pop() : path;
    return `/user/avatar/${fileName}`; 
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenProfile(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const navLinkClass = (path: string) => `
    px-3 py-2 rounded-lg text-[10px] font-black flex items-center gap-2 transition-all tracking-widest uppercase
    ${isActive(path) ? 'bg-white/20 shadow-inner' : 'hover:bg-white/10'}
  `;

  return (
    <nav className="bg-primary text-white h-16 flex items-center justify-between px-6 sticky top-0 z-50 shadow-md border-b border-white/10">
      
      {/* LEFT SIDE: LOGO & MAIN NAV */}
      <div className="flex items-center gap-6">
        <div className="font-black text-2xl tracking-tighter italic hover:scale-105 transition-transform mr-4">
          <Link to="/">ARKANA</Link>
        </div>

        {/* ================= NAV SUPERADMIN ================= */}
        {hasAccess([Role.SUPERADMIN]) && (
          <div className="hidden lg:flex items-center gap-1 border-l border-white/20 pl-4">
            <Link to="/admin/dashboard" className={navLinkClass('/admin/dashboard')}>
              <LayoutDashboard size={14} /> Dashboard
            </Link>
            <Link to="/admin/categories" className={navLinkClass('/admin/categories')}>
              <Tags size={14} /> Category
            </Link>
            <Link to="/admin/users" className={navLinkClass('/admin/users')}>
              <Users size={14} /> User
            </Link>
          </div>
        )}

        {/* ================= NAV SELLER ================= */}
        {hasAccess([Role.SELLER]) && (
          <div className="hidden lg:flex items-center gap-1 border-l border-white/20 pl-4">
            <Link to="/seller/dashboard" className={navLinkClass('/seller/dashboard')}>
              <PieChart size={14} /> Dashboard
            </Link>
            <Link to="/seller/reports" className={navLinkClass('/seller/reports')}>
              <BarChart3 size={14} /> Report
            </Link>
            <Link to="/seller/orders" className={navLinkClass('/seller/orders')}>
              <ClipboardList size={14} /> Order
            </Link>
            <Link to="/seller/books" className={navLinkClass('/seller/books')}>
              <Store size={14} /> Book
            </Link>
            <Link to="/seller/chats" className={navLinkClass('/seller/chats')}>
              <MessageSquare size={14} /> Chat
            </Link>
            <Link to="/seller/lists" className={navLinkClass('/seller/lists')}>
              <Users size={14} /> SELLER
            </Link>
          </div>
        )}

        {/* ================= NAV BUYER ================= */}
        {hasAccess([Role.BUYER]) && (
          <div className="hidden lg:flex items-center gap-1 border-l border-white/20 pl-4">
            <Link to="/buyer/catalog" className={navLinkClass('/buyer/catalog')}>
              <BookOpen size={14} /> Catalog
            </Link>
            <Link to="/buyer/orders" className={navLinkClass('/buyer/orders')}>
              <Package size={14} /> Order
            </Link>
            <Link to="/buyer/carts" className={navLinkClass('/buyer/carts')}>
              <ShoppingCart size={14} /> Cart
            </Link>
            <Link to="/buyer/chats" className={navLinkClass('/buyer/chats')}>
              <MessageSquare size={14} /> Chat
            </Link>
          </div>
        )}
      </div>

      {/* RIGHT SIDE: AUTH */}
      <div className="flex items-center gap-4">
        {isLoading ? (
          <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
        ) : user ? (
          <div className="flex items-center gap-5">
            {/* TOMBOL NOTIFIKASI DENGAN NAVIGASI */}
            <button 
              onClick={() => navigate('/notifications')}
              className="relative p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <Bell size={20} />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1 right-1 bg-red-500 text-[9px] font-black h-4 w-4 rounded-full flex items-center justify-center border-2 border-primary">
                  {unreadNotificationCount}
                </span>
              )}
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setOpenProfile(!openProfile)}
                className="flex items-center gap-3 pl-2 pr-1 py-1 rounded-full border border-white/20 hover:bg-white/10 transition-all"
              >
                <div className="h-8 w-8 rounded-full bg-white text-primary flex items-center justify-center font-black overflow-hidden shadow-lg bg-gray-200">
                  {user.profile_image ? (
                    <SecureImage 
                      src={getAvatarPath(user.profile_image) || ''} 
                      alt={user.name} 
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-sm">{user.name?.charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <ChevronDown size={14} className={`${openProfile ? 'rotate-180' : ''} transition-transform duration-300`} />
              </button>

              {openProfile && (
                <div className="absolute right-0 mt-3 w-64 bg-white text-gray-800 rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-5 py-4 bg-gray-50 border-b">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-black italic truncate">{user.name}</p>
                      {user.role === Role.SUPERADMIN && <ShieldCheck size={14} className="text-primary" />}
                    </div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{user.role}</p>
                  </div>
                  
                  <div className="p-2">
                    <button
                      onClick={() => { setOpenProfile(false); onEditProfile(); }}
                      className="w-full px-4 py-3 text-left hover:bg-primary/5 rounded-xl flex items-center gap-3 text-sm font-bold transition-all group"
                    >
                      <User size={18} className="text-gray-400 group-hover:text-primary" />
                      Account Settings
                    </button>
                    <button
                      onClick={() => { setOpenProfile(false); onLogout(); }}
                      className="w-full px-4 py-3 text-left hover:bg-red-50 text-red-600 rounded-xl flex items-center gap-3 text-sm font-bold transition-all"
                    >
                      <LogOut size={18} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="px-4 py-2 text-xs font-black uppercase tracking-widest">Login</Link>
            <Link to="/register" className="px-6 py-2 bg-white text-primary text-xs font-black uppercase tracking-widest rounded-full shadow-lg hover:scale-105 transition-all">Join Now</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;