import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { LucideIcon } from "lucide-react";

export interface DashboardStat {
    label: string;
    value: string | number;
    icon: LucideIcon;
    color: string;
    badge?: string | null;
    link?: string;
}

interface DashboardStatsProps {
    stats: DashboardStat[];
    columns?: 2 | 3 | 4;
}

const DashboardStats = ({ stats, columns = 4 }: DashboardStatsProps) => {
    const gridCols = {
        2: "md:grid-cols-2",
        3: "md:grid-cols-3",
        4: "md:grid-cols-4"
    }[columns];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`grid grid-cols-2 ${gridCols} gap-4`}
        >
            {stats.map((stat) => {
                const StatIcon = stat.icon;
                const content = (
                    <div
                        className={`p-5 rounded-2xl bg-card border border-border transition-all ${stat.link ? 'hover:border-primary/20 hover:shadow-lg cursor-pointer' : ''
                            }`}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                                <div className={`p-2.5 rounded-xl bg-secondary ${stat.color}`}>
                                    <StatIcon size={20} />
                                </div>
                                <div className="text-sm font-medium text-muted-foreground line-clamp-1">{stat.label}</div>
                            </div>
                            {stat.badge && (
                                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                                    {stat.badge}
                                </span>
                            )}
                        </div>
                        <div className="text-2xl font-heading font-bold">{stat.value}</div>
                    </div>
                );

                if (stat.link) {
                    return (
                        <Link key={stat.label} to={stat.link}>
                            {content}
                        </Link>
                    );
                }

                return <div key={stat.label}>{content}</div>;
            })}
        </motion.div>
    );
};

export default DashboardStats;
