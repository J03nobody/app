import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Home, Compass, Bell, User, Settings, LogOut, LogIn, UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import Avatar from './Avatar';

export default function Sidebar() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <aside className="flex flex-col h-full">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-3 px-4 py-4 mb-2">
        <div className="w-10 h-10 bg-eu-blue rounded-full flex items-center justify-center">
          <span className="text-eu-gold text-lg font-bold">★</span>
        </div>
        <div>
          <div className="font-bold text-eu-blue text-xl leading-none">{t('appName')}</div>
          <div className="text-xs text-gray-500 leading-none mt-0.5">{t('tagline')}</div>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 flex-1">
        <NavLink to="/" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Home size={22} />
          <span>{t('nav.home')}</span>
        </NavLink>

        <NavLink to="/explore" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Compass size={22} />
          <span>{t('nav.explore')}</span>
        </NavLink>

        {user && (
          <>
            <NavLink to="/notifications" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Bell size={22} />
              <span>{t('nav.notifications')}</span>
            </NavLink>

            <NavLink to={`/profile/${user.username}`} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <User size={22} />
              <span>{t('nav.profile')}</span>
            </NavLink>

            <NavLink to="/settings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Settings size={22} />
              <span>{t('nav.settings')}</span>
            </NavLink>
          </>
        )}
      </nav>

      {/* Bottom section */}
      <div className="mt-auto pt-4 border-t border-gray-200">
        {user ? (
          <>
            <Link to={`/profile/${user.username}`} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 transition-colors">
              <Avatar color={user.avatar_color} username={user.username} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">{user.display_name}</div>
                <div className="text-gray-500 text-xs truncate">@{user.username}</div>
              </div>
            </Link>
            <button
              onClick={handleLogout}
              className="sidebar-link w-full text-gray-500 hover:text-red-500 hover:bg-red-50 mt-1"
            >
              <LogOut size={20} />
              <span>Log out</span>
            </button>
          </>
        ) : (
          <div className="flex flex-col gap-2 px-2">
            <Link to="/login" className="btn-outline text-center text-sm">
              <span className="flex items-center justify-center gap-2"><LogIn size={16} /> {t('nav.login')}</span>
            </Link>
            <Link to="/register" className="btn-primary text-center text-sm">
              <span className="flex items-center justify-center gap-2"><UserPlus size={16} /> {t('nav.register')}</span>
            </Link>
          </div>
        )}
      </div>

      {/* EU badge */}
      <div className="px-4 py-3 mt-2">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>🇪🇺</span>
          <span>GDPR compliant · DSA compliant</span>
        </div>
      </div>
    </aside>
  );
}
