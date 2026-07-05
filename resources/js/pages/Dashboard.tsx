import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import RecruiterDashboard from "@/pages/recruitment/RecruiterDashboard";
import RecruitmentHome from "@/pages/recruitment/RecruitmentHome";

const Dashboard = () => {
  const { user, isAdmin, isStaff, isCompany } = useAuth();

  if (!user) return null;

  if (isAdmin) return <Navigate to="/dashboard/admin" replace />;
  if (isStaff) return <Navigate to="/dashboard/staff" replace />;

  if (isCompany || (user?.role as string) === 'employer') {
    return <RecruiterDashboard />;
  }

  return <RecruitmentHome />;
};

export default Dashboard;
