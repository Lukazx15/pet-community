import React, { useState, useRef, useEffect } from 'react';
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
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const HomeIcon = ({ active }: { active: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[22px] h-[22px]">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const BellIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
);

const MessageIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);

const ChevronDownIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const LogoutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

const KeyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isFormView = currentView === 'formView' || currentView === 'detailView';
  const isHome = currentView === 'dataView';

  // Close menu when clicking outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

  return (
    <nav
      className="sticky top-0 z-[200] bg-white shadow-[0_1px_0_rgba(0,0,0,0.08)] h-[56px] md:h-[64px]"
      style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', alignItems: 'center', gap: '8px', padding: '0 12px' }}
    >
      {/* ── Col 1: Logo + Home/Create ─────────────────────────────────── */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Logo */}
        <button
          onClick={() => setCurrentView('dataView')}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#F0F0F0] transition-colors shrink-0"
        >
          <img src="/Logo_pet.webp" alt="MINI HOUSE" className="w-6 h-6 object-cover rounded" />
        </button>

        {/* Home tab */}
        <button
          onClick={() => setCurrentView('dataView')}
          className={`hidden md:inline-flex items-center gap-1 px-4 py-2 rounded-full text-[15px] font-semibold transition-all ${
            isHome
              ? 'bg-[#111] text-white'
              : 'text-[#111] hover:bg-[#F0F0F0]'
          }`}
        >
          หน้าแรก
        </button>

        {/* Create tab */}
        <button
          onClick={() => setCurrentView(isFormView ? 'dataView' : 'formView')}
          className={`hidden md:inline-flex items-center gap-1 px-4 py-2 rounded-full text-[15px] font-semibold transition-all ${
            isFormView
              ? 'bg-[#111] text-white'
              : 'text-[#111] hover:bg-[#F0F0F0]'
          }`}
        >
          สร้าง
        </button>
      </div>

      {/* ── Col 2: Search bar (desktop/tablet) ────────────────────────── */}
      <div className={`hidden md:block w-full transition-all duration-200 ${
        isFormView ? 'opacity-40 pointer-events-none' : 'opacity-100'
      }`}>
        <div className="relative group max-w-[680px] mx-auto">
          <span className="pinterest-search-icon">
            <SearchIcon />
          </span>
          <input
            type="text"
            id="navbar-search"
            placeholder="ค้นหาสัตว์เลี้ยง โซน หรือเจ้าของ..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pinterest-search"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="search-clear-btn absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#767676] hover:bg-[#111] flex items-center justify-center text-white text-[11px]"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* ── Col 3: Action icons (desktop/tablet) ──────────────────────── */}
      <div className="hidden md:flex items-center gap-0.5 justify-self-end">

        {/* Bell icon */}
        <button className="nav-icon-btn" title="การแจ้งเตือน">
          <BellIcon />
        </button>

        {/* Message icon */}
        <button className="nav-icon-btn" title="ข้อความ">
          <MessageIcon />
        </button>

        {/* Auth section */}
        {!user ? (
          <button
            onClick={() => onOpenAuth('login')}
            className="nav-icon-btn"
            title="เข้าสู่ระบบ"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
          </button>
        ) : (
          <div ref={menuRef} className="relative">
            <button
              onClick={() => setMenuOpen(v => !v)}
              className="flex items-center gap-1 p-1 rounded-full hover:bg-[#F0F0F0] transition-colors"
            >
              {/* Avatar */}
              <span className="w-7 h-7 rounded-full bg-[#E60023] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
              </span>
              <ChevronDownIcon />
            </button>

            {/* Dropdown menu */}
            {menuOpen && (
              <div className="absolute top-[calc(100%+4px)] right-0 w-[220px] bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.15)] border border-[#EFEFEF] overflow-hidden animate-fade-in z-[300]">
                {/* User info */}
                <div className="px-4 py-3 border-b border-[#EFEFEF]">
                  <p className="text-[14px] font-bold text-[#111] truncate">{user.displayName}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <p className="text-[12px] text-[#767676]">@{user.username}</p>
                    {user.role === 'admin' && (
                      <span className="bg-[#111] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                        Admin
                      </span>
                    )}
                  </div>
                </div>

                {/* Admin: reset password */}
                {user.role === 'admin' && (
                  <button
                    onClick={() => { setMenuOpen(false); onResetPassword(); }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-[13px] font-medium text-[#111] hover:bg-[#F0F0F0] transition-colors"
                  >
                    <KeyIcon />
                    รีเซ็ตรหัสผ่านผู้ใช้
                  </button>
                )}

                {/* Logout */}
                <button
                  onClick={() => { setMenuOpen(false); onLogout(); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-[13px] font-medium text-[#111] hover:bg-[#F0F0F0] transition-colors border-t border-[#EFEFEF]"
                >
                  <LogoutIcon />
                  ออกจากระบบ
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};
