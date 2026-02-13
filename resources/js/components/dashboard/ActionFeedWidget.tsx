import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
    Briefcase,
    Sparkles,
    Home,
    Palette,
    Clock,
    ArrowRight,
    AlertCircle,
    CheckCircle2,
    Info,
    LucideIcon,
    CreditCard,
    UserPlus,
    AlertTriangle,
    Users
} from "lucide-react";
import { PendingAction } from "@/hooks/useDashboardData";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ActionFeedWidgetProps {
    actions: PendingAction[];
    emptyMessage?: string;
    title?: string;
}

// Icon mapping based on module string or icon name
const getIcon = (iconName: string): LucideIcon => {
    switch (iconName) {
        case 'briefcase': return Briefcase;
        case 'sparkles': return Sparkles;
        case 'home': return Home;
        case 'palette': return Palette;
        case 'alert': return AlertCircle;
        case 'check': return CheckCircle2;
        case 'credit-card': return CreditCard;
        case 'user-plus': return UserPlus;
        case 'alert-triangle': return AlertTriangle;
        case 'users': return Users;
        default: return Info;
    }
};

const PriorityBadge = ({ priority }: { priority: string }) => {
    const styles = {
        critical: "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20 border-red-200 dark:border-red-800",
        high: "text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800",
        medium: "text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800",
        low: "text-slate-600 bg-slate-100 dark:text-slate-400 dark:bg-slate-800 border-slate-200 dark:border-slate-700",
    };

    const label = priority.charAt(0).toUpperCase() + priority.slice(1);
    const style = styles[priority as keyof typeof styles] || styles.low;

    return (
        <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", style)}>
            {label}
        </span>
    );
};

const ActionFeedWidget = ({
    actions,
    emptyMessage = "You're all caught up! No pending actions.",
    title = "Action Feed"
}: ActionFeedWidgetProps) => {

    // Sort actions: Critical > High > Medium > Low
    const sortedActions = [...actions].sort((a, b) => {
        const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        const pA = priorityOrder[a.priority as keyof typeof priorityOrder] ?? 3;
        const pB = priorityOrder[b.priority as keyof typeof priorityOrder] ?? 3;

        if (pA !== pB) return pA - pB;

        // Secondary sort by date (newest first) if available
        if (a.created_at && b.created_at) {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return 0;
    });

    if (sortedActions.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card border border-dashed border-border rounded-xl p-8 text-center"
            >
                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="w-6 h-6 text-muted-foreground" />
                </div>
                <h3 className="font-medium text-foreground">{emptyMessage}</h3>
                <p className="text-sm text-muted-foreground mt-1">Check back later for updates.</p>
            </motion.div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
                <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
                <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-full">
                    {sortedActions.length} Pending
                </span>
            </div>

            <div className="grid gap-3">
                {sortedActions.map((action, index) => {
                    const Icon = getIcon(action.icon);
                    const isCritical = action.priority === 'critical';

                    return (
                        <motion.div
                            key={action.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <Link to={action.link} className="block group">
                                <div className={cn(
                                    "relative overflow-hidden bg-card rounded-xl border p-4 transition-all duration-200",
                                    isCritical ? "border-red-200 dark:border-red-900/50 bg-red-50/10" : "border-border hover:border-primary/20"
                                )}>
                                    {/* Critical Indicator Strip */}
                                    {isCritical && (
                                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500" />
                                    )}

                                    <div className="flex items-start gap-4">
                                        {/* Icon Box */}
                                        <div className={cn(
                                            "flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                                            `bg-${action.color}-100 dark:bg-${action.color}-900/20 text-${action.color}-600 dark:text-${action.color}-400`,
                                            isCritical && "bg-red-100 text-red-600"
                                        )}>
                                            <Icon className="w-5 h-5" />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-1">
                                                <h3 className="font-semibold text-sm truncate pr-2 group-hover:text-primary transition-colors">
                                                    {action.title}
                                                </h3>
                                                <PriorityBadge priority={action.priority} />
                                            </div>

                                            <p className="text-sm text-muted-foreground line-clamp-1 mb-3">
                                                {action.description}
                                            </p>

                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    {action.created_at && (
                                                        <span className="flex items-center gap-1">
                                                            <Clock className="w-3 h-3" />
                                                            {action.created_at} {/* Should be pre-formatted relative time e.g. "2h ago" */}
                                                        </span>
                                                    )}
                                                    {/* Module Tag */}
                                                    <span className="capitalize bg-muted px-1.5 py-0.5 rounded text-[10px]">
                                                        {action.module.replace('_', ' ')}
                                                    </span>
                                                </div>

                                                <Button
                                                    size="sm"
                                                    variant={isCritical ? "destructive" : "secondary"}
                                                    className="h-7 text-xs px-3 group-hover:translate-x-1 transition-transform"
                                                >
                                                    {action.action_label}
                                                    <ArrowRight className="w-3 h-3 ml-1.5 opacity-70" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

export default ActionFeedWidget;
