import React, { useState } from 'react';
import { apiCall, getErrorMessage } from '../utils/api';
import { ToastType } from '../types';
import { FormField } from './shared/FormField';
import { ErrorAlert } from './shared/ErrorAlert';
import { SubmitButton } from './shared/SubmitButton';

interface ResetPasswordModalProps {
  onClose: () => void;
  onShowToast: (msg: string, type: ToastType) => void;
}

const INPUT_CLS =
  'px-4 py-3 rounded-2xl border border-cream-border bg-white/85 text-[14px] text-neutral-800 w-full input-focus-ring placeholder-neutral-400/70 shadow-xs';

export const ResetPasswordModal: React.FC<ResetPasswordModalProps> = ({
  onClose,
  onShowToast,
}) => {
  const [username, setUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (username.trim().length < 3) {
      setErrorMsg('ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร');
      return;
    }
    if (newPassword.length <= 8) {
      setErrorMsg('รหัสผ่านใหม่ต้องมากกว่า 8 ตัวอักษร');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('รหัสผ่านและการยืนยันไม่ตรงกัน');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiCall<{ message: string }>('/auth/reset-password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), newPassword }),
      });
      onShowToast(res.message, 'success');
      onClose();
    } catch (err) {
      setErrorMsg(getErrorMessage(err) || 'เกิดข้อผิดพลาด');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-neutral-900/30 backdrop-blur-md z-[500] flex items-center justify-center p-4 animate-fade-in modal-sheet-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="glass-panel bg-white/80 backdrop-blur-xl rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.06)] p-8 w-full max-w-[420px] relative animate-slide-up border border-white/60 modal-sheet">
        {/* Mobile drag handle */}
        <div className="sm:hidden w-12 h-1.5 bg-neutral-300/60 rounded-full mx-auto mb-5 -mt-3.5" />

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white/60 hover:bg-peach-light text-neutral-400 hover:text-peach-dark border border-cream-border rounded-full w-8 h-8 cursor-pointer text-[14px] flex items-center justify-center transition-all duration-300 shadow-xs z-10"
          aria-label="ปิด"
        >
          ✕
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shrink-0 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-white">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>
          <div>
            <h2 className="text-[18px] font-bold text-neutral-800 tracking-tight">รีเซ็ตรหัสผ่าน</h2>
            <p className="text-[12px] text-neutral-400">สำหรับ Admin เท่านั้น</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="ชื่อผู้ใช้ที่ต้องการรีเซ็ต" htmlFor="resetUsername">
            <input
              type="text"
              id="resetUsername"
              placeholder="ใส่ชื่อผู้ใช้ (username)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              maxLength={20}
              className={INPUT_CLS}
            />
          </FormField>

          <FormField label="รหัสผ่านใหม่ (มากกว่า 8 ตัวอักษร)" htmlFor="resetNewPassword">
            <div className="relative flex items-center w-full">
              <input
                type={showPassword ? 'text' : 'password'}
                id="resetNewPassword"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={9}
                maxLength={50}
                className={`${INPUT_CLS} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3.5 bg-transparent border-none text-neutral-400 cursor-pointer p-1 rounded-full hover:text-peach-dark transition-colors"
                aria-label="แสดงรหัสผ่าน"
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>
          </FormField>

          <FormField label="ยืนยันรหัสผ่านใหม่" htmlFor="resetConfirmPassword">
            <div className="relative flex items-center w-full">
              <input
                type={showPassword ? 'text' : 'password'}
                id="resetConfirmPassword"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={9}
                maxLength={50}
                className={`${INPUT_CLS} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3.5 bg-transparent border-none text-neutral-400 cursor-pointer p-1 rounded-full hover:text-peach-dark transition-colors"
                aria-label="แสดงรหัสผ่าน"
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>
          </FormField>

          {errorMsg && <ErrorAlert message={errorMsg} />}

          <SubmitButton
            isLoading={isSubmitting}
            loadingLabel="กำลังรีเซ็ต..."
            label="รีเซ็ตรหัสผ่าน"
            className="py-3.5 text-[14px]"
          />
        </form>
      </div>
    </div>
  );
};
