import { motion } from "framer-motion";
import { Navigate } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import OnboardingBanner from "@/components/dashboard/OnboardingBanner";
import DashboardBanner from "@/components/dashboard/DashboardBanner";
import TimeGreeting from "@/components/dashboard/TimeGreeting";
import ServiceIconGrid from "@/components/dashboard/ServiceIconGrid";
import RecommendedMixedWidget from "@/components/dashboard/RecommendedMixedWidget";

import ActionFeedWidget from "@/components/dashboard/ActionFeedWidget";
import UserStatsWidget from "@/components/dashboard/UserStatsWidget";
import { useAuth } from "@/contexts/AuthContext";
import { useDashboardData } from "@/hooks/useDashboardData";

const Dashboard = () => {
  const { user, isAdmin, isStaff, isCompany } = useAuth();
  const { pendingActions, modules } = useDashboardData();

  if (!user) return null;

  // Redirect based on role
  if (isAdmin) return <Navigate to="/dashboard/admin" replace />;
  if (isStaff) return <Navigate to="/dashboard/staff" replace />;

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6 pb-10">

        {/* 1. Welcome Greeting */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <TimeGreeting />
        </motion.div>

        {/* 2. Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <DashboardBanner />
        </motion.div>

        {/* 2. Stats Section (New) */}
        {!isStaff && !isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            <UserStatsWidget modules={modules} userRole={user.role} />
          </motion.div>
        )}

        {/* 3. Service Grid (Super App Style) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="text-sm font-semibold text-muted-foreground mb-4 px-1">Services</h3>
          <ServiceIconGrid />
        </motion.div>

        {/* 3. Onboarding (If incomplete) */}
        <OnboardingBanner />

        {/* 4. Recent Activity & Recommendations Grid */}
        {isCompany || (user?.role as string) === 'employer' ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            {/* Unified Action Feed for Employers - Single Row/Full Width */}
            <ActionFeedWidget
              actions={pendingActions}
              title="Priority Actions"
              emptyMessage="No pending actions. Post a job to get started!"
            />
          </motion.div>
        ) : (
          <div className="space-y-6">

            {/* Job Recommendations - Full Width */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <RecommendedMixedWidget />
            </motion.div>

            {/* Action Feed - Full Width */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <ActionFeedWidget
                actions={pendingActions}
                title="Recommended Actions"
                emptyMessage="No pending actions. Explore services below!"
              />
            </motion.div>

          </div>
        )}

      </div>
    </DashboardLayout >
  );
};

export default Dashboard;
