import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth-store';

interface ProtectedRouteProps {
  children: ReactNode;
  requireStudent?: boolean;
}

export default function ProtectedRoute({ children, requireStudent = false }: ProtectedRouteProps) {
  const { isAuthenticated, isStudentRegistered, student } = useAuthStore();
  
  // First check if user is authenticated with system
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }
  
  // If student registration is required
  if (requireStudent) {
    // If no student profile exists or profile is incomplete, redirect to setup
    if (!student || (student.status !== 'completed' && student.status !== 'active') || !isStudentRegistered) {
      return <Navigate to="/profile-setup" replace />;
    }
  }
  
  return <>{children}</>;
}