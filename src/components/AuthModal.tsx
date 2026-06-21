import React, { useState } from 'react';
import { apiCall, saveAuth, AuthResponse } from '../utils/api';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: (data: AuthResponse) => void;
  initialTab?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  onSuccess,
  initialTab = 'login',
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab);
  const [showPassword, setShowPassword] = useState(false);

  // Form Fields
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [regDisplayName, setRegDisplayName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regError, setRegError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    try {
      const data = await apiCall<AuthResponse>('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginUsername,
          password: loginPassword,
        }),
      });

      saveAuth(data);
      onSuccess(data);
      onClose();
    } catch (err: any) {
      setLoginError(err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setIsRegistering(true);

    const usernameTrimmed = regUsername.trim();

    // Username length check
    if (usernameTrimmed.length < 3) {
      setRegError('ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร');
      setIsRegistering(false);
      return;
    }

    // Password length > 8 check
    if (regPassword.length <= 8) {
      setRegError('รหัสผ่านต้องมากกว่า 8 ตัวอักษร');
      setIsRegistering(false);
      return;
    }

    // Confirm password match check
    if (regPassword !== regConfirmPassword) {
      setRegError('รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน');
      setIsRegistering(false);
      return;
    }

    try {
      const data = await apiCall<AuthResponse>('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: usernameTrimmed,
          password: regPassword,
          displayName: regDisplayName,
        }),
      });

      saveAuth(data);
      onSuccess(data);
      onClose();
    } catch (err: any) {
      setRegError(err.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก');
    } finally {
      setIsRegistering(false);
    }
  };

  const EYE_SVG = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
  );
  const EYE_OFF_SVG = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
  );

  return (
    <div
      className="fixed inset-0 bg-neutral-900/30 backdrop-blur-md z-[500] flex items-center justify-center p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-panel bg-white/80 backdrop-blur-xl rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.06)] p-8 w-full max-w-[420px] max-h-[90vh] overflow-y-auto relative animate-slide-up border border-white/60">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white/60 hover:bg-peach-light text-neutral-400 hover:text-peach-dark border border-cream-border rounded-full w-8 h-8 cursor-pointer text-[14px] flex items-center justify-center transition-all duration-300 shadow-xs"
          aria-label="ปิด"
        >
          ✕
        </button>

        {/* Tab Switcher */}
        <div className="flex gap-1 bg-white/40 border border-cream-border rounded-full p-1 mb-6 shadow-xs">
          <button
            onClick={() => {
              setActiveTab('login');
              setShowPassword(false);
            }}
            className={`flex-1 py-2.5 rounded-full text-[13.5px] font-bold cursor-pointer transition-all duration-300 ${
              activeTab === 'login'
                ? 'bg-white text-peach-dark shadow-xs border border-peach/10'
                : 'bg-transparent text-neutral-500 hover:text-neutral-700'
            }`}
          >
            เข้าสู่ระบบ
          </button>
          <button
            onClick={() => {
              setActiveTab('register');
              setShowPassword(false);
            }}
            className={`flex-1 py-2.5 rounded-full text-[13.5px] font-bold cursor-pointer transition-all duration-300 ${
              activeTab === 'register'
                ? 'bg-white text-peach-dark shadow-xs border border-peach/10'
                : 'bg-transparent text-neutral-500 hover:text-neutral-700'
            }`}
          >
            สมัครสมาชิก
          </button>
        </div>

        {/* Login Form */}
        {activeTab === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <h2 className="text-[20px] font-bold text-neutral-800 mb-5 text-center tracking-tight">ยินดีต้อนรับกลับ!</h2>
            
            <div className="flex flex-col gap-1.5">
              <label htmlFor="loginUsername" className="text-[13px] font-bold text-neutral-600 tracking-wide">ชื่อผู้ใช้</label>
              <input
                type="text"
                id="loginUsername"
                placeholder="ชื่อผู้ใช้ของคุณ"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                required
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label htmlFor="loginPassword" className="text-[13px] font-bold text-neutral-600 tracking-wide">รหัสผ่าน</label>
              <div className="relative flex items-center w-full">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="loginPassword"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  className="px-4 py-3 pr-12 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 bg-transparent border-none text-neutral-400 cursor-pointer p-1 rounded-full hover:text-peach-dark active:scale-90 transition-colors"
                  aria-label="แสดงรหัสผ่าน"
                >
                  {showPassword ? EYE_OFF_SVG : EYE_SVG}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="bg-[#fdecea] border border-[#f5c6cb] text-[#c62828] rounded-2xl p-4 text-[13px] shadow-xs">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-gradient-to-r from-peach to-peach-dark text-white rounded-2xl py-3.5 text-[14px] font-bold transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 shadow-[0_6px_20px_rgba(226,123,102,0.15)] hover:shadow-[0_10px_25px_rgba(226,123,102,0.25)] hover:-translate-y-[1px] active:translate-y-0"
            >
              {isLoggingIn ? (
                <>
                  <span className="inline-block w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin mr-1.5" />
                  กำลังเข้าสู่ระบบ...
                </>
              ) : (
                'เข้าสู่ระบบ'
              )}
            </button>
            
            <p className="text-center text-[13px] text-neutral-400 mt-2">
              ยังไม่มีบัญชี?{' '}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('register');
                  setLoginError('');
                }}
                className="text-peach-dark font-bold hover:underline"
              >
                สมัครสมาชิก
              </a>
            </p>
          </form>
        )}

        {/* Register Form */}
        {activeTab === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <h2 className="text-[20px] font-bold text-neutral-800 mb-5 text-center tracking-tight">สร้างบัญชีใหม่</h2>
            
            <div className="flex flex-col gap-1.5">
              <label htmlFor="regDisplayName" className="text-[13px] font-bold text-neutral-600 tracking-wide">ชื่อที่แสดง</label>
              <input
                type="text"
                id="regDisplayName"
                placeholder="ชื่อของคุณ"
                value={regDisplayName}
                onChange={(e) => setRegDisplayName(e.target.value)}
                required
                maxLength={50}
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label htmlFor="regUsername" className="text-[13px] font-bold text-neutral-600 tracking-wide">ชื่อผู้ใช้</label>
              <input
                type="text"
                id="regUsername"
                placeholder="ชื่อผู้ใช้สำหรับเข้าสู่ระบบ"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                required
                className="px-4 py-3 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label htmlFor="regPassword" className="text-[13px] font-bold text-neutral-600 tracking-wide">
                รหัสผ่าน (มากกว่า 8 ตัวอักษร)
              </label>
              <div className="relative flex items-center w-full">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="regPassword"
                  placeholder="••••••••"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                  minLength={9}
                  className="px-4 py-3 pr-12 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 bg-transparent border-none text-neutral-400 cursor-pointer p-1 rounded-full hover:text-peach-dark active:scale-90 transition-colors"
                  aria-label="แสดงรหัสผ่าน"
                >
                  {showPassword ? EYE_OFF_SVG : EYE_SVG}
                </button>
              </div>
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label htmlFor="regConfirmPassword" className="text-[13px] font-bold text-neutral-600 tracking-wide">ยืนยันรหัสผ่าน</label>
              <div className="relative flex items-center w-full">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="regConfirmPassword"
                  placeholder="••••••••"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  required
                  minLength={9}
                  className="px-4 py-3 pr-12 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 bg-transparent border-none text-neutral-400 cursor-pointer p-1 rounded-full hover:text-peach-dark active:scale-90 transition-colors"
                  aria-label="แสดงรหัสผ่าน"
                >
                  {showPassword ? EYE_OFF_SVG : EYE_SVG}
                </button>
              </div>
            </div>

            {regError && (
              <div className="bg-[#fdecea] border border-[#f5c6cb] text-[#c62828] rounded-2xl p-4 text-[13px] shadow-xs">
                {regError}
              </div>
            )}

            <button
              type="submit"
              disabled={isRegistering}
              className="w-full bg-gradient-to-r from-peach to-peach-dark text-white rounded-2xl py-3.5 text-[14px] font-bold transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 shadow-[0_6px_20px_rgba(226,123,102,0.15)] hover:shadow-[0_10px_25px_rgba(226,123,102,0.25)] hover:-translate-y-[1px] active:translate-y-0"
            >
              {isRegistering ? (
                <>
                  <span className="inline-block w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin mr-1.5" />
                  กำลังสร้างบัญชี...
                </>
              ) : (
                'สร้างบัญชี'
              )}
            </button>
            
            <p className="text-center text-[13px] text-neutral-400 mt-2">
              มีบัญชีอยู่แล้ว?{' '}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('login');
                  setRegError('');
                }}
                className="text-peach-dark font-bold hover:underline"
              >
                เข้าสู่ระบบ
              </a>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};
