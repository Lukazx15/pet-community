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
    <nav className="navbar sticky top-0 z-[200] bg-[#FFFDF9]/92 backdrop-blur-md border-b border-cream-border px-4 md:px-8 h-16 flex items-center justify-between gap-4 shadow-[0_2px_8px_rgba(61,43,31,0.06)]">
      {/* Brand Logo */}
      <div className="flex items-center gap-2.5 shrink-0 cursor-pointer" onClick={() => setCurrentView('dataView')}>
        <img src="/Logo_pet.webp" alt="MINI HOUSE" className="w-[75px] h-[75px] object-contain rounded-lg" />
        <span className="text-[30px] font-bold text-peach-dark tracking-[-0.3px]"></span>
      </div>

      {/* Nav Center */}
      <div className="hidden md:flex gap-1">
        <button
          onClick={() => setCurrentView('dataView')}
          className={`nav-item cursor-pointer text-[14px] font-medium px-[18px] py-2 rounded-full transition-all duration-250 ease-out inline-flex items-center gap-1.5 ${
            currentView === 'dataView'
              ? 'bg-peach-light text-peach-dark font-semibold'
              : 'text-neutral-500 hover:bg-cream-dark hover:text-[#3D2B1F]'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 stroke-current"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          ดูสัตว์เลี้ยง
        </button>
        <button
          onClick={() => setCurrentView('formView')}
          className={`nav-item cursor-pointer text-[14px] font-medium px-[18px] py-2 rounded-full transition-all duration-250 ease-out inline-flex items-center gap-1.5 ${
            currentView === 'formView'
              ? 'bg-peach-light text-peach-dark font-semibold'
              : 'text-neutral-500 hover:bg-cream-dark hover:text-[#3D2B1F]'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 stroke-current"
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
            className="btn btn-ghost bg-transparent text-neutral-500 border-1.5 border-cream-border rounded-full px-5 py-2.5 text-[14px] font-medium transition-all duration-250 cursor-pointer hover:bg-cream-dark hover:border-peach-light hover:text-[#3D2B1F]"
          >
            เข้าสู่ระบบ
          </button>
        ) : (
          <div className="flex items-center gap-2.5">
            {/* User Chip */}
            <div className="flex items-center gap-2 bg-cream-dark pl-1.5 pr-3 py-1.2 rounded-full border border-cream-border">
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-peach to-peach-dark text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
              </span>
              <span className="text-[13px] font-medium text-[#3D2B1F]">
                {user.displayName}
              </span>
              {user.role === 'admin' && (
                <span className="bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white text-[10px] font-bold px-[7px] py-[2px] rounded-full uppercase tracking-wider shrink-0">
                  Admin
                </span>
              )}
            </div>
            {/* Logout button */}
            <button
              onClick={onLogout}
              className="btn btn-ghost btn-sm bg-transparent text-neutral-500 border-1.5 border-cream-border rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-250 cursor-pointer hover:bg-cream-dark hover:border-peach-light hover:text-[#3D2B1F]"
            >
              ออกจากระบบ
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};
