import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import i18n from '../i18n';

const EU_LANGUAGES = [
  { code: 'en', name: 'English' }, { code: 'de', name: 'Deutsch' },
  { code: 'fr', name: 'Français' }, { code: 'es', name: 'Español' },
  { code: 'it', name: 'Italiano' }, { code: 'pl', name: 'Polski' },
  { code: 'nl', name: 'Nederlands' }, { code: 'pt', name: 'Português' },
  { code: 'ro', name: 'Română' }, { code: 'sv', name: 'Svenska' },
  { code: 'cs', name: 'Čeština' }, { code: 'hu', name: 'Magyar' },
  { code: 'el', name: 'Ελληνικά' }, { code: 'fi', name: 'Suomi' },
];

export default function Register() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '', display_name: '', email: '', password: '',
    confirm_password: '', language: i18n.language || 'en', gdpr_consent: false
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function set(key: string, value: string | boolean) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm_password) {
      return setError('Passwords do not match');
    }
    if (!form.gdpr_consent) {
      return setError('You must consent to data processing to create an account');
    }

    setLoading(true);
    try {
      await register({
        username: form.username,
        display_name: form.display_name,
        email: form.email,
        password: form.password,
        language: form.language,
        gdpr_consent: form.gdpr_consent
      });
      i18n.changeLanguage(form.language);
      localStorage.setItem('agora_language', form.language);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-eu-blue-dark via-eu-blue to-eu-blue-light flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-1 flex-col items-center justify-center text-white p-12">
        <div className="text-8xl mb-6">🇪🇺</div>
        <h1 className="text-4xl font-bold mb-4">Join Agora</h1>
        <p className="text-lg text-blue-100 text-center max-w-md">
          Be part of Europe's own social network. Your data stays in Europe. Your rights are protected.
        </p>
        <div className="mt-8 space-y-3 max-w-sm w-full">
          {[
            'GDPR compliant — your data is yours',
            'No algorithmic manipulation',
            'Multi-language support for all EU languages',
            'Transparent content moderation',
          ].map(item => (
            <div key={item} className="flex items-center gap-3 text-blue-100">
              <ShieldCheck size={18} className="text-eu-gold flex-shrink-0" />
              <span className="text-sm">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-eu-blue rounded-full flex items-center justify-center">
              <span className="text-eu-gold text-lg">★</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">{t('auth.register')}</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.username')}</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={e => set('username', e.target.value)}
                  className="input-field"
                  placeholder="eurovoice"
                  pattern="[a-zA-Z0-9_]+"
                  minLength={2}
                  maxLength={30}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.displayName')}</label>
                <input
                  type="text"
                  value={form.display_name}
                  onChange={e => set('display_name', e.target.value)}
                  className="input-field"
                  placeholder="Your Name"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.email')}</label>
              <input
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                className="input-field"
                placeholder="you@example.eu"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.password')}</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  className="input-field"
                  minLength={8}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm</label>
                <input
                  type="password"
                  value={form.confirm_password}
                  onChange={e => set('confirm_password', e.target.value)}
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('settings.language')}</label>
              <select
                value={form.language}
                onChange={e => set('language', e.target.value)}
                className="input-field"
              >
                {EU_LANGUAGES.map(l => (
                  <option key={l.code} value={l.code}>{l.name}</option>
                ))}
              </select>
            </div>

            {/* GDPR Consent */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.gdpr_consent}
                  onChange={e => set('gdpr_consent', e.target.checked)}
                  className="mt-1 w-4 h-4 text-eu-blue rounded"
                />
                <span className="text-sm text-gray-700">
                  {t('auth.gdprConsent')}.{' '}
                  <Link to="/privacy" className="text-eu-blue hover:underline font-medium">Privacy Policy</Link>
                </span>
              </label>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !form.gdpr_consent}
              className="btn-primary w-full py-3 text-base"
            >
              {loading ? t('common.loading') : t('nav.register')}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-eu-blue font-semibold hover:underline">
              {t('auth.login')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
