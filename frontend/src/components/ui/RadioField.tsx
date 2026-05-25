import React from 'react';

interface RadioFieldProps {
  id: string | number;
  name: string;
  text: string;
  icon?: string;
  checked: boolean;
  onChange: () => void;
}

export const RadioField: React.FC<RadioFieldProps> = ({ id, name, text, icon, checked, onChange }) => {
  return (
    <label
      htmlFor={String(id)}
      className={`quiz-option w-full flex items-center justify-between cursor-pointer ${checked ? 'selected' : ''}`}
    >
      <div className="flex items-center gap-4">
        {icon && <span className="text-xl">{icon}</span>}
        <span className="text-sm font-medium text-gray-200">{text}</span>
      </div>
      <input
        type="radio"
        id={String(id)}
        name={name}
        checked={checked}
        onChange={onChange}
        className="hidden"
      />
      {/* Кастомный Radio круг */}
      <div className={`quiz-check w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200`}
      >
        {checked && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
      </div>
    </label>
  );
};
