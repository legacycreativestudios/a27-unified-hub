import { Palette, Brush, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { DesignModuleData } from "@/hooks/useDashboardData";
import { Button } from "@/components/ui/button";

interface DesignModuleProps {
    data: DesignModuleData;
}

const DesignModule = ({ data }: DesignModuleProps) => {
    const isAdmin = data.type === 'admin';
    const hasProject = !!data.active_project;

    return (
        <div className="bg-card border border-border rounded-2xl p-6 relative overflow-hidden group">
            {/* Header */}
            <div className="flex items-start justify-between mb-6 z-10 relative">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-pink-500/10 text-pink-500 rounded-xl">
                        <Palette size={22} />
                    </div>
                    <div>
                        <h3 className="font-heading font-bold text-lg">Interior Design</h3>
                        <p className="text-sm text-muted-foreground">
                            {isAdmin ? 'Project Management' : 'Transform your space'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Content Body */}
            <div className="mb-6 z-10 relative min-h-[5rem] flex flex-col justify-center">

                {isAdmin ? (
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-pink-500/10 border border-pink-500/20 rounded-xl p-3">
                            <div className="text-sm text-pink-700 dark:text-pink-400 font-medium">Active</div>
                            <div className="text-2xl font-bold">{data.stats?.active_projects || 0}</div>
                        </div>
                        <div className="bg-secondary border border-border rounded-xl p-3">
                            <div className="text-sm text-muted-foreground font-medium">New</div>
                            <div className="text-2xl font-bold">{data.stats?.new_inquiries || 0}</div>
                        </div>
                    </div>
                ) : hasProject ? (
                    <div className="bg-pink-500/10 border border-pink-500/20 rounded-xl p-4">
                        <div className="flex items-start justify-between">
                            <div>
                                <div className="font-bold text-pink-700 dark:text-pink-400 mb-1">
                                    {data.active_project?.title}
                                </div>
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-pink-500/20 text-pink-600 dark:text-pink-300">
                                    {data.active_project?.status}
                                </span>
                            </div>
                            <Brush size={18} className="text-pink-500 opacity-50" />
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-2">
                        <p className="text-muted-foreground text-sm">No active projects</p>
                        <p className="text-xs text-muted-foreground/60 mt-1">Start a consultation today</p>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 z-10 relative">
                {isAdmin ? (
                    <Button className="w-full" variant="outline" asChild>
                        <Link to="/dashboard/admin/design">
                            Manage Projects <ArrowRight size={16} className="ml-2" />
                        </Link>
                    </Button>
                ) : hasProject ? (
                    <Button className="w-full" asChild>
                        <Link to="/dashboard/design/projects">
                            View Project <ArrowRight size={16} className="ml-2" />
                        </Link>
                    </Button>
                ) : (
                    <Button className="w-full" variant="outline" asChild>
                        <Link to="/dashboard/design">
                            Start Project <ArrowRight size={16} className="ml-2" />
                        </Link>
                    </Button>
                )}
            </div>

            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        </div>
    );
};

export default DesignModule;
