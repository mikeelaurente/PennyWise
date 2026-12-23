import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  className?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-body-emphasis text-text mb-sm">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`
            w-full px-lg py-sm bg-surface text-text border border-border rounded-sm
            font-medium placeholder-text-muted transition-colors
            focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
            disabled:bg-bg disabled:cursor-not-allowed
            ${error ? 'border-expense ring-2 ring-expense/20' : ''}
            ${className}
          `}
          {...props}
        />
        {error && (
          <p className="text-secondary text-expense mt-xs">{error}</p>
        )}
        {hint && !error && (
          <p className="text-secondary text-text-muted mt-xs">{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
