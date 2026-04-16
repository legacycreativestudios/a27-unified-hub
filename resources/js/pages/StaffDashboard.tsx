import { Navigate } from "react-router-dom";


import AdminStatsGrid from "@/components/dashboard/AdminStatsGrid";
import ActionFeedWidget from "@/components/dashboard/ActionFeedWidget";

import { useAuth } from "@/contexts/AuthContext";
import { useDashboardData } from "@/hooks/useDashboardData";

const StaffDashboard = () => {
    const { user, isStaff, isAdmin } = useAuth();
    const { activities, stats, pendingActions, isLoading } = useDashboardData();

    if (!user) return null;

    // Safety check - Allow Staff OR Admin (for testing)
    if (!isStaff && !isAdmin) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        
            <div className="px-4 md:px-6 py-6 space-y-8 max-w-7xl mx-auto">
                {/* Page Header */}
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Staff Workspace</h1>
                    <p className="text-muted-foreground">Your daily tasks and queues</p>
                </div>

                {/* Queue Stats Grid */}
                <section className="space-y-4">
                    <h2 className="text-lg font-semibold tracking-tight">Work Overview</h2>
                    {isLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="h-24 bg-card animate-pulse rounded-xl border border-border" />
                            ))}
                        </div>
                    ) : (
                        <AdminStatsGrid stats={stats} />
                    )}
                </section>



                {/* Pending Actions Queue - Staff specific (e.g. Assigned Cleanings, pending reviews) */}
                <section>
                    <ActionFeedWidget actions={pendingActions} title="My Tasks & Assignments" />
                </section>


            </div>
        
    );
};

export default StaffDashboard;
