import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getRoleDashboardPath } from '../components/Navbar';

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { currentUser } = useApp();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={getRoleDashboardPath(currentUser.role)} replace />;
  }

  return children;
}
