import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Download, Trash2, Globe, ShieldCheck, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../api';
import i18n from '../i18n';

const EU_LANGUAGES = [
  { code: 'en', name: 'English' }, { code: 'de', name: 'Deutsch' },
  { code: 'fr', name: 'Français' }, { code: 'es', name: 'Español' },
  { code: 'it', name: 'Italiano' }, { code: 'pl', name: 'Polski' },
  { code: 'nl', name: 'Nederlands' }, { code: 'pt', name: 'Português' },
  { code: 'ro', name: 'Română' }, { code: 'sv', name: 'Svenska' },
];

export default function Settings() {
  const { t } = useTranslation();
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'account' | 'privacy'>('account');
  const [form, setForm] = useState({
    display_name: user?.display_name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    website: user?.website || '',
    language: user?.language || i18n.language || 'en',
  });
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function saveProfile() {
    setSaving(true);
    setSaveMsg('');
    try {
      const res = await api.put('/auth/profile', form);
      updateUser(res.data.user);
      i18n.changeLanguage(form.language);
      localStorage.setItem('agora_language', form.language);
      setSaveMsg('Profile saved!');
    } catch {
      setSaveMsg('Failed to save');
    }
    setSaving(false);
  }

  async function exportData() {
    try {
      const res = await api.get('/gdpr/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `agora-data-export-${user?.username}.json`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Export failed');
    }
  }

  async function deleteAccount() {
    if (!deletePassword) return;
    setDeleting(true);
    try {
      await api.delete('/gdpr/account', { data: { password: deletePassword } });
      logout();
      navigate('/');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Deletion failed');
    }
    setDeleting(false);
  }

  if (!user) return null;

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 bg-white/90 backdrop-blur border-b border-gray-200 z-10 px-4 py-3 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-gray-100">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold">{t('settings.title')}</h1>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button onClick={() => setTab('account')} className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors ${tab === 'account' ? 'border-eu-blue text-eu-blue' : 'border-transparent text-gray-500'}`}>
          <User size={16} /> {t('settings.account')}
        </button>
        <button onClick={() => setTab('privacy')} className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors ${tab === 'privacy' ? 'border-eu-blue text-eu-blue' : 'border-transparent text-gray-500'}`}>
          <ShieldCheck size={16} /> {t('settings.privacy')}
        </button>
      </div>

      <div className="max-w-lg mx-auto p-4 space-y-6">
        {tab === 'account' && (
          <>
            <div className="card p-5 space-y-4">
              <h2 className="font-semibold text-lg flex items-center gap-2">
                <User size={20} className="text-eu-blue" />
                Edit Profile
              </h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
                <input value={form.display_name} onChange={e => setForm(f => ({ ...f, display_name: e.target.value }))} className="input-field" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                <textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} rows={3} className="input-field resize-none" maxLength={200} />
                <p className="text-xs text-gray-400 mt-1">{form.bio.length}/200</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className="input-field" placeholder="Berlin, Germany" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                <input value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} className="input-field" placeholder="https://yoursite.eu" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1.5">
                  <Globe size={15} /> {t('settings.language')}
                </label>
                <select value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))} className="input-field">
                  {EU_LANGUAGES.map(l => (
                    <option key={l.code} value={l.code}>{l.name}</option>
                  ))}
                </select>
              </div>

              {saveMsg && <p className={`text-sm font-medium ${saveMsg.includes('Failed') ? 'text-red-500' : 'text-green-600'}`}>{saveMsg}</p>}

              <button onClick={saveProfile} disabled={saving} className="btn-primary w-full py-2.5">
                {saving ? 'Saving...' : t('common.save')}
              </button>
            </div>
          </>
        )}

        {tab === 'privacy' && (
          <>
            {/* GDPR Rights Info */}
            <div className="card p-5 bg-gradient-to-br from-eu-blue to-eu-blue-light text-white">
              <div className="flex items-center gap-2 font-bold text-lg mb-3">
                <ShieldCheck size={22} />
                {t('gdpr.title')}
              </div>
              <p className="text-blue-100 text-sm mb-4">{t('gdpr.subtitle')}</p>
              <ul className="space-y-2 text-sm">
                {Object.values(t('gdpr.rights', { returnObjects: true }) as Record<string, string>).map((right, i) => (
                  <li key={i} className="flex items-center gap-2 text-blue-100">
                    <span className="text-eu-gold">✓</span> {right}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-blue-200 border-t border-blue-400 pt-3">
                🇪🇺 {t('gdpr.dsaNotice')}
              </p>
            </div>

            {/* Export Data */}
            <div className="card p-5">
              <h3 className="font-semibold flex items-center gap-2 mb-2">
                <Download size={18} className="text-eu-blue" />
                {t('gdpr.exportTitle')}
              </h3>
              <p className="text-sm text-gray-600 mb-4">{t('gdpr.exportDesc')}</p>
              <button onClick={exportData} className="btn-outline w-full flex items-center justify-center gap-2">
                <Download size={16} /> {t('gdpr.exportBtn')}
              </button>
            </div>

            {/* Delete Account */}
            <div className="card p-5 border-red-200">
              <h3 className="font-semibold flex items-center gap-2 mb-2 text-red-600">
                <Trash2 size={18} />
                {t('gdpr.deleteTitle')}
              </h3>
              <p className="text-sm text-gray-600 mb-4">{t('gdpr.deleteDesc')}</p>

              {!deleteConfirm ? (
                <button onClick={() => setDeleteConfirm(true)} className="border border-red-300 text-red-600 font-semibold px-4 py-2 rounded-full hover:bg-red-50 transition-colors w-full">
                  {t('gdpr.deleteBtn')}
                </button>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-red-600 font-medium">This action is irreversible. Enter your password to confirm.</p>
                  <input
                    type="password"
                    value={deletePassword}
                    onChange={e => setDeletePassword(e.target.value)}
                    placeholder="Your password"
                    className="input-field border-red-300 focus:ring-red-500"
                  />
                  <div className="flex gap-3">
                    <button onClick={() => { setDeleteConfirm(false); setDeletePassword(''); }} className="btn-ghost flex-1">
                      {t('common.cancel')}
                    </button>
                    <button onClick={deleteAccount} disabled={deleting || !deletePassword} className="flex-1 bg-red-600 text-white font-semibold px-4 py-2 rounded-full hover:bg-red-700 transition-colors disabled:opacity-50">
                      {deleting ? 'Deleting...' : 'Permanently Delete'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
