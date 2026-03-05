import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-eu-blue-dark via-eu-blue to-eu-blue-light flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-1 flex-col items-center justify-center text-white p-12">
        <div className="text-8xl mb-6">🇪🇺</div>
        <h1 className="text-5xl font-bold mb-4">Agora</h1>
        <p className="text-xl text-blue-100 text-center max-w-md leading-relaxed">
          The European Public Square. Your privacy-first social platform, built for European values.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-4 max-w-sm w-full">
          {[
            { icon: '🔒', label: 'GDPR Compliant' },
            { icon: '🏛️', label: 'DSA Compliant' },
            { icon: '🌍', label: '27 Languages' },
            { icon: '✊', label: 'Privacy First' },
          ].map(f => (
            <div key={f.label} className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-2xl">{f.icon}</div>
              <div className="text-sm font-medium mt-1">{f.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-eu-blue rounded-full flex items-center justify-center">
              <span className="text-eu-gold text-lg">★</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">{t('auth.login')}</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.email')}</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="input-field"
                placeholder="you@example.eu"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.password')}</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-base"
            >
              {loading ? t('common.loading') : t('auth.login')}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-eu-blue font-semibold hover:underline">
              {t('nav.register')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
