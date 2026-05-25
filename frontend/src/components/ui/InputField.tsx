import React from 'react';

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const InputField: React.FC<InputFieldProps> = ({ label, className = '', ...props }) => {
  return (
    <div className="w-full flex flex-col gap-2">
      {label && <span className="form-label">{label}</span>}
      <input
        className={`cc-input ${className}`}
        {...props}
      />
    </div>
  );
};
