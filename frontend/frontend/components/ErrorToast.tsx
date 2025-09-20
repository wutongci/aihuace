import React, { useEffect, useState } from 'react';
import { ErrorHandler, AppError, getUserFriendlyMessage } from '@/lib/errors';

interface Toast {
  id: string;
  error: AppError;
  message: string;
}

export const ErrorToast: React.FC = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const errorHandler = ErrorHandler.getInstance();

    const handleError = (error: AppError) => {
      const toast: Toast = {
        id: Date.now().toString(),
        error,
        message: getUserFriendlyMessage(error),
      };

      setToasts(prev => [...prev, toast]);

      // 自动移除通知
      setTimeout(() => {
        removeToast(toast.id);
      }, 5000);
    };

    errorHandler.addListener(handleError);

    return () => {
      errorHandler.removeListener(handleError);
    };
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`
            max-w-sm p-4 rounded-lg shadow-lg transform transition-all duration-300
            ${getToastStyle(toast.error.type)}
          `}
        >
          <div className="flex items-start">
            <div className="flex-shrink-0">
              {getIcon(toast.error.type)}
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium">
                {toast.message}
              </p>
              {toast.error.details && (
                <p className="mt-1 text-xs opacity-75">
                  {JSON.stringify(toast.error.details)}
                </p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-4 flex-shrink-0 inline-flex text-white hover:opacity-75 focus:outline-none"
            >
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

function getToastStyle(type: string): string {
  const styles: Record<string, string> = {
    NETWORK: 'bg-orange-500 text-white',
    VALIDATION: 'bg-yellow-500 text-white',
    AUTH: 'bg-red-500 text-white',
    PERMISSION: 'bg-purple-500 text-white',
    NOT_FOUND: 'bg-gray-500 text-white',
    SERVER: 'bg-red-600 text-white',
    CLIENT: 'bg-red-400 text-white',
    UNKNOWN: 'bg-gray-600 text-white',
  };
  return styles[type] || styles.UNKNOWN;
}

function getIcon(type: string): JSX.Element {
  const iconClass = 'h-6 w-6';

  switch (type) {
    case 'NETWORK':
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
        </svg>
      );
    case 'AUTH':
    case 'PERMISSION':
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      );
    case 'VALIDATION':
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    default:
      return (
        <svg className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      );
  }
}