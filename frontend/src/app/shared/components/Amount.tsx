import React from 'react';
import { formatCurrency } from '../utils/format';

interface AmountProps {
  centavos: number;
  size?: 'small' | 'standard' | 'large';
  variant?: 'default' | 'income' | 'expense';
  className?: string;
}

export const Amount: React.FC<AmountProps> = ({
  centavos,
  size = 'standard',
  variant = 'default',
  className = '',
}) => {
  const sizeStyles = {
    small: 'text-small-amount',
    standard: 'text-standard-amount',
    large: 'text-large-amount',
  };

  const variantStyles = {
    default: 'text-text',
    income: 'text-income',
    expense: 'text-expense',
  };

  return (
    <span
      className={`
        font-semibold
        ${sizeStyles[size]}
        ${variantStyles[variant]}
        ${className}
      `}
    >
      {formatCurrency(centavos)}
    </span>
  );
};
