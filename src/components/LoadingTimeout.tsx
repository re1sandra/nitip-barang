// src/components/LoadingTimeout.tsx
import { useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface LoadingTimeoutProps {
  timeout?: number;
  redirectTo?: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export const LoadingTimeout = ({ 
  timeout = 15000, // 15 detik default
  redirectTo = '/login/customer',
  children,
  fallback
}: LoadingTimeoutProps) => {
  const [isTimeout, setIsTimeout] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsTimeout(true);
      if (redirectTo) {
        navigate(redirectTo);
      }
    }, timeout);

    return () => clearTimeout(timer);
  }, [timeout, redirectTo, navigate]);

  if (isTimeout) {
    return fallback || null;
  }

  return <>{children}</>;
};