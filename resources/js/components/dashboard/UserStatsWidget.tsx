import { Briefcase, Home, Sparkles, Palette } from "lucide-react";
import { DashboardModules } from "@/hooks/useDashboardData";

interface UserStatsWidgetProps {
    modules: DashboardModules | null;
    userRole?: string;
}

const UserStatsWidget = ({ modules, userRole }: UserStatsWidgetProps) => {
    if (!modules) return null;

    const isEmployer = userRole === 'employer' || userRole === 'company';

    // Helper to build stats
    const stats = [
        {
            label: isEmployer ? "Active Jobs" : "Pending Applications",
            value: isEmployer
                ? modules.recruitment?.stats?.active_jobs || 0
                : modules.recruitment?.stats?.pending_apps || 0,
            icon: Briefcase,
            color: "text-blue-600",
            bg: "bg-blue-100"
        },
        {
            label: "Saved Properties",
            value: modules.real_estate?.stats?.saved || 0,
            icon: Home,
            color: "text-emerald-600",
            bg: "bg-emerald-100"
        },
        {
            label: "Upcoming Cleaning", // specific label since it checks upcoming bookings
            value: modules.cleaning?.upcoming ? 1 : 0,
            subtext: modules.cleaning?.upcoming ? "Cleaning Scheduled" : "No active bookings",
            icon: Sparkles,
            color: "text-cyan-600",
            bg: "bg-cyan-100"
        },
        {
            label: "Active Design Project",
            value: modules.design?.active_project ? 1 : 0,
            subtext: modules.design?.active_project?.status || "No active projects",
            icon: Palette,
            color: "text-purple-600",
            bg: "bg-purple-100"
        }
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
                <div key={index} className="p-4 rounded-xl border border-border bg-card">
                    <div className="flex items-center gap-3 mb-3">
                        <div className={`p-2 rounded-lg ${stat.bg}`}>
                            <stat.icon className={`h-5 w-5 ${stat.color}`} />
                        </div>
                        <p className="text-sm font-medium text-muted-foreground line-clamp-1">{stat.label}</p>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <h4 className="text-2xl font-bold">{stat.value}</h4>
                        {stat.subtext && <span className="text-xs text-muted-foreground hidden lg:inline-block truncate max-w-[80px]">{stat.subtext}</span>}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default UserStatsWidget;
