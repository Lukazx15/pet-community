import React, { useEffect } from 'react';
import { ToastType } from '../types';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

const STYLE_CONFIG: Record<ToastType, { bg: string; icon: React.ReactNode }> = {
  success: {
    bg: 'bg-[#ECFDF5] border-[#D1FAE5] text-[#065F46]',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 text-emerald-500 shrink-0">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  error: {
    bg: 'bg-[#FDF2F2] border-[#FDE8E8] text-[#9B1C1C]',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 text-red-500 shrink-0">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
  },
  default: {
    bg: 'bg-[#F9FAFB] border-[#E5E7EB] text-[#374151]',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 text-gray-500 shrink-0">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
};

export const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const { bg, icon } = STYLE_CONFIG[type] ?? STYLE_CONFIG.default;

  return (
    <div className={`fixed bottom-[88px] sm:bottom-7 left-1/2 -translate-x-1/2 sm:left-auto sm:right-7 sm:translate-x-0 px-5 py-4 rounded-[20px] text-[14px] font-bold shadow-[0_10px_30px_rgba(0,0,0,0.10)] border z-[1000] animate-toast-in w-[calc(100%-32px)] sm:w-auto sm:max-w-[340px] flex items-center gap-3 backdrop-blur-md ${bg}`}>
      {icon}
      <span className="leading-tight">{message}</span>
    </div>
  );
};
