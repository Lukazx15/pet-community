import React from 'react';

interface SubmitButtonProps {
  isLoading: boolean;
  loadingLabel: string;
  label: string;
  className?: string;
}

export const SubmitButton: React.FC<SubmitButtonProps> = ({
  isLoading,
  loadingLabel,
  label,
  className = '',
}) => (
  <button
    type="submit"
    disabled={isLoading}
    className={`w-full bg-gradient-to-r from-peach to-peach-dark text-white rounded-2xl font-bold transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 shadow-[0_6px_20px_rgba(226,123,102,0.15)] hover:shadow-[0_10px_25px_rgba(226,123,102,0.25)] hover:-translate-y-[1px] active:translate-y-0 ${className}`}
  >
    {isLoading ? (
      <>
        <span className="inline-block w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin mr-1.5" />
        {loadingLabel}
      </>
    ) : (
      label
    )}
  </button>
);
