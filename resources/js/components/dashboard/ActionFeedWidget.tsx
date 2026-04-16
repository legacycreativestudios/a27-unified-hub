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
    critical: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50",
    high: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-900/50",
    medium: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/50",
    low: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800",
  };

  const label = priority.charAt(0).toUpperCase() + priority.slice(1);
  const style = styles[priority as keyof typeof styles] || styles.low;

  return (
    <span className={cn("text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md border backdrop-blur-sm", style)}>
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

      <div className="grid gap-2">
        {sortedActions.map((action, index) => {
          const Icon = getIcon(action.icon);
          const isCritical = action.priority === 'critical';

          return (
            <motion.div
              key={action.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link to={action.link} className="block group">
                <div className={cn(
                  "relative overflow-hidden bg-card/40 backdrop-blur-sm rounded-xl border p-3 md:p-4 transition-all duration-200",
                  isCritical ? "border-red-500/30 bg-red-500/5" : "border-border/50 hover:border-primary/30 hover:bg-card/80"
                )}>
                  {/* Critical Indicator Strip */}
                  {isCritical && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500/80" />
                  )}

                  <div className="flex items-start gap-3 md:gap-4">
                    {/* Icon Box */}
                    <div className={cn(
                      "flex-shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center transition-colors",
                      `bg-${action.color}-500/10 text-${action.color}-600 dark:text-${action.color}-400`,
                      isCritical && "bg-red-500/10 text-red-600"
                    )}>
                      <Icon className="w-4 h-4 md:w-5 md:h-5" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5 md:mb-1">
                        <h3 className="font-bold text-sm md:text-base truncate pr-2 group-hover:text-primary transition-colors">
                          {action.title}
                        </h3>
                        <PriorityBadge priority={action.priority} />
                      </div>

                      <p className="text-xs md:text-sm text-muted-foreground line-clamp-1 mb-2 md:mb-3 leading-relaxed">
                        {action.description}
                      </p>

                      <div className="flex items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2 text-[10px] md:text-xs text-muted-foreground">
                          {action.created_at && (
                            <span className="flex items-center gap-1 opacity-80 backdrop-blur-md bg-muted/30 px-1.5 py-0.5 rounded">
                              <Clock className="w-2.5 h-2.5 md:w-3 md:h-3" />
                              {action.created_at}
                            </span>
                          )}
                          {/* Module Tag - Simplified */}
                          <span className="uppercase tracking-tight opacity-70 border border-border/40 px-1.5 py-0.5 rounded-[4px] text-[9px] font-medium">
                            {action.module.replace('_', ' ')}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                           {/* Desktop Label Button */}
                          <span className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-primary group-hover:translate-x-1 transition-transform">
                            {action.action_label}
                            <ArrowRight className="w-3 h-3" />
                          </span>
                          
                          {/* Mobile Arrow Only (Elite Look) */}
                          <div className="sm:hidden w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                             <ArrowRight className="w-3.5 h-3.5" />
                          </div>
                        </div>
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
