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
    return <>{children}</>;
};

export default FeatureGate;
