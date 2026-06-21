import React from 'react';
import { User } from '../utils/api';


interface NavbarProps {
  currentView: 'dataView' | 'formView';
  setCurrentView: (view: 'dataView' | 'formView') => void;
  user: User | null;
  onOpenAuth: (tab: 'login' | 'register') => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  user,
  onOpenAuth,
  onLogout,
}) => {
  return (
    <nav className="glass-panel sticky top-4 mx-4 md:mx-8 my-4 rounded-[20px] z-[200] px-5 h-16 flex items-center justify-between gap-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300">
      {/* Brand Logo */}
      <div 
        className="flex items-center gap-3 shrink-0 cursor-pointer group" 
        onClick={() => setCurrentView('dataView')}
      >
        <div className="relative w-10 h-10 overflow-hidden rounded-xl bg-peach-light flex items-center justify-center border border-peach/20 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3 shadow-sm">
          <img src="/Logo_pet.webp" alt="MINI HOUSE" className="w-full h-full object-cover" />
        </div>
        <span className="text-[18px] font-extrabold tracking-tight bg-gradient-to-r from-peach-dark to-indigo-400 bg-clip-text text-transparent transition-all duration-300 group-hover:opacity-90">
          MINI HOUSE
        </span>
      </div>

      {/* Nav Center */}
      <div className="hidden md:flex gap-2">
        <button
          onClick={() => setCurrentView('dataView')}
          className={`nav-item cursor-pointer text-[14px] font-medium px-5 py-2 rounded-full transition-all duration-300 ease-out inline-flex items-center gap-2 hover:-translate-y-[1px] active:translate-y-0 ${
            currentView === 'dataView'
              ? 'bg-peach-light text-peach-dark font-semibold shadow-[0_4px_12px_rgba(226,123,102,0.12)] border border-peach/20'
              : 'text-neutral-500 hover:bg-white/50 hover:text-neutral-800 border border-transparent'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-3.8 h-3.8 stroke-current"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          ดูสัตว์เลี้ยง
        </button>
        <button
          onClick={() => setCurrentView('formView')}
          className={`nav-item cursor-pointer text-[14px] font-medium px-5 py-2 rounded-full transition-all duration-300 ease-out inline-flex items-center gap-2 hover:-translate-y-[1px] active:translate-y-0 ${
            currentView === 'formView'
              ? 'bg-peach-light text-peach-dark font-semibold shadow-[0_4px_12px_rgba(226,123,102,0.12)] border border-peach/20'
              : 'text-neutral-500 hover:bg-white/50 hover:text-neutral-800 border border-transparent'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-3.8 h-3.8 stroke-current"
          >
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          ลงทะเบียน
        </button>
      </div>

      {/* Nav Auth/User */}
      <div className="flex items-center gap-2.5 shrink-0">
        {!user ? (
          <button
            onClick={() => onOpenAuth('login')}
            className="btn btn-ghost bg-white/80 text-neutral-600 border border-cream-border rounded-full px-5 py-2 text-[13px] font-semibold transition-all duration-300 cursor-pointer hover:bg-peach-light hover:border-peach/30 hover:text-peach-dark shadow-sm hover:-translate-y-[1px] active:translate-y-0"
          >
            เข้าสู่ระบบ
          </button>
        ) : (
          <div className="flex items-center gap-3">
            {/* User Chip */}
            <div className="flex items-center gap-2.5 bg-white/60 pl-1.5 pr-3 py-1.5 rounded-full border border-cream-border shadow-sm">
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-peach to-peach-dark text-white text-[12px] font-bold flex items-center justify-center shrink-0 shadow-sm">
                {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
              </span>
              <span className="text-[13px] font-semibold text-neutral-700">
                {user.displayName}
              </span>
              {user.role === 'admin' && (
                <span className="bg-gradient-to-r from-indigo-400 to-indigo-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 shadow-xs">
                  Admin
                </span>
              )}
            </div>
            {/* Logout button */}
            <button
              onClick={onLogout}
              className="btn btn-ghost btn-sm bg-transparent text-neutral-500 hover:text-red-500 border border-transparent hover:border-red-200 hover:bg-red-50/50 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all duration-300 cursor-pointer"
            >
              ออกจากระบบ
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

