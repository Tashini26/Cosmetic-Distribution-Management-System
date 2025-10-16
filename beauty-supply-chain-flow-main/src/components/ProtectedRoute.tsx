
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  allowedRoles = [] 
}) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const previewRole = queryParams.get("preview");

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  // If we have a preview role, check if it's allowed
  if (previewRole && allowedRoles.length > 0) {
    if (!allowedRoles.includes(previewRole)) {
      return <Navigate to="/login" replace />;
    }
    return <>{children}</>;
  }

  // Normal authentication check
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Redirect to appropriate dashboard based on user role
    if (user.role === "manager") {
      return <Navigate to="/dashboard" replace />;
    } else if (user.role === "supervisor") {
      return <Navigate to="/dashboard" replace />;
    } else if (user.role === "driver") {
      return <Navigate to="/dashboard" replace />;
    } else {
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;
