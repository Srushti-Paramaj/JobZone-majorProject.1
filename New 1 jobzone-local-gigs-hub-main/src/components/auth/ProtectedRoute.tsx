
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole | UserRole[];
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  redirectTo = '/login',
}) => {
  const { currentUser, isLoading } = useAuth();
  const location = useLocation();

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-jobzone-primary"></div>
      </div>
    );
  }

  // Not logged in
  if (!currentUser) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Check role if required
  if (requiredRole) {
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    if (!roles.includes(currentUser.role)) {
      // Redirect to appropriate page based on role
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
};

interface RoleBasedRouteProps {
  posterComponent: React.ReactNode;
  workerComponent: React.ReactNode;
  fallbackComponent?: React.ReactNode;
}

export const RoleBasedRoute: React.FC<RoleBasedRouteProps> = ({
  posterComponent,
  workerComponent,
  fallbackComponent,
}) => {
  const { currentUser, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-jobzone-primary"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <>{fallbackComponent || posterComponent}</>;
  }

  if (currentUser.role === 'poster' || currentUser.role === 'admin') {
    return <>{posterComponent}</>;
  }

  if (currentUser.role === 'worker') {
    return <>{workerComponent}</>;
  }

  return <>{fallbackComponent || posterComponent}</>;
};
