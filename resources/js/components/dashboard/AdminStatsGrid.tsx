import { Link } from "react-router-dom";
import {
    Users,
    Briefcase,
    TrendingUp,
    DollarSign,
    CheckSquare,
    Clock,
    Layers,
    Crown,
    Sparkles,
    Home,
    Palette,
    ChevronRight,
    LucideIcon
} from "lucide-react";

interface AdminStat {
    label: string;
    value: number | string;
    icon: string;
    color: string;
    format?: 'currency' | 'number';
    href?: string;
    notification?: string;
}

interface AdminStatsGridProps {
    stats: AdminStat[];
}

// Icon mapping
const iconMap: Record<string, LucideIcon> = {
    'users': Users,
    'briefcase': Briefcase,
    'trending-up': TrendingUp,
    'dollar-sign': DollarSign,
    'check-square': CheckSquare,
    'clock': Clock,
    'layers': Layers,
    'crown': Crown,
    'sparkles': Sparkles,
    'home': Home,
    'palette': Palette,
};

// Color mapping for backgrounds/text
const colorMap: Record<string, { bg: string, text: string }> = {
    'blue': { bg: 'bg-blue-100 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400' },
    'green': { bg: 'bg-green-100 dark:bg-green-900/20', text: 'text-green-600 dark:text-green-400' },
    'purple': { bg: 'bg-purple-100 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400' },
    'gold': { bg: 'bg-amber-100 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400' },
    'yellow': { bg: 'bg-yellow-100 dark:bg-yellow-900/20', text: 'text-yellow-600 dark:text-yellow-400' },
    'orange': { bg: 'bg-orange-100 dark:bg-orange-900/20', text: 'text-orange-600 dark:text-orange-400' },
    'red': { bg: 'bg-red-100 dark:bg-red-900/20', text: 'text-red-600 dark:text-red-400' },
    'cyan': { bg: 'bg-cyan-100 dark:bg-cyan-900/20', text: 'text-cyan-600 dark:text-cyan-400' },
    'emerald': { bg: 'bg-emerald-100 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400' },
    'pink': { bg: 'bg-pink-100 dark:bg-pink-900/20', text: 'text-pink-600 dark:text-pink-400' },
};

const StatCard = ({ stat }: { stat: AdminStat }) => {
    const Icon = iconMap[stat.icon] || Layers;
    const colors = colorMap[stat.color] || colorMap['blue'];

    const formatValue = (value: number | string, format?: string) => {
        if (format === 'currency') {
            return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(Number(value));
        }
        return value;
    };

    const content = (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
                <div className={`inline-flex p-2 rounded-xl transition-colors duration-300 ${colors.bg}`}>
                    <Icon className={`w-4 h-4 ${colors.text} transition-transform group-hover:scale-110`} />
                </div>
                <p className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">{stat.label}</p>
            </div>
            
            <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                    <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground group-hover:scale-[1.02] origin-left transition-transform duration-300">
                        {formatValue(stat.value, stat.format)}
                    </h3>
                    {stat.notification && (
                        <span className="text-sm font-medium text-emerald-500">
                            +{stat.notification}
                        </span>
                    )}
                </div>
            </div>

            {stat.href && (
                <div className="pt-3 mt-1 border-t border-border/40">
                    <span className="text-xs font-semibold text-muted-foreground group-hover:text-primary transition-colors flex items-center gap-1">
                        View details
                        <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                    </span>
                </div>
            )}
        </div>
    );

    const cardClasses = "block group bg-card border border-border rounded-2xl p-5 hover:shadow-md hover:border-primary/20 transition-all cursor-pointer";

    if (stat.href) {
        return (
            <Link to={stat.href} className={cardClasses}>
                {content}
            </Link>
        );
    }

    return <div className={`cursor-default ${cardClasses.replace('hover:shadow-md hover:border-primary/20 cursor-pointer', '')}`}>{content}</div>;
};

const AdminStatsGrid = ({ stats }: AdminStatsGridProps) => {
    if (!stats || stats.length === 0) return null;

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stats.map((stat, index) => (
                    <StatCard key={index} stat={stat} />
                ))}
            </div>
        </div>
    );
};

export default AdminStatsGrid;
