import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: Array<{ value: string; label: string }>;
  className?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, options, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-body-emphasis text-text mb-sm">
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={`
            w-full px-lg py-sm bg-surface text-text border border-border rounded-sm
            font-medium transition-colors
            focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
            disabled:bg-bg disabled:cursor-not-allowed
            ${error ? 'border-expense ring-2 ring-expense/20' : ''}
            ${className}
          `}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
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

Select.displayName = 'Select';
