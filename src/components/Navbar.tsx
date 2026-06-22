import React, { useState } from 'react';
import { User } from '../utils/api';
import { ViewType, AuthTab } from '../types';

interface NavbarProps {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  user: User | null;
  onOpenAuth: (tab: AuthTab) => void;
  onLogout: () => void;
  onResetPassword: () => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
}

// ── Icon helpers ──────────────────────────────────────────────────────────────

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const BackIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
    <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
  </svg>
);

const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const LogoutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

// ── Component ─────────────────────────────────────────────────────────────────

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  user,
  onOpenAuth,
  onLogout,
  onResetPassword,
  searchTerm,
  onSearchChange,
}) => {
  const [_menuOpen, setMenuOpen] = useState(false); // reserved for future mobile menu

  const isFormView = currentView === 'formView' || currentView === 'detailView';

  return (
    <nav
      className="glass-panel sticky top-0 z-[200] px-4 md:px-6 h-[60px] md:h-[68px] shadow-[0_1px_0_rgba(0,0,0,0.06),0_4px_20px_rgba(0,0,0,0.04)] border-b border-white/60"
      style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', alignItems: 'center', gap: '12px' }}
    >
      {/* ── Col 1: Brand ───────────────────────────────────────────────── */}
      <button
        onClick={() => setCurrentView('dataView')}
        className="flex items-center gap-2.5 shrink-0 group justify-self-start"
      >
        <div className="w-9 h-9 rounded-xl overflow-hidden border border-peach/20 shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3 bg-peach-light flex items-center justify-center">
          <img src="/Logo_pet.webp" alt="MINI HOUSE" className="w-full h-full object-cover" />
        </div>
        <span className="hidden md:block text-[17px] font-extrabold tracking-tight bg-gradient-to-r from-peach-dark to-pastel-purple-dark bg-clip-text text-transparent">
          MINI HOUSE
        </span>
      </button>

      {/* ── Col 2: Search bar (desktop/tablet) ────────────────────────── */}
      <div className={`hidden md:block w-full transition-all duration-300 ease-out origin-center ${
        isFormView ? 'opacity-0 scale-95 -translate-y-2 pointer-events-none' : 'opacity-100 scale-100 translate-y-0'
      }`}>
        <div className="relative group">
          <span className="search-icon absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none">
            <SearchIcon />
          </span>
          <input
            type="text"
            id="navbar-search"
            placeholder="ค้นหาสัตว์เลี้ยง โซน หรือเจ้าของ..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="navbar-search-input w-full pl-10 pr-10 py-2.5 rounded-full border border-cream-border bg-cream-dark/70 text-[14px] text-neutral-800 focus:outline-none transition-all placeholder-neutral-400 font-prompt"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="search-clear-btn absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-neutral-200 hover:bg-neutral-300 flex items-center justify-center text-neutral-600 text-[11px]"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* ── Col 3: Actions (desktop/tablet) ─────────────────────────────── */}
      <div className="hidden md:flex items-center gap-2 justify-self-end">

        {/* Add / Back button */}
        <button
          onClick={() => setCurrentView(isFormView ? 'dataView' : 'formView')}
          className={`hidden md:inline-flex items-center gap-1.5 px-2.5 lg:px-4 py-2 rounded-full text-[13px] font-semibold transition-all duration-300 border cursor-pointer ${
            isFormView
              ? 'bg-neutral-100 text-neutral-600 border-neutral-200 hover:bg-neutral-200'
              : 'bg-peach-dark text-white border-transparent hover:bg-peach-mid shadow-[0_4px_12px_rgba(217,98,74,0.35)] hover:-translate-y-[1px] active:translate-y-0'
          }`}
        >
          {isFormView ? <><BackIcon /> <span className="hidden lg:inline">กลับ</span></> : <><PlusIcon /> <span className="hidden lg:inline">ลงทะเบียนสัตว์</span></>}
        </button>

        {/* Auth section */}
        {!user ? (
          <div className="flex gap-1.5">
            <button
              onClick={() => onOpenAuth('login')}
              className="px-4 py-2 rounded-full text-[13px] font-semibold text-neutral-600 bg-white border border-cream-border hover:bg-cream-dark transition-all cursor-pointer shadow-sm hover:-translate-y-[1px] active:translate-y-0"
            >
              เข้าสู่ระบบ
            </button>
            <button
              onClick={() => onOpenAuth('register')}
              className="hidden lg:block px-4 py-2 rounded-full text-[13px] font-semibold text-white bg-neutral-800 hover:bg-neutral-700 transition-all cursor-pointer shadow-sm hover:-translate-y-[1px] active:translate-y-0"
            >
              สมัครสมาชิก
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {/* Avatar chip */}
            <div className="flex items-center gap-2 bg-white/80 p-1 lg:pr-3 rounded-full border border-cream-border shadow-sm">
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-peach to-peach-dark text-white text-[12px] font-bold flex items-center justify-center shrink-0 shadow-sm">
                {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
              </span>
              <span className="text-[13px] font-semibold text-neutral-700 hidden lg:block max-w-[80px] truncate">
                {user.displayName}
              </span>
              {user.role === 'admin' && (
                <span className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                  Admin
                </span>
              )}
            </div>
            {/* Admin: reset password button */}
            {user.role === 'admin' && (
              <button
                onClick={onResetPassword}
                className="w-8 h-8 rounded-full bg-transparent text-neutral-400 hover:text-indigo-500 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 flex items-center justify-center transition-all cursor-pointer"
                title="รีเซ็ตรหัสผ่านผู้ใช้"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                  <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
                </svg>
              </button>
            )}
            <button
              onClick={onLogout}
              className="w-8 h-8 rounded-full bg-transparent text-neutral-400 hover:text-red-500 hover:bg-red-50 border border-transparent hover:border-red-200 flex items-center justify-center transition-all cursor-pointer"
              title="ออกจากระบบ"
            >
              <LogoutIcon />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};
