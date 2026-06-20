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
      className="fixed inset-0 bg-[#3D2B1F]/45 backdrop-blur-[6px] z-[500] flex items-center justify-center p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-[20px] shadow-[0_8px_40px_rgba(61,43,31,0.14)] p-9 w-full max-w-[440px] max-h-[90vh] overflow-y-auto relative animate-slide-up">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-cream-dark border-none rounded-full w-8 h-8 cursor-pointer text-[13px] text-neutral-500 flex items-center justify-center transition-all hover:bg-cream-border hover:text-[#3D2B1F]"
          aria-label="ปิด"
        >
          ✕
        </button>

        {/* Tab Switcher */}
        <div className="flex gap-1 bg-cream-dark rounded-full p-1 mb-6">
          <button
            onClick={() => {
              setActiveTab('login');
              setShowPassword(false);
            }}
            className={`flex-1 py-2 rounded-full text-[14px] font-medium cursor-pointer transition-all ${
              activeTab === 'login'
                ? 'bg-white text-peach-dark shadow-sm font-semibold'
                : 'bg-transparent text-[#8A7060]'
            }`}
          >
            เข้าสู่ระบบ
          </button>
          <button
            onClick={() => {
              setActiveTab('register');
              setShowPassword(false);
            }}
            className={`flex-1 py-2 rounded-full text-[14px] font-medium cursor-pointer transition-all ${
              activeTab === 'register'
                ? 'bg-white text-peach-dark shadow-sm font-semibold'
                : 'bg-transparent text-[#8A7060]'
            }`}
          >
            สมัครสมาชิก
          </button>
        </div>

        {/* Login Form */}
        {activeTab === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <h2 className="text-[20px] font-bold text-[#3D2B1F] mb-5 text-center">ยินดีต้อนรับกลับ!</h2>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="loginUsername" className="text-[13px] font-bold text-[#3D2B1F]">ชื่อผู้ใช้</label>
              <input
                type="text"
                id="loginUsername"
                placeholder="ชื่อผู้ใช้ของคุณ"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                required
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="loginPassword" className="text-[13px] font-bold text-[#3D2B1F]">รหัสผ่าน</label>
              <div className="relative flex items-center w-full">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="loginPassword"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  className="p-3 pr-11 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 bg-transparent border-none text-neutral-500 cursor-pointer p-1 rounded-full hover:text-peach-dark active:scale-90"
                  aria-label="แสดงรหัสผ่าน"
                >
                  {showPassword ? EYE_OFF_SVG : EYE_SVG}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="bg-[#fdecea] border border-[#f5c6cb] text-[#c62828] rounded-[14px] p-3 text-[13px]">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="btn btn-primary w-full bg-gradient-to-r from-peach to-peach-dark text-white rounded-full py-3.5 text-[14px] font-semibold transition-all duration-250 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(232,132,90,0.35)]"
            >
              {isLoggingIn ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </button>
            <p className="text-center text-[13px] text-neutral-500">
              ยังไม่มีบัญชี?{' '}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('register');
                  setLoginError('');
                }}
                className="text-peach-dark font-semibold hover:underline"
              >
                สมัครสมาชิก
              </a>
            </p>
          </form>
        )}

        {/* Register Form */}
        {activeTab === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <h2 className="text-[20px] font-bold text-[#3D2B1F] mb-5 text-center">สร้างบัญชีใหม่</h2>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="regDisplayName" className="text-[13px] font-bold text-[#3D2B1F]">ชื่อที่แสดง</label>
              <input
                type="text"
                id="regDisplayName"
                placeholder="ชื่อของคุณ"
                value={regDisplayName}
                onChange={(e) => setRegDisplayName(e.target.value)}
                required
                maxLength={50}
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="regUsername" className="text-[13px] font-bold text-[#3D2B1F]">ชื่อผู้ใช้</label>
              <input
                type="text"
                id="regUsername"
                placeholder="ชื่อผู้ใช้สำหรับเข้าสู่ระบบ"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                required
                className="p-3 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="regPassword" className="text-[13px] font-bold text-[#3D2B1F]">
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
                  className="p-3 pr-11 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 bg-transparent border-none text-neutral-500 cursor-pointer p-1 rounded-full hover:text-peach-dark active:scale-90"
                  aria-label="แสดงรหัสผ่าน"
                >
                  {showPassword ? EYE_OFF_SVG : EYE_SVG}
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="regConfirmPassword" className="text-[13px] font-bold text-[#3D2B1F]">ยืนยันรหัสผ่าน</label>
              <div className="relative flex items-center w-full">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="regConfirmPassword"
                  placeholder="••••••••"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  required
                  minLength={9}
                  className="p-3 pr-11 border border-cream-border rounded-[14px] bg-[#FFFCF9] text-[14px] text-[#3D2B1F] w-full input-focus-ring"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 bg-transparent border-none text-neutral-500 cursor-pointer p-1 rounded-full hover:text-peach-dark active:scale-90"
                  aria-label="แสดงรหัสผ่าน"
                >
                  {showPassword ? EYE_OFF_SVG : EYE_SVG}
                </button>
              </div>
            </div>

            {regError && (
              <div className="bg-[#fdecea] border border-[#f5c6cb] text-[#c62828] rounded-[14px] p-3 text-[13px]">
                {regError}
              </div>
            )}

            <button
              type="submit"
              disabled={isRegistering}
              className="btn btn-primary w-full bg-gradient-to-r from-peach to-peach-dark text-white rounded-full py-3.5 text-[14px] font-semibold transition-all duration-250 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(232,132,90,0.35)]"
            >
              {isRegistering ? 'กำลังสร้างบัญชี...' : 'สร้างบัญชี'}
            </button>
            <p className="text-center text-[13px] text-neutral-500">
              มีบัญชีอยู่แล้ว?{' '}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('login');
                  setRegError('');
                }}
                className="text-peach-dark font-semibold hover:underline"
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
