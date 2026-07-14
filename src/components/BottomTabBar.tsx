import React, { useState, useEffect, useRef } from 'react';
import { User } from '../utils/api';
import { ViewType, AuthTab } from '../types';

interface BottomTabBarProps {
  currentView: ViewType;
  user: User | null;
  onNavigate: (view: ViewType) => void;
  onOpenAuth: (tab: AuthTab) => void;
  onLogout: () => void;
  onResetPassword: () => void;
}

// ── Tab icons ─────────────────────────────────────────────────────────────────
const HomeIcon = ({ active }: { active: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const SearchIcon = ({ active }: { active: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? "3" : "2"} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const UserIcon = ({ active }: { active: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);

const KeyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
  </svg>
);

const LogoutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

// ── Component ──────────────────────────────────────────────────────────────────
export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  currentView,
  user,
  onNavigate,
  onOpenAuth,
  onLogout,
  onResetPassword,
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close profile menu when tapping outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    if (profileOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [profileOpen]);

  const isHome = currentView === 'dataView' || currentView === 'detailView';
  const isAdd  = currentView === 'formView';

  const tabCls = (active: boolean) =>
    `flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors ${
      active ? 'text-[#111]' : 'text-[#ADADAD]'
    }`;

  return (
    <div
      className="md:hidden fixed bottom-0 left-0 right-0 z-[300] bg-white border-t border-[#EFEFEF]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center h-[52px]">

        {/* ── Home ───────────────────────────────────── */}
        <button
          onClick={() => { setProfileOpen(false); onNavigate('dataView'); }}
          className={tabCls(isHome)}
        >
          <HomeIcon active={isHome} />
        </button>

        {/* ── Search (scrolls to search / focuses input) ──── */}
        <button
          onClick={() => { setProfileOpen(false); onNavigate('dataView'); }}
          className={tabCls(false)}
        >
          <SearchIcon active={false} />
        </button>

        {/* ── Add ─────────────────────────────────────── */}
        <button
          onClick={() => { setProfileOpen(false); onNavigate('formView'); }}
          className={tabCls(isAdd)}
        >
          <PlusIcon />
        </button>

        {/* ── Profile ─────────────────────────────── */}
        <div ref={menuRef} className="flex-1 h-full relative flex items-center justify-center">
          {user ? (
            <button
              onClick={() => setProfileOpen((v) => !v)}
              className="flex items-center justify-center w-full h-full"
            >
              {/* Avatar circle */}
              <div className={`w-7 h-7 rounded-full bg-[#E60023] text-white text-[12px] font-bold flex items-center justify-center ring-2 transition-all ${
                profileOpen ? 'ring-[#111]' : 'ring-transparent'
              }`}>
                {user.displayName.charAt(0).toUpperCase()}
              </div>
            </button>
          ) : (
            <button
              onClick={() => onOpenAuth('login')}
              className={tabCls(false)}
            >
              <UserIcon active={false} />
            </button>
          )}

          {/* Profile popup menu */}
          {profileOpen && user && (
            <div className="absolute bottom-[calc(100%+8px)] right-3 w-[190px] bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.15)] border border-[#EFEFEF] overflow-hidden animate-slide-up z-[400]">
              {/* User info */}
              <div className="px-4 py-3 border-b border-[#EFEFEF]">
                <p className="text-[13px] font-bold text-[#111] truncate">{user.displayName}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-[11px] text-[#767676]">@{user.username}</p>
                  {user.role === 'admin' && (
                    <span className="bg-[#111] text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                      Admin
                    </span>
                  )}
                </div>
              </div>

              {/* Admin: reset password */}
              {user.role === 'admin' && (
                <button
                  onClick={() => { setProfileOpen(false); onResetPassword(); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-[13px] font-medium text-[#111] hover:bg-[#F0F0F0] transition-colors border-b border-[#EFEFEF]"
                >
                  <KeyIcon />
                  รีเซ็ตรหัสผ่านผู้ใช้
                </button>
              )}

              {/* Logout */}
              <button
                onClick={() => { setProfileOpen(false); onLogout(); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-[13px] font-medium text-[#111] hover:bg-[#F0F0F0] transition-colors"
              >
                <LogoutIcon />
                ออกจากระบบ
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
