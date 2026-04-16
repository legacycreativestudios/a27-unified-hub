import { Briefcase, Users, Plus, ListChecks, FileText, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { RecruitmentModuleData } from "@/hooks/useDashboardData";
import { Button } from "@/components/ui/button";

interface Props {
    data: RecruitmentModuleData;
}

const RecruitmentModule = ({ data }: Props) => {
    const isEmployer = data.type === 'employer';
    const isAdmin = data.type === 'admin';

    return (
        <div className="bg-card border border-border rounded-2xl p-6 relative overflow-hidden group">
            {/* Header */}
            <div className="flex items-start justify-between mb-6 z-10 relative">
                <Link
                    to={isAdmin ? "/dashboard/admin/recruitment" : isEmployer ? "/dashboard/recruitment/employer" : "/dashboard/recruitment"}
                    className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                >
                    <div className="p-2.5 bg-blue-500/10 text-blue-500 rounded-xl">
                        <Briefcase size={22} />
                    </div>
                    <div>
                        <h3 className="font-heading font-bold text-lg">Recruitment</h3>
                        <p className="text-sm text-muted-foreground">
                            {isAdmin
                                ? 'Platform job overview'
                                : isEmployer ? 'Manage your hiring' : 'Find your next role'
                            }
                        </p>
                    </div>
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6 z-10 relative">
                {isAdmin ? (
                    <>
                        <div className="bg-blue-500/5 rounded-xl p-4 border border-blue-500/10">
                            <div className="text-2xl font-bold mb-1">{data.stats.active_jobs || 0}</div>
                            <div className="text-xs text-blue-600 font-medium uppercase tracking-wider">Active Jobs</div>
                        </div>
                        <div className="bg-orange-500/5 rounded-xl p-4 border border-orange-500/10">
                            <div className="text-2xl font-bold mb-1">{data.stats.pending_reviews || 0}</div>
                            <div className="text-xs text-orange-600 font-medium uppercase tracking-wider">Pending Review</div>
                        </div>
                    </>
                ) : isEmployer ? (
                    <>
                        <Link to="/dashboard/recruitment/employer/manage" className="block group">
                            <div className="bg-secondary/50 rounded-xl p-4 transition-all hover:bg-secondary/80">
                                <div className="text-2xl font-bold mb-1">{data.stats.active_jobs || 0}</div>
                                <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Active Jobs</div>
                            </div>
                        </Link>
                        <Link to="/dashboard/recruitment/employer/applications?status=pending" className="block group">
                            <div className="bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-xl p-4 transition-all hover:bg-purple-500/20">
                                <div className="text-2xl font-bold mb-1">{data.stats.new_applicants || 0}</div>
                                <div className="text-xs opacity-80 font-medium uppercase tracking-wider">New Candidates</div>
                            </div>
                        </Link>
                    </>
                ) : (
                    <>
                        <div className="bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl p-4">
                            <div className="text-2xl font-bold mb-1">{data.stats.pending_apps || 0}</div>
                            <div className="text-xs opacity-80 font-medium uppercase tracking-wider">Pending Apps</div>
                        </div>
                        <div className="bg-secondary/50 rounded-xl p-4">
                            <div className="text-2xl font-bold mb-1">{data.stats.interviews || 0}</div>
                            <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Interviews</div>
                        </div>
                    </>
                )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 z-10 relative">
                {isAdmin ? (
                    <Button variant="outline" className="flex-1" asChild>
                        <Link to="/dashboard/admin/recruitment" className="flex items-center justify-center gap-2">
                            <ListChecks size={16} />
                            Manage Recruitment
                        </Link>
                    </Button>
                ) : isEmployer ? (
                    <>
                        <Button className="flex-1" asChild>
                            <Link to="/dashboard/recruitment/jobs/new">
                                <Plus size={16} className="mr-2" />
                                Post Job
                            </Link>
                        </Button>
                        <Button variant="outline" className="flex-1" asChild>
                            <Link to="/dashboard/recruitment/employer/manage">My Jobs</Link>
                        </Button>
                    </>
                ) : (
                    <>
                        <Button className="flex-1" asChild>
                            <Link to="/jobs">
                                <Briefcase size={16} className="mr-2" />
                                Find Jobs
                            </Link>
                        </Button>
                        <Button variant="outline" className="flex-1" asChild>
                            <Link to="/dashboard/recruitment/applications">
                                <FileText size={16} className="mr-2" />
                                Applications
                            </Link>
                        </Button>
                    </>
                )}
            </div>

            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        </div>
    );
};

export default RecruitmentModule;
