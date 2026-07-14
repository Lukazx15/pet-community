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
    className={`w-full bg-[#E60023] hover:bg-[#AD081B] text-white rounded-full font-bold transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 shadow-sm hover:-translate-y-[1px] active:translate-y-0 ${className}`}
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
