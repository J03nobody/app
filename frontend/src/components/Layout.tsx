import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { Home, Compass, Bell, User } from 'lucide-react';
import Sidebar from './Sidebar';
import TrendingPanel from './TrendingPanel';
import { useAuth } from '../contexts/AuthContext';

export default function Layout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto flex">
        {/* Left Sidebar */}
        <div className="hidden md:flex flex-col w-64 xl:w-72 sticky top-0 h-screen overflow-y-auto border-r border-gray-200 bg-white">
          <div className="p-2 flex-1 flex flex-col">
            <Sidebar />
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 min-w-0 border-r border-gray-200 min-h-screen bg-white pb-16 md:pb-0">
          <Outlet />
        </main>

        {/* Right Panel */}
        <div className="hidden lg:block w-72 xl:w-80 sticky top-0 h-screen overflow-y-auto">
          <div className="p-4">
            <TrendingPanel />
          </div>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <MobileNav />
    </div>
  );
}

function MobileNav() {
  const { user } = useAuth();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex items-center justify-around py-2 z-50 shadow-lg">
      <NavLink to="/" end className={({ isActive }) => `p-3 rounded-full ${isActive ? 'text-eu-blue' : 'text-gray-600'}`}>
        <Home size={24} />
      </NavLink>
      <NavLink to="/explore" className={({ isActive }) => `p-3 rounded-full ${isActive ? 'text-eu-blue' : 'text-gray-600'}`}>
        <Compass size={24} />
      </NavLink>
      {user && (
        <>
          <NavLink to="/notifications" className={({ isActive }) => `p-3 rounded-full ${isActive ? 'text-eu-blue' : 'text-gray-600'}`}>
            <Bell size={24} />
          </NavLink>
          <NavLink to={`/profile/${user.username}`} className={({ isActive }) => `p-3 rounded-full ${isActive ? 'text-eu-blue' : 'text-gray-600'}`}>
            <User size={24} />
          </NavLink>
        </>
      )}
    </nav>
  );
}
