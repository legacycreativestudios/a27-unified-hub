import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useMaintenanceMode } from "@/hooks/useMaintenanceMode";

interface ProtectedRouteProps {
    children?: React.ReactNode;
    allowedRoles?: ('admin' | 'staff' | 'user')[];
    allowedAccountTypes?: ('company' | 'individual')[];
}

const ProtectedRoute = ({ children, allowedRoles, allowedAccountTypes }: ProtectedRouteProps) => {
    const { user, isLoading: authLoading, isAuthenticated } = useAuth();
    const { maintenanceMode, loading: maintenanceLoading } = useMaintenanceMode();
    const location = useLocation();

    const isInitialAuth = authLoading && !isAuthenticated;
    const isInitialMaintenance = maintenanceLoading && !isAuthenticated;

    if (isInitialAuth || isInitialMaintenance) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    <p className="text-sm text-muted-foreground animate-pulse font-medium">Authenticating...</p>
                </div>
            </div>
        );
    }

    // Check Maintenance Mode (Redirect non-admins)
    if (maintenanceMode && (!user || user.role !== 'admin')) {
        return <Navigate to="/maintenance" replace />;
    }

    if (!isAuthenticated || !user) {
        // Redirect to login but save the attempted location
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Role Check
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        console.warn(`Access denied. User role '${user.role}' not in allowed roles: ${allowedRoles.join(', ')}`);

        // Redirect logic based on what the user actually IS
        if (user.role === 'admin') return <Navigate to="/dashboard/admin" replace />;
        if (user.role === 'staff') return <Navigate to="/dashboard/admin" replace />;
        return <Navigate to="/dashboard" replace />;
    }

    // Account Type Check
    if (allowedAccountTypes && !allowedAccountTypes.includes(user.account_type)) {
        console.warn(`Access denied. Account type '${user.account_type}' not in allowed types: ${allowedAccountTypes.join(', ')}`);

        // Redirect to general dashboard which will handle further redirection if needed
        return <Navigate to="/dashboard" replace />;
    }

    return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
