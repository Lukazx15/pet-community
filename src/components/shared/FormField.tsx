import React from 'react';

interface FormFieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  required,
  children,
  className = '',
}) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label htmlFor={htmlFor} className="text-[13px] font-bold text-neutral-600 tracking-wide">
      {label}
      {required && <span className="text-peach-dark ml-0.5">*</span>}
    </label>
    {children}
  </div>
);
