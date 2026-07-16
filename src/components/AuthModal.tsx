import React, { useCallback, useRef, useState } from 'react';
import { saveAuth, getErrorMessage } from '../utils/api';
import { AuthRepository } from '../infrastructure/repositories/AuthRepository';
import { AuthResponse, AuthTab } from '../types';
import { FormField } from './shared/FormField';
import { ErrorAlert } from './shared/ErrorAlert';
import { SubmitButton } from './shared/SubmitButton';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: (data: AuthResponse) => void;
  initialTab?: AuthTab;
}

const DISMISS_THRESHOLD = 120;

// ── Icon helpers ──────────────────────────────────────────────────────────────

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

const MailCheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7 text-[#E60023]">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

// ── Sub-component: password input with show/hide toggle ───────────────────────

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (val: string) => void;
  show: boolean;
  onToggle: () => void;
  required?: boolean;
  minLength?: number;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  id, value, onChange, show, onToggle, required, minLength,
}) => (
  <div className="relative flex items-center w-full">
    <input
      type={show ? 'text' : 'password'}
      id={id}
      placeholder="••••••••"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required={required}
      minLength={minLength}
      className="px-4 py-3 pr-12 rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] text-[14px] text-[#111] w-full input-focus-ring placeholder-[#767676]/70 shadow-xs focus:bg-white transition-colors"
    />
    <button
      type="button"
      onClick={onToggle}
      className="absolute right-3.5 bg-transparent border-none text-[#767676] cursor-pointer p-1 rounded-full hover:text-[#111] active:scale-90 transition-colors"
      aria-label="แสดงรหัสผ่าน"
    >
      {show ? <EyeOffIcon /> : <EyeIcon />}
    </button>
  </div>
);

// ── Main component ────────────────────────────────────────────────────────────

const INPUT_CLS = 'px-4 py-3 rounded-2xl border border-[#EFEFEF] bg-[#FAFAFA] text-[14px] text-[#111] w-full input-focus-ring placeholder-[#767676]/70 shadow-xs focus:bg-white transition-colors';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  onSuccess,
  initialTab = 'login',
}) => {
  const [activeTab, setActiveTab] = useState<AuthTab>(initialTab);
  const [showPassword, setShowPassword] = useState(false);

  // Login state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Register state
  const [regDisplayName, setRegDisplayName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regError, setRegError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [pendingMessage, setPendingMessage] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [resendInfo, setResendInfo] = useState('');

  // Drag-to-dismiss (mobile bottom sheet)
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isSnapping, setIsSnapping] = useState(false);
  const [entryDone, setEntryDone] = useState(false);
  const dragStartY = useRef<number | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const switchTab = (tab: AuthTab) => {
    setActiveTab(tab);
    setShowPassword(false);
    setLoginError('');
    setRegError('');
    setResendInfo('');
  };

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    // Only enable drag on mobile sheet (handle is hidden on sm+)
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 640px)').matches) {
      return;
    }
    dragStartY.current = e.clientY;
    setIsDragging(true);
    setIsSnapping(false);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (dragStartY.current === null) return;
    const delta = Math.max(0, e.clientY - dragStartY.current);
    setDragY(delta);
  }, []);

  const handlePointerUp = useCallback(() => {
    if (dragStartY.current === null) return;
    const offset = dragY;
    dragStartY.current = null;
    setIsDragging(false);

    if (offset > DISMISS_THRESHOLD) {
      onClose();
      return;
    }

    setIsSnapping(true);
    setDragY(0);
    window.setTimeout(() => setIsSnapping(false), 300);
  }, [dragY, onClose]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);
    try {
      const data = await AuthRepository.login({ username: loginUsername, password: loginPassword });
      saveAuth(data);
      onSuccess(data);
      onClose();
    } catch (err) {
      setLoginError(getErrorMessage(err) || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setResendInfo('');

    const usernameTrimmed = regUsername.trim();
    const emailTrimmed = regEmail.trim().toLowerCase();
    if (usernameTrimmed.length < 3) {
      setRegError('ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร');
      return;
    }
    if (!EMAIL_RE.test(emailTrimmed)) {
      setRegError('กรุณากรอกอีเมลให้ถูกต้อง');
      return;
    }
    if (regPassword.length <= 8) {
      setRegError('รหัสผ่านต้องมากกว่า 8 ตัวอักษร');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError('รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }

    setIsRegistering(true);
    try {
      const data = await AuthRepository.register({
        username: usernameTrimmed,
        email: emailTrimmed,
        password: regPassword,
        displayName: regDisplayName,
      });
      setPendingEmail(data.email);
      setPendingMessage(data.message);
    } catch (err) {
      setRegError(getErrorMessage(err) || 'เกิดข้อผิดพลาดในการสมัครสมาชิก');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleResend = async () => {
    if (!pendingEmail) return;
    setIsResending(true);
    setResendInfo('');
    try {
      const res = await AuthRepository.resendVerification(pendingEmail);
      setResendInfo(res.message);
    } catch (err) {
      setResendInfo(getErrorMessage(err) || 'ส่งอีเมลยืนยันไม่สำเร็จ');
    } finally {
      setIsResending(false);
    }
  };

  const sheetClassName = [
    'bg-white rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.12)] p-7 sm:p-8 w-full max-w-[420px] max-h-[90vh] overflow-y-auto relative border border-[#EFEFEF] modal-sheet',
    entryDone ? 'entry-done' : 'animate-slide-up',
    isDragging ? 'is-dragging' : '',
    isSnapping ? 'is-snapping' : '',
  ].filter(Boolean).join(' ');

  return (
    <div
      className="fixed inset-0 bg-neutral-900/30 backdrop-blur-md z-[500] flex items-center justify-center p-4 animate-fade-in modal-sheet-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        // Fade backdrop slightly as the sheet is dragged down
        backgroundColor: dragY > 0
          ? `rgba(23, 23, 23, ${Math.max(0.08, 0.3 - dragY / 800)})`
          : undefined,
      }}
    >
      <div
        ref={sheetRef}
        className={sheetClassName}
        style={{ ['--drag-y' as string]: `${dragY}px` }}
        onAnimationEnd={() => setEntryDone(true)}
      >
        {/* Mobile drag handle */}
        <div
          className="sm:hidden flex flex-col items-center pt-1 pb-3 -mt-2 cursor-grab active:cursor-grabbing select-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="button"
          aria-label="ลากลงเพื่อปิด"
        >
          <div className="w-12 h-1.5 bg-neutral-300/80 rounded-full" />
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-[#F0F0F0] hover:bg-[#E2E2E2] text-[#767676] hover:text-[#111] border border-[#EFEFEF] rounded-full w-8 h-8 cursor-pointer text-[14px] flex items-center justify-center transition-all duration-150 shadow-xs z-10"
          aria-label="ปิด"
        >
          ✕
        </button>

        {pendingEmail ? (
          <div className="space-y-5 pt-3 text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-[#FFF0F3] border border-[#FFE0E6] flex items-center justify-center">
              <MailCheckIcon />
            </div>
            <div className="space-y-2">
              <h2 className="text-[20px] font-bold text-[#111] tracking-tight">
                ตรวจสอบอีเมลของคุณ
              </h2>
              <p className="text-[13.5px] text-[#767676] leading-relaxed px-1">
                {pendingMessage}
              </p>
              <p className="text-[14px] text-[#111] font-semibold break-all bg-[#F7F7F7] rounded-2xl px-4 py-2.5 border border-[#EFEFEF]">
                {pendingEmail}
              </p>
            </div>
            {resendInfo && (
              <p className="text-[13px] text-[#767676]">{resendInfo}</p>
            )}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="w-full py-3 rounded-full border border-[#EFEFEF] bg-[#F7F7F7] text-[14px] font-semibold text-[#111] cursor-pointer hover:bg-[#EFEFEF] disabled:opacity-50 transition-colors"
              >
                {isResending ? 'กำลังส่งอีกครั้ง...' : 'ส่งอีเมลยืนยันอีกครั้ง'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingEmail('');
                  setPendingMessage('');
                  setResendInfo('');
                  switchTab('login');
                }}
                className="w-full py-3.5 rounded-full bg-[#E60023] text-white text-[14px] font-bold cursor-pointer hover:bg-[#AD081B] transition-colors"
              >
                ไปหน้าเข้าสู่ระบบ
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Brand header */}
            <div className="text-center mb-5 pt-1">
              <div className="mx-auto mb-3 w-11 h-11 rounded-full bg-[#F7F7F7] border border-[#EFEFEF] flex items-center justify-center shadow-xs">
                <img src="/Logo_pet.webp" alt="MINI HOUSE" className="w-6 h-6 object-cover rounded" />
              </div>
              <h2 className="text-[20px] font-bold text-[#111] tracking-tight">
                {activeTab === 'login' ? 'ยินดีต้อนรับกลับ!' : 'สร้างบัญชีใหม่'}
              </h2>
              <p className="text-[13px] text-[#767676] mt-1">
                {activeTab === 'login'
                  ? 'เข้าสู่ระบบเพื่อจัดการสัตว์เลี้ยงของคุณ'
                  : 'สมัครสมาชิกเพื่อลงทะเบียนสัตว์เลี้ยงในชุมชน'}
              </p>
            </div>

            {/* Tab switcher */}
            <div className="flex gap-1 bg-[#F7F7F7] border border-[#EFEFEF] rounded-full p-1 mb-5 shadow-xs">
              {(['login', 'register'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => switchTab(tab)}
                  className={`flex-1 py-2.5 rounded-full text-[13.5px] font-bold cursor-pointer transition-all duration-300 ${
                    activeTab === tab
                      ? 'bg-white text-[#111] shadow-xs border border-[#EFEFEF]'
                      : 'bg-transparent text-neutral-500 hover:text-neutral-700'
                  }`}
                >
                  {tab === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}
                </button>
              ))}
            </div>

            {/* ── Login form ───────────────────────────────────────────────── */}
            {activeTab === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                <FormField label="ชื่อผู้ใช้" htmlFor="loginUsername">
                  <input
                    type="text"
                    id="loginUsername"
                    placeholder="ชื่อผู้ใช้ของคุณ"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    required
                    className={INPUT_CLS}
                  />
                </FormField>

                <FormField label="รหัสผ่าน" htmlFor="loginPassword">
                  <PasswordInput
                    id="loginPassword"
                    value={loginPassword}
                    onChange={setLoginPassword}
                    show={showPassword}
                    onToggle={() => setShowPassword((v) => !v)}
                    required
                  />
                </FormField>

                {loginError && <ErrorAlert message={loginError} />}

                <div className="pt-1">
                  <SubmitButton
                    isLoading={isLoggingIn}
                    loadingLabel="กำลังเข้าสู่ระบบ..."
                    label="เข้าสู่ระบบ"
                    className="py-3.5 text-[14px]"
                  />
                </div>

                <p className="text-center text-[13px] text-neutral-400 pt-1">
                  ยังไม่มีบัญชี?{' '}
                  <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); switchTab('register'); }}
                    className="text-[#E60023] font-bold hover:underline"
                  >
                    สมัครสมาชิก
                  </a>
                </p>
              </form>
            )}

            {/* ── Register form ─────────────────────────────────────────────── */}
            {activeTab === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <FormField label="ชื่อที่แสดง" htmlFor="regDisplayName">
                  <input
                    type="text"
                    id="regDisplayName"
                    placeholder="ชื่อของคุณ"
                    value={regDisplayName}
                    onChange={(e) => setRegDisplayName(e.target.value)}
                    required
                    maxLength={20}
                    className={INPUT_CLS}
                  />
                </FormField>

                <FormField label="อีเมล" htmlFor="regEmail">
                  <input
                    type="email"
                    id="regEmail"
                    placeholder="you@example.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                    maxLength={255}
                    className={INPUT_CLS}
                  />
                </FormField>

                <FormField label="ชื่อผู้ใช้" htmlFor="regUsername">
                  <input
                    type="text"
                    id="regUsername"
                    placeholder="ชื่อผู้ใช้สำหรับเข้าสู่ระบบ (3–20 ตัวอักษร)"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    required
                    minLength={3}
                    maxLength={20}
                    className={INPUT_CLS}
                  />
                </FormField>

                <FormField label="รหัสผ่าน (มากกว่า 8 ตัวอักษร)" htmlFor="regPassword">
                  <PasswordInput
                    id="regPassword"
                    value={regPassword}
                    onChange={setRegPassword}
                    show={showPassword}
                    onToggle={() => setShowPassword((v) => !v)}
                    required
                    minLength={9}
                  />
                </FormField>

                <FormField label="ยืนยันรหัสผ่าน" htmlFor="regConfirmPassword">
                  <PasswordInput
                    id="regConfirmPassword"
                    value={regConfirmPassword}
                    onChange={setRegConfirmPassword}
                    show={showPassword}
                    onToggle={() => setShowPassword((v) => !v)}
                    required
                    minLength={9}
                  />
                </FormField>

                {regError && <ErrorAlert message={regError} />}

                <div className="pt-1">
                  <SubmitButton
                    isLoading={isRegistering}
                    loadingLabel="กำลังสร้างบัญชี..."
                    label="สร้างบัญชี"
                    className="py-3.5 text-[14px]"
                  />
                </div>

                <p className="text-center text-[13px] text-neutral-400 pt-1">
                  มีบัญชีอยู่แล้ว?{' '}
                  <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); switchTab('login'); }}
                    className="text-[#E60023] font-bold hover:underline"
                  >
                    เข้าสู่ระบบ
                  </a>
                </p>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};
