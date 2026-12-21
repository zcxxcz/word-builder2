import { useAuthStore } from '../../stores/authStore';
import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuthStore();
    const { pathname } = useLocation();

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="loading-spinner"></div>
                <p>加载中...</p>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" state={{ reader: pathname.startsWith('/reader/') ? pathname : null }} replace />;
    }

    return children;
}
