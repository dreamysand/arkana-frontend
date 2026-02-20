import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Role } from '@/src/types';
import { authService } from '@/src/services/auth.service';
import { useAuth } from '@/src/contexts/AuthContext';

const roleList: { label: string; value: Role }[] = [
  { label: 'Buyer', value: Role.BUYER },
  { label: 'Seller', value: Role.SELLER },
  { label: 'Superadmin', value: Role.SUPERADMIN },
];

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [role, setRole] = useState<Role>(Role.BUYER);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await authService.login(
        email,
        password,
        role
      );

      // 🔥 MASUKKAN KE CONTEXT
      login(res.user, res.token);

      navigate('/');
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Login gagal, coba lagi.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-md bg-white p-10 rounded-2xl shadow-xl border border-lightGray space-y-8">

        {/* ===== ROLE TOGGLE ===== */}
        <div>
          <p className="text-xs uppercase tracking-widest text-center text-charcoal opacity-60 mb-2">
            Login as
          </p>
          <div className="flex bg-paper rounded-xl p-1">
            {roleList.map(r => (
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
        </div>

        {/* ===== HEADER ===== */}
        <div className="text-center">
          <h2 className="text-3xl uppercase font-serif font-bold text-primary">
            Login {role}
          </h2>
          <p className="text-sm text-charcoal opacity-60">
            Masuk untuk melanjutkan
          </p>
        </div>

        {/* ===== FORM ===== */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-lightGray rounded-lg outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-lightGray rounded-lg outline-none focus:ring-2 focus:ring-primary"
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
            className="w-full py-3 rounded-lg bg-primary text-white font-bold disabled:opacity-50"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        {/* ===== FOOTER ===== */}
        <div className="flex justify-between text-sm">
          <Link to="/forgot-password" className="text-primary">
            Lupa Password?
          </Link>
          <Link to="/register" className="font-bold text-secondary">
            Daftar Akun
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
