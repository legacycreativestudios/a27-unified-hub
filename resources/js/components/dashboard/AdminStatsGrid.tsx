import { useState } from "react";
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
    ChevronDown,
    ChevronUp,
    LucideIcon
} from "lucide-react";

interface AdminStat {
    label: string;
    value: number | string;
    icon: string;
    color: string;
    format?: 'currency' | 'number';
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

    return (
        <div className="p-4 rounded-xl border border-border bg-card">
            <div className="flex items-center gap-3 mb-3">
                <div className={`inline-flex p-2 rounded-lg ${colors.bg}`}>
                    <Icon className={`w-4 h-4 ${colors.text}`} />
                </div>
                <p className="text-xs font-semibold text-muted-foreground line-clamp-1">{stat.label}</p>
            </div>
            <h3 className="text-xl font-bold tracking-tight">
                {formatValue(stat.value, stat.format)}
            </h3>
        </div>
    );
};

const AdminStatsGrid = ({ stats }: AdminStatsGridProps) => {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!stats || stats.length === 0) return null;

    const visibleStats = isExpanded ? stats : stats.slice(0, 4);
    const hasMore = stats.length > 4;

    return (
        <div className="space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {visibleStats.map((stat, index) => (
                    <StatCard key={index} stat={stat} />
                ))}
            </div>
            {hasMore && (
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mx-auto"
                >
                    {isExpanded ? (
                        <>
                            <ChevronUp className="h-4 w-4" />
                            Show Less
                        </>
                    ) : (
                        <>
                            <ChevronDown className="h-4 w-4" />
                            Show {stats.length - 4} More
                        </>
                    )}
                </button>
            )}
        </div>
    );
};

export default AdminStatsGrid;
