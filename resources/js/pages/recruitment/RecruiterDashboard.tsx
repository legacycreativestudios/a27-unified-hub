import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import axios from "axios";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import StatsCards from "@/components/dashboard/recruitment/StatsCards";
import PipelineSummary from "@/components/dashboard/recruitment/PipelineSummary";
import InterviewWidget from "@/components/dashboard/recruitment/InterviewWidget";
import CollapsibleSection from "@/components/dashboard/CollapsibleSection";

interface DashboardData {
    kpis: {
        active_jobs: number;
        total_applications: number;
        interviews_scheduled: number;
        hired_candidates: number;
    };
    pipeline: {
        pending: number;
        reviewed: number;
        shortlisted: number;
        interviewed: number;
        hired: number;
        rejected: number;
    };
    upcoming_interviews: any[];
}

const RecruiterDashboard = () => {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const isProfileIncomplete = user?.account_type === 'company' && user?.onboarding && !user.onboarding.is_complete;

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                const response = await axios.get('/dashboard/employer');
                setData(response.data);
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {isProfileIncomplete && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Incomplete Profile</AlertTitle>
                        <AlertDescription>
                            Your organization profile is incomplete. <Link to="/dashboard/profile" className="underline font-bold">Complete it now</Link> to post jobs.
                        </AlertDescription>
                    </Alert>
                )}

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Recruitment Overview</h1>
                        <p className="text-muted-foreground mt-1">
                            Welcome back, {user?.company_name || user?.name}. Here's what's happening today.
                        </p>
                    </div>
                    <Button asChild className="gap-2">
                        <Link to="/dashboard/recruitment/jobs/new">
                            <Plus className="h-4 w-4" /> Post New Job
                        </Link>
                    </Button>
                </div>

                {/* KPI Cards */}
                <StatsCards stats={data?.kpis || null} loading={loading} />

                {/* Collapsible Widgets Stack */}
                <div className="space-y-6">
                    <CollapsibleSection title="Candidate Pipeline" defaultOpen={true}>
                        <PipelineSummary data={data?.pipeline || null} loading={loading} />
                    </CollapsibleSection>

                    <CollapsibleSection title="Upcoming Interviews" defaultOpen={true}>
                        <InterviewWidget interviews={data?.upcoming_interviews || null} loading={loading} />
                    </CollapsibleSection>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default RecruiterDashboard;
