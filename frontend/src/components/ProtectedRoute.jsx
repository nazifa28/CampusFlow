import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  const isSuperUser = user.email === "nazifa.tahsin@g.bracu.ac.bd";
  if (roles && !roles.includes(user.role) && !isSuperUser) return <Navigate to="/" replace />;

  return children;
};
export default ProtectedRoute;