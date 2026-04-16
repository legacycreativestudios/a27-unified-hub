import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Briefcase, Users } from "lucide-react";

interface RecruitmentStats {
    active_jobs?: number;
    new_applicants?: number;
    total_applications?: number;
    hired_count?: number;
}

interface EmployerStatsWidgetProps {
    stats: RecruitmentStats;
}

const EmployerStatsWidget = ({ stats }: EmployerStatsWidgetProps) => {
    const items = [
        {
            label: "Active Jobs",
            value: stats.active_jobs || 0,
            icon: Briefcase,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            link: "/dashboard/recruitment/employer/manage"
        },
        {
            label: "New Applicants",
            value: stats.new_applicants || 0,
            icon: Users,
            color: "text-purple-500",
            bg: "bg-purple-500/10",
            link: "/dashboard/recruitment/employer/applications?status=pending"
        },
        // We could add more if available in the stats object, 
        // but typically recruitment module data structure in useDashboardData only has active_jobs and new_applicants for now.
    ];

    return (
        <div className="grid grid-cols-2 gap-4">
            {items.map((item, index) => (
                <Link to={item.link} key={index} className="block group">
                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="p-4 rounded-xl border border-border bg-card hover:bg-secondary/20 transition-colors"
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div className={`p-2 rounded-lg ${item.bg}`}>
                                <item.icon className={`h-5 w-5 ${item.color}`} />
                            </div>
                            <div className="text-sm font-medium text-muted-foreground line-clamp-1">{item.label}</div>
                        </div>
                        <div className="text-2xl font-bold">{item.value}</div>
                    </motion.div>
                </Link>
            ))}

            {/* Quick Link Card */}
            <Link to="/dashboard/recruitment/jobs/new" className="block group col-span-2">
                <motion.div
                    whileHover={{ scale: 1.01 }}
                    className="flex items-center justify-between p-4 rounded-xl border border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-primary text-primary-foreground">
                            <Briefcase size={16} />
                        </div>
                        <div className="font-medium">Post a New Job</div>
                    </div>
                    <span className="text-xs font-semibold bg-background px-2 py-1 rounded border">Free</span>
                </motion.div>
            </Link>
        </div>
    );
};

export default EmployerStatsWidget;
