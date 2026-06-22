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
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[22px] h-[22px]">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const UserIcon = ({ active }: { active: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[22px] h-[22px]">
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
    `flex flex-col items-center justify-center gap-0.5 flex-1 h-full pt-1 transition-colors ${
      active ? 'text-peach-dark' : 'text-neutral-400'
    }`;

  const labelCls = (active: boolean) =>
    `text-[10px] font-semibold leading-none ${active ? 'text-peach-dark' : 'text-neutral-400'}`;

  return (
    <div
      className="sm:hidden fixed bottom-0 left-0 right-0 z-[300] bg-white/95 backdrop-blur-xl border-t border-cream-border shadow-[0_-2px_20px_rgba(0,0,0,0.08)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center h-[60px]">

        {/* ── Home ───────────────────────────────────── */}
        <button
          onClick={() => { setProfileOpen(false); onNavigate('dataView'); }}
          className={tabCls(isHome)}
        >
          <HomeIcon active={isHome} />
          <span className={labelCls(isHome)}>หน้าแรก</span>
        </button>

        {/* ── Add (center FAB-style) ───────────────── */}
        <button
          onClick={() => { setProfileOpen(false); onNavigate('formView'); }}
          className="flex flex-col items-center justify-center flex-1 h-full pt-1 group"
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-md transition-all duration-200 group-active:scale-95 -mt-5 ${
            isAdd
              ? 'bg-peach-dark text-white shadow-[0_4px_16px_rgba(217,98,74,0.40)]'
              : 'bg-gradient-to-br from-peach to-peach-dark text-white shadow-[0_4px_12px_rgba(217,98,74,0.30)]'
          }`}>
            <PlusIcon />
          </div>
          <span className={`text-[10px] font-semibold leading-none mt-1 ${isAdd ? 'text-peach-dark' : 'text-neutral-400'}`}>
            เพิ่มสัตว์
          </span>
        </button>

        {/* ── Profile ─────────────────────────────── */}
        <div ref={menuRef} className="flex-1 h-full relative flex items-center justify-center">
          {user ? (
            <button
              onClick={() => setProfileOpen((v) => !v)}
              className="flex flex-col items-center justify-center gap-0.5 w-full h-full pt-1"
            >
              {/* Avatar circle */}
              <div className={`w-7 h-7 rounded-full bg-gradient-to-br from-peach to-peach-dark text-white text-[12px] font-bold flex items-center justify-center shadow-sm ring-2 transition-all ${
                profileOpen ? 'ring-peach-dark' : 'ring-transparent'
              }`}>
                {user.displayName.charAt(0).toUpperCase()}
              </div>
              <span className="text-[10px] font-semibold text-neutral-400 leading-none truncate max-w-[60px]">
                {user.displayName}
              </span>
            </button>
          ) : (
            <button
              onClick={() => onOpenAuth('login')}
              className={tabCls(false)}
            >
              <UserIcon active={false} />
              <span className={labelCls(false)}>เข้าสู่ระบบ</span>
            </button>
          )}

          {/* Profile popup menu */}
          {profileOpen && user && (
            <div className="absolute bottom-[calc(100%+8px)] right-3 w-[190px] bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.14)] border border-cream-border overflow-hidden animate-slide-up">
              {/* User info */}
              <div className="px-4 py-3 border-b border-cream-border">
                <p className="text-[13px] font-bold text-neutral-800 truncate">{user.displayName}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-[11px] text-neutral-400">@{user.username}</p>
                  {user.role === 'admin' && (
                    <span className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                      Admin
                    </span>
                  )}
                </div>
              </div>

              {/* Admin: reset password */}
              {user.role === 'admin' && (
                <button
                  onClick={() => { setProfileOpen(false); onResetPassword(); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-[13px] font-medium text-indigo-600 hover:bg-indigo-50 transition-colors border-b border-cream-border"
                >
                  <KeyIcon />
                  รีเซ็ตรหัสผ่านผู้ใช้
                </button>
              )}

              {/* Logout */}
              <button
                onClick={() => { setProfileOpen(false); onLogout(); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-[13px] font-medium text-red-500 hover:bg-red-50 transition-colors"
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
