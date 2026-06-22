import React from 'react';

interface ErrorAlertProps {
  message: string;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({ message }) => (
  <div className="bg-[#fdecea] border border-[#f5c6cb] text-[#c62828] rounded-2xl p-4 text-[13px] shadow-xs">
    {message}
  </div>
);
