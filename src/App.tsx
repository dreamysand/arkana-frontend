import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';

// Pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';

import Catalog from './pages/Buyer/Catalog';
import BookDetail from './pages/Buyer/BookDetail';
import Cart from './pages/Buyer/Cart';
import MyOrder from './pages/Buyer/MyOrder';

import SuperAdminDashboard from './pages/Admin/Dashboard';
import SuperAdminCategory from './pages/Admin/Category';
import SuperAdminUser from './pages/Admin/User';

import SellerDashboard from './pages/Seller/Dashboard';
import SellerList from './pages/Seller/SellerList';
import MyBook from './pages/Seller/MyBook';
import MyOrderSeller from './pages/Seller/MyOrder';
import SellerReport from './pages/Seller/Report';

import Messages from './pages/Common/Messages';
import Notifications from './pages/Common/Notifications';
import HelpFAQ from './pages/Common/HelpFAQ';

// Types & Contexts
import { Role } from '@/src/types';
import { ProfileProvider, useProfile } from '@/src/contexts/ProfileContext';
import { RealtimeProvider } from '@/src/contexts/RealtimeContext';
import { OrderProvider } from '@/src/contexts/OrderContext';
import { ChatProvider } from '@/src/contexts/ChatContext';
import { NotificationProvider, useNotification } from '@/src/contexts/NotificationContext';

// Import Provider Spesifik
import { SuperAdminDashboardProvider } from '@/src/contexts/Admin/DashboardContext';
import { UserManagementProvider } from '@/src/contexts/Admin/UserManagementContext';
import { SellerDashboardProvider } from '@/src/contexts/Seller/DashboardContext';
import { SellerReportProvider } from '@/src/contexts/Seller/SellerReportContext';

/* ============================================================
 * PROTECTED ROUTE
 * ============================================================ */
const ProtectedRoute = ({ 
  children, 
  allowedRoles 
}: { 
  children: React.ReactNode; 
  allowedRoles?: Role[] 
}) => {
  const { user } = useProfile();
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
};

/* ============================================================
 * DASHBOARD REDIRECTOR
 * ============================================================ */
const DashboardHome: React.FC = () => {
  const { user } = useProfile();
  if (!user) return <Catalog />;

  switch (user.role) {
    case Role.SUPERADMIN: return <Navigate to="/admin/dashboard" replace />;
    case Role.SELLER: return <Navigate to="/seller/dashboard" replace />;
    default: return <Catalog />;
  }
};

/* ============================================================
 * MAIN APP ROUTES
 * ============================================================ */
const AppRoutes: React.FC = () => {
  const { user, logout } = useProfile();
  
  // MENGAMBIL UNREAD COUNT DARI NOTIFICATION CONTEXT
  const { unreadCount } = useNotification();

  return (
    <HashRouter>
      <RealtimeProvider user={user}>
        <Routes>
          {/* AUTH */}
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/help" element={<HelpFAQ user={user} />} />
          <Route path="/notifications" element={<Notifications />} />

          {/* MAIN LAYOUT */}
          <Route
            path="/*"
            element={
              <Layout
                user={user}
                onLogout={logout}
                notificationCount={unreadCount} // DATA REALTIME DI SINI
                onEditProfile={() => {}}
              >
                <Routes>
                  <Route path="/" element={<DashboardHome />} />
                  <Route path="/buyer/catalog" element={<Catalog />} />
                  <Route path="/buyer/book/:id" element={<BookDetail user={user} />} />

                  {/* BUYER ROUTES */}
                  <Route
                    path="/buyer/carts"
                    element={
                      <ProtectedRoute allowedRoles={[Role.BUYER]}>
                        <Cart />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/buyer/orders"
                    element={
                      <ProtectedRoute allowedRoles={[Role.BUYER]}>
                        <OrderProvider>
                          <MyOrder />
                        </OrderProvider>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/buyer/chats"
                    element={
                      <ProtectedRoute allowedRoles={[Role.BUYER]}>
                        <ChatProvider>
                          <Messages />
                        </ChatProvider>
                      </ProtectedRoute>
                    }
                  />

                  {/* SELLER ROUTES */}
                  <Route
                    path="/seller/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={[Role.SELLER]}>
                        <SellerDashboardProvider>
                          <SellerDashboard />
                        </SellerDashboardProvider>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/seller/books"
                    element={
                      <ProtectedRoute allowedRoles={[Role.SELLER]}>
                        <SellerDashboardProvider>
                          <MyBook />
                        </SellerDashboardProvider>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/seller/orders"
                    element={
                      <ProtectedRoute allowedRoles={[Role.SELLER]}>
                        <SellerDashboardProvider>
                          <OrderProvider>
                            <MyOrderSeller />
                          </OrderProvider>
                        </SellerDashboardProvider>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/seller/reports"
                    element={
                      <ProtectedRoute allowedRoles={[Role.SELLER]}>
                        <SellerDashboardProvider>
                          <SellerReportProvider>
                            <SellerReport />
                          </SellerReportProvider>
                        </SellerDashboardProvider>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/seller/lists"
                    element={
                      <ProtectedRoute allowedRoles={[Role.SELLER]}>
                        <SellerDashboardProvider>
                          <UserManagementProvider>
                            <SellerList />
                          </UserManagementProvider>
                        </SellerDashboardProvider>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/seller/chats"
                    element={
                      <ProtectedRoute allowedRoles={[Role.SELLER]}>
                        <SellerDashboardProvider>
                          <ChatProvider>
                            <Messages />
                          </ChatProvider>
                        </SellerDashboardProvider>
                      </ProtectedRoute>
                    }
                  />

                  {/* ADMIN ROUTES */}
                  <Route
                    path="/admin/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={[Role.SUPERADMIN]}>
                        <SuperAdminDashboardProvider>
                          <SuperAdminDashboard />
                        </SuperAdminDashboardProvider>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/admin/categories"
                    element={
                      <ProtectedRoute allowedRoles={[Role.SUPERADMIN]}>
                        <SuperAdminDashboardProvider>
                          <SuperAdminCategory />
                        </SuperAdminDashboardProvider>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/admin/users"
                    element={
                      <ProtectedRoute allowedRoles={[Role.SUPERADMIN]}>
                        <SuperAdminDashboardProvider>
                          <UserManagementProvider>
                            <SuperAdminUser />
                          </UserManagementProvider>
                        </SuperAdminDashboardProvider>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/messages"
                    element={
                      <ProtectedRoute>
                        <Messages />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </Layout>
            }
          />
        </Routes>
      </RealtimeProvider>
    </HashRouter>
  );
};

/* ============================================================
 * ROOT APP
 * ============================================================ */
const App: React.FC = () => {
  return (
    <ProfileProvider>
      <NotificationProvider> {/* NotificationProvider diletakkan di sini agar bisa akses ProfileProvider */}
        <AppRoutes />
      </NotificationProvider>
    </ProfileProvider>
  );
};

export default App;