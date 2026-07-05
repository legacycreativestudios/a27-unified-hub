import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "@/contexts/AuthContext";
import AdminStatsGrid from "@/components/dashboard/AdminStatsGrid";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const AdminRecruitmentDashboard = () => {
    const { isAdmin, isStaff } = useAuth();
    const navigate = useNavigate();
    
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await axios.get('/dashboard/admin/recruitment/stats');
                setStats(response.data);
            } catch (error) {
                console.error("Failed to load recruitment stats", error);
            } finally {
                setLoading(false);
            }
        };

        if (isAdmin || isStaff) {
            fetchStats();
        }
    }, [isAdmin, isStaff]);

    const kpis = stats?.kpis || {};

    return (
        <div className="px-4 pt-4 md:px-8 lg:px-10 space-y-8 max-w-7xl mx-auto pb-32">
            {/* Sticky Post New Job Button */}
            {(isAdmin || isStaff) && (
                <div className="fixed bottom-24 lg:bottom-10 right-6 z-40">
                    <Button 
                        size="lg" 
                        onClick={() => navigate("/dashboard/admin/jobs/new")}
                        className="rounded-full shadow-2xl hover:shadow-xl transition-all hover:-translate-y-1 bg-primary text-primary-foreground gap-2 px-6 h-14"
                    >
                        <Plus className="w-5 h-5" />
                        <span className="hidden sm:inline font-semibold tracking-wide">Post New Job</span>
                        <span className="sm:hidden font-semibold tracking-wide">Post</span>
                    </Button>
                </div>
            )}

            {/* Page Header */}
            <div className="flex flex-col gap-1 md:flex-row md:items-end justify-between border-b border-border pb-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                        {isStaff && !isAdmin ? 'Staff Workspace' : 'Admin Dashboard'}
                    </h1>
                    <p className="text-muted-foreground">{isStaff && !isAdmin ? 'Your daily tasks and overview' : 'Platform overview and key statistics'}</p>
                </div>
            </div>

            {/* Platform Stats Grid */}
            <section className="space-y-4">
                {loading ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-32 bg-card animate-pulse rounded-2xl border border-border" />
                        ))}
                    </div>
                ) : (
                    <AdminStatsGrid stats={[
                        { label: 'Active Jobs', value: kpis.active_jobs || 0, icon: 'briefcase', color: 'blue', href: '/dashboard/admin/jobs?tab=jobs' },
                        { label: 'Applications', value: kpis.total_applications || 0, icon: 'users', color: 'purple', href: '/dashboard/admin/jobs?tab=applications', notification: kpis.new_applications > 0 ? `${kpis.new_applications} new` : undefined },
                        { label: 'Interviews', value: kpis.scheduled_interviews || 0, icon: 'clock', color: 'gold', href: '/dashboard/admin/recruitment/interviews', notification: kpis.new_interviews > 0 ? `${kpis.new_interviews} this week` : undefined },
                        { label: 'Hired', value: kpis.hired_candidates || 0, icon: 'sparkles', color: 'green', href: '/dashboard/admin/jobs?tab=applications' },
                        { label: 'Safety Alerts', value: kpis.safety_alerts || 0, icon: 'check-square', color: 'red', href: '/dashboard/admin/jobs?tab=safety', notification: kpis.safety_alerts > 0 ? `${kpis.safety_alerts} urgent` : undefined },
                    ]} />
                )}
            </section>
            
        </div>
    );
};

export default AdminRecruitmentDashboard;
