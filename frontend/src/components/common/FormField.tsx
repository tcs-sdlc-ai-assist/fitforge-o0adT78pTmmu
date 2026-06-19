import React from 'react';
import clsx from 'clsx';

export interface FormFieldProps {
  label: string;
  name: string;
  type?: string;
  value: string | number;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  error?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder,
  disabled = false,
}) => {
  const inputId = `field-${name}`;
  const errorId = `${inputId}-error`;

  return (
    <div className="mb-4">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-gray-700 mb-1"
      >
        {label}
        {required && <span className="text-error ml-1">*</span>}
      </label>
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={clsx(
          'block w-full rounded-lg border px-3 py-2 text-sm transition-colors',
          error
            ? 'border-error text-error focus:ring-red-500 focus:border-red-500'
            : 'border-gray-300 text-gray-900 focus:ring-primary-500 focus:border-primary-500',
          disabled && 'bg-gray-100 cursor-not-allowed'
        )}
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
};
