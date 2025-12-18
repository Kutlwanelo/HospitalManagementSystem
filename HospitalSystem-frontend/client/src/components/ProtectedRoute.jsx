import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user } = useContext(AuthContext);

    // 1. If not logged in, go to Login
    if (!user) {
        return <Navigate to="/" />;
    }

    // 2. If logged in but wrong role, go to Login (or an error page)
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" />;
    }

    // 3. If allowed, show the page
    return children;
};

export default ProtectedRoute;