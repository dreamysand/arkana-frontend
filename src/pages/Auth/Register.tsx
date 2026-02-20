import React, { useState } from 'react';
import { 
  Link, 
  useNavigate 
} from 'react-router-dom';
import { Role } from '@/src/types';
import { authService } from '@/src/services/auth.service';

const roleList: { label: string; value: Role }[] = [
  { label: 'Buyer', value: Role.BUYER },
  { label: 'Seller', value: Role.SELLER },
];

const Register: React.FC = () => {
  const navigate = useNavigate();

  const [role, setRole] = useState<Role>(Role.BUYER);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== passwordConfirmation) {
      setError('Password dan konfirmasi password tidak sama.');
      return;
    }

    setLoading(true);

    try {
      const res = await authService.register(
        name,
        email,
        password,
        passwordConfirmation,
        role,
      );

      navigate('/login');
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Registrasi gagal, coba lagi.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-md bg-white p-10 rounded-2xl shadow-xl border border-lightGray space-y-8">

        {/* ===== ROLE TOGGLE ===== */}
        <div className="flex bg-paper rounded-xl p-1">
          {roleList.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRole(r.value)}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition
                ${
                  role === r.value
                    ? 'bg-primary text-white shadow'
                    : 'text-charcoal opacity-60 hover:opacity-100'
                }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* ===== HEADER ===== */}
        <div className="text-center">
          <h2 className="text-3xl font-serif font-bold text-primary">
            Daftar sebagai {role}
          </h2>
          <p className="text-sm text-charcoal opacity-60">
            Buat akun baru untuk mulai menggunakan aplikasi
          </p>
        </div>

        {/* ===== FORM ===== */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-lightGray rounded-lg focus:ring-2 focus:ring-primary outline-none"
                placeholder="Nama lengkap"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-lightGray rounded-lg focus:ring-2 focus:ring-primary outline-none"
                placeholder="email@contoh.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-lightGray rounded-lg focus:ring-2 focus:ring-primary outline-none"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">
                Konfirmasi Password
              </label>
              <input
                type="password"
                required
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                className="w-full px-4 py-2 border border-lightGray rounded-lg focus:ring-2 focus:ring-primary outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-500 bg-red-50 p-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg text-white font-bold bg-primary hover:bg-opacity-90 transition disabled:opacity-50"
          >
            {loading ? 'Mendaftarkan...' : 'Daftar'}
          </button>
        </form>

        {/* ===== FOOTER ===== */}
        <div className="text-center text-sm">
          <span className="text-charcoal opacity-60">
            Sudah punya akun?{' '}
          </span>
          <Link to="/login" className="font-bold text-secondary">
            Masuk
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
