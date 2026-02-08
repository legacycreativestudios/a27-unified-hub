import { ReactNode } from "react";
import { useSettings } from "@/hooks/useSettings";
import FeatureOffline from "@/pages/FeatureOffline";
import { LoadingSpinner } from "../ui/LoadingSpinner";

import DashboardLayout from "../dashboard/DashboardLayout";

interface FeatureGateProps {
    feature: string;
    featureName: string;
    children: ReactNode;
    useDashboardLayout?: boolean;
}

import { useAuth } from "@/contexts/AuthContext";

const FeatureGate = ({ feature, featureName, children, useDashboardLayout = false }: FeatureGateProps) => {
    const { settings, loading } = useSettings('features');
    const { isAdmin, isStaff } = useAuth();

    if (loading) {
        return (
            <div className="h-screen w-full flex items-center justify-center">
                <LoadingSpinner />
            </div>
        );
    }

    const isEnabled = settings.find(s => s.key === feature)?.value;

    // Bypass for Admin and Staff
    if (isAdmin || isStaff) {
        return <>{children}</>;
    }

    // Default to true (1) if not found, block only if explicitly '0'
    if (isEnabled !== undefined && (String(isEnabled) === "0" || String(isEnabled) === "false")) {
        const offlinePage = <FeatureOffline featureName={featureName} minimal={useDashboardLayout} />;

        if (useDashboardLayout) {
            return <DashboardLayout>{offlinePage}</DashboardLayout>;
        }

        return offlinePage;
    }

    return <>{children}</>;
};

export default FeatureGate;
