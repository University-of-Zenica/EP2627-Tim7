import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ allowedRoles, children }) => {
    const { isAuthenticated, hasRole } = useAuth();
    const allowed = isAuthenticated && allowedRoles.some((role) => hasRole(role));
    return allowed ? children : <Navigate to="/403" replace />;
};
