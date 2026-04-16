import { Link } from "react-router-dom";
import {
    Briefcase,
    Home,
    Sparkles,
    Palette,
    LucideIcon
} from "lucide-react";

interface ModuleStat {
    label: string;
    value: number;
}

interface ModuleData {
    label: string;
    icon: string;
    color: string;
    stats: ModuleStat[];
}

interface AdminModuleStatsProps {
    moduleStats: Record<string, ModuleData>;
}

const iconMap: Record<string, LucideIcon> = {
    briefcase: Briefcase,
    home: Home,
    sparkles: Sparkles,
    palette: Palette
};

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
    blue: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800' },
    emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800' },
    cyan: { bg: 'bg-cyan-50 dark:bg-cyan-900/20', text: 'text-cyan-600 dark:text-cyan-400', border: 'border-cyan-200 dark:border-cyan-800' },
    purple: { bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800' },
};

const linkMap: Record<string, string> = {
    recruitment: '/dashboard/admin/recruitment',
    cleaning: '/dashboard/admin/cleaning',
    real_estate: '/dashboard/admin/real-estate',
    interiors: '/dashboard/admin/design',
};

const AdminModuleStats = ({ moduleStats }: AdminModuleStatsProps) => {
    if (!moduleStats || Object.keys(moduleStats).length === 0) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(moduleStats).map(([key, module]) => {
                const Icon = iconMap[module.icon] || Briefcase;
                const colors = colorMap[module.color] || colorMap.blue;
                const link = linkMap[key] || '/dashboard/admin';

                return (
                    <Link
                        key={key}
                        to={link}
                        className={`rounded-xl border bg-card p-5 shadow-sm hover:shadow-md transition-shadow ${colors.border}`}
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`p-2 rounded-lg ${colors.bg}`}>
                                <Icon className={`h-5 w-5 ${colors.text}`} />
                            </div>
                            <h3 className="font-semibold text-sm">{module.label}</h3>
                        </div>
                        <div className="space-y-2">
                            {module.stats.map((stat, index) => (
                                <div key={index} className="flex justify-between items-center text-sm">
                                    <span className="text-muted-foreground">{stat.label}</span>
                                    <span className="font-medium">{stat.value.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                    </Link>
                );
            })}
        </div>
    );
};

export default AdminModuleStats;
