import { ReactNode } from "react";
import { useSettings } from "@/hooks/useSettings";
import FeatureOffline from "@/pages/FeatureOffline";
import ErrorBoundary from "../ErrorBoundary";



interface FeatureGateProps {
    feature: string;
    featureName: string;
    children: ReactNode;
    useDashboardLayout?: boolean;
}

import { useAuth } from "@/contexts/AuthContext";

const FeatureGate = ({ feature, featureName, children, useDashboardLayout = false }: FeatureGateProps) => {
    const { getSetting, loading } = useSettings('features');
    const { isAdmin, isStaff } = useAuth();

    if (loading) {
        return null; // Don't block with a full-page spinner
    }

    const isEnabled = getSetting(feature);

    // Bypass for Admin and Staff
    if (isAdmin || isStaff) {
        return <>{children}</>;
    }

    // Default to true (1) if not found, block only if explicitly '0' or 'false'
    const isExplicitlyDisabled = isEnabled === "0" || isEnabled === "false";

    if (isExplicitlyDisabled) {
        return <ErrorBoundary fallback={<FeatureOffline featureName={featureName} minimal={useDashboardLayout} />}>
            <FeatureOffline featureName={featureName} minimal={useDashboardLayout} />
        </ErrorBoundary>;
    }

    return <ErrorBoundary fallback={<FeatureOffline featureName={featureName} minimal={useDashboardLayout} />}>
        {children}
    </ErrorBoundary>;
};

export default FeatureGate;
