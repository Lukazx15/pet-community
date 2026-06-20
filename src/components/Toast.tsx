import React, { useEffect } from 'react';

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'default';
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgClass =
    type === 'success'
      ? 'bg-[#2e7d32]'
      : type === 'error'
      ? 'bg-[#c62828]'
      : 'bg-[#3D2B1F]';

  return (
    <div
      className={`fixed bottom-7 right-7 text-white px-5 py-3.5 rounded-[14px] text-[14px] font-medium shadow-2xl z-[1000] animate-toast-in max-w-[320px] ${bgClass}`}
    >
      {message}
    </div>
  );
};
