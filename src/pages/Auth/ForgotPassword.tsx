import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BookOpen, RefreshCw, ArrowLeft } from 'lucide-react';
import { authService } from '@/src/services/auth.service';

const ForgotPassword: React.FC = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // State untuk Resend OTP
  const [timer, setTimer] = useState(0);
  const [canResend, setCanResend] = useState(false);

  const navigate = useNavigate();

  // Logika Countdown Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const startTimer = () => {
    setTimer(60); // Set hitung mundur 60 detik
    setCanResend(false);
  };

  /* ===== STEP 1: Request OTP ===== */
  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await authService.requestResetPassword(email);
      setStep(2);
      startTimer();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Gagal mengirim OTP.');
    } finally {
      setLoading(false);
    }
  };

  /* ===== STEP 2: Verifikasi OTP ===== */
  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await authService.validateOtp(email, otp);
      setStep(3);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'OTP tidak valid.');
    } finally {
      setLoading(false);
    }
  };

  /* ===== RESEND OTP LOGIC ===== */
  const handleResendOtp = async () => {
    if (!canResend || loading) return;
    
    setError(null);
    setLoading(true);
    try {
      await authService.resendOtp(email);
      startTimer();
      alert('Kode OTP baru telah dikirim ke email Anda.');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Gagal mengirim ulang OTP.');
    } finally {
      setLoading(false);
    }
  };

  /* ===== STEP 3: Reset Password ===== */
  const handleStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Password dan konfirmasi tidak sama.');
      return;
    }

    setLoading(true);

    try {
      await authService.resetPassword(
        email,
        password,
        confirmPassword,
      );

      alert('Password berhasil diperbarui! Silakan login kembali.');
      navigate('/login');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Gagal reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl border border-lightGray">

        {/* HEADER & PROGRESS BAR */}
        <div className="text-center">
          <BookOpen className="mx-auto text-accent" size={48} />
          <h2 className="mt-4 text-2xl font-serif font-bold text-primary">
            Atur Ulang Password
          </h2>

          <div className="mt-4 flex items-center justify-center gap-2">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className={`h-1.5 w-12 rounded-full transition-colors duration-500 ${
                  step >= i ? 'bg-accent' : 'bg-lightGray'
                }`}
              />
            ))}
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="text-sm text-red-500 bg-red-50 p-3 rounded-lg border border-red-100 animate-pulse">
            {error}
          </div>
        )}

        {/* FORM STEP 1 */}
        {step === 1 && (
          <form onSubmit={handleStep1} className="space-y-6">
            <div className="text-center space-y-1">
              <p className="text-sm font-medium text-charcoal">Langkah 1</p>
              <p className="text-xs text-charcoal opacity-60">Masukkan email yang terdaftar pada akun Anda</p>
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-lightGray rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
              placeholder="email@contoh.com"
            />
            <button
              disabled={loading}
              className="w-full py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-opacity-90 disabled:opacity-50 transition-all"
            >
              {loading ? 'Mengirim...' : 'Kirim Kode OTP'}
            </button>
          </form>
        )}

        {/* FORM STEP 2 */}
        {step === 2 && (
          <form onSubmit={handleStep2} className="space-y-6">
            <div className="text-center space-y-1">
              <p className="text-sm font-medium text-charcoal">Langkah 2</p>
              <p className="text-xs text-charcoal opacity-60">
                Masukkan 6 digit kode yang dikirim ke <span className="text-primary font-semibold">{email}</span>
              </p>
            </div>
            <input
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={e => setOtp(e.target.value)}
              className="w-full px-4 py-4 border border-lightGray rounded-xl text-center tracking-[1em] text-2xl font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
              placeholder="000000"
            />
            
            <button
              disabled={loading}
              className="w-full py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-opacity-90 disabled:opacity-50 transition-all"
            >
              {loading ? 'Memverifikasi...' : 'Verifikasi OTP'}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={!canResend || loading}
                className={`text-sm flex items-center justify-center gap-2 mx-auto font-bold transition-colors ${
                  canResend ? 'text-accent hover:text-primary' : 'text-lightGray cursor-not-allowed'
                }`}
              >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                {canResend ? 'Kirim ulang kode OTP' : `Kirim ulang dalam ${timer} detik`}
              </button>
            </div>
          </form>
        )}

        {/* FORM STEP 3 */}
        {step === 3 && (
          <form onSubmit={handleStep3} className="space-y-6">
            <div className="text-center space-y-1">
              <p className="text-sm font-medium text-charcoal">Langkah 3</p>
              <p className="text-xs text-charcoal opacity-60">Silakan buat password baru yang kuat</p>
            </div>
            <div className="space-y-4">
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-lightGray rounded-xl focus:ring-2 focus:ring-primary outline-none"
                placeholder="Password baru"
              />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 border border-lightGray rounded-xl focus:ring-2 focus:ring-primary outline-none"
                placeholder="Konfirmasi password baru"
              />
            </div>
            <button
              disabled={loading}
              className="w-full py-3 bg-secondary text-white font-bold rounded-xl shadow-lg hover:bg-opacity-90 disabled:opacity-50 transition-all"
            >
              {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
            </button>
          </form>
        )}

        {/* FOOTER */}
        <div className="text-center pt-6 border-t border-lightGray">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-secondary transition-colors"
          >
            <ArrowLeft size={16} />
            Kembali ke login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;