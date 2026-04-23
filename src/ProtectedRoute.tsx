import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { user, status } = useAuth();
  const location = useLocation();

  // ⏳ Loading
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="text-sm text-muted-foreground">Memuat...</p>
        </div>
      </div>
    );
  }

  // ❌ Belum login
  if (!user) {
    return (
      <Navigate
        to="/login/customer"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  // ❌ Role tidak sesuai
  if (allowedRoles && !allowedRoles.includes(user.role ?? '')) {
    return <Navigate to="/dashboard" replace />;
  }

 // ⏳ tunggu sampai user benar-benar punya data verified
if (user && user.is_verified === undefined) {
  return null; // atau loader
}

// 🔥 kalau jelas belum verified
if (user?.is_verified === false) {
  return <Navigate to="/waiting-verification" replace />;
}

  return <>{children}</>;
};

export default ProtectedRoute;