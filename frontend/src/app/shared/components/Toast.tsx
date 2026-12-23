import React from 'react';

interface ToastProps {
  message: string;
  variant?: 'default' | 'success' | 'error' | 'warning';
  onClose: () => void;
  autoClose?: number;
  className?: string;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  variant = 'default',
  onClose,
  autoClose = 5000,
  className = '',
}) => {
  React.useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(onClose, autoClose);
      return () => clearTimeout(timer);
    }
  }, [autoClose, onClose]);

  const variantStyles = {
    default: 'bg-text text-surface',
    success: 'bg-income text-white',
    error: 'bg-expense text-white',
    warning: 'bg-warning text-white',
  };

  return (
    <div
      className={`
        fixed bottom-lg right-lg z-50
        px-lg py-sm rounded-sm shadow-lg
        ${variantStyles[variant]}
        ${className}
      `}
      role="alert"
    >
      <p className="text-body-emphasis">{message}</p>
    </div>
  );
};
