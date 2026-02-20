import React, { useState } from 'react';
import Navigation from './Navigation';
import Footer from './Footer';
import EditProfile from './EditProfile';
import { profileService } from '@/src/services/profile.service'; 
import { authService } from '@/src/services/auth.service'; // Pastikan path service benar
import { useAuth } from '@/src/contexts/AuthContext'; // Mengambil fungsi auth dari context
import { useNavigate } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
  notificationCount: number;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  notificationCount,
}) => {
  const { user, logout, updateUser } = useAuth();
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      await authService.logout();
    } catch (error) {
      console.error("Gagal logout dari server:", error);

    } finally {
      logout(); 
      setIsLoggingOut(false);
      
      navigate('/login');
    }
  };

  // Fungsi Update Profile
  const handleSaveProfile = async (formData: FormData) => {
    try {
      if (!user) return;
      
      // Kirim langsung FormData yang dari EditProfile ke service
      const updatedData = await profileService.updateProfile(user.id, formData);

      updateUser(updatedData);
      setShowEditProfile(false);
      alert("Profil berhasil diperbarui!");
    } catch (error) {
      console.error("Gagal update profil:", error);
      alert("Gagal memperbarui profil. Silakan cek koneksi atau inputan Anda.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-paper">
      {/* Navigation sekarang menerima user & logout dari Layout ini */}
      <Navigation
        user={user}
        unreadNotificationCount={notificationCount}
        onLogout={handleLogout}
        onEditProfile={() => setShowEditProfile(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {children}
      </main>

      <Footer />

      {/* Modal Edit Profile */}
      {showEditProfile && user && (
        <EditProfile
          user={user}
          onClose={() => setShowEditProfile(false)}
          onSave={handleSaveProfile}
        />
      )}

      {/* Overlay Loading saat Logout (Opsional) */}
      {isLoggingOut && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[9999] flex items-center justify-center">
          <div className="bg-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3">
            <div className="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
            <span className="font-medium">Mengeluarkan akun...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;