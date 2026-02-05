import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { ActivityItem } from "@/hooks/useDashboardData";

interface RecentActivityProps {
    activities: ActivityItem[];
}

const RecentActivity = ({ activities }: RecentActivityProps) => {
    const getStatusColor = (activity: ActivityItem) => {
        if (activity.status === 'completed') return { bg: 'bg-emerald-500/10', text: 'text-emerald-500' };
        if (activity.status === 'upcoming') return { bg: 'bg-blue-500/10', text: 'text-blue-500' };
        if (activity.status === 'failed') return { bg: 'bg-red-500/10', text: 'text-red-500' };
        if (activity.is_read) return { bg: 'bg-secondary', text: 'text-muted-foreground' };
        return { bg: 'bg-amber-500/10', text: 'text-amber-500' };
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
        >
            <h2 className="text-lg font-semibold tracking-tight mb-4">Recent Activity</h2>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
                {activities.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                        No recent activity
                    </div>
                ) : (
                    activities.map((activity, index) => {
                        const ActivityIcon = activity.icon;
                        const colors = getStatusColor(activity);

                        return (
                            <div
                                key={activity.id}
                                className={`flex items-center gap-4 p-5 ${index !== activities.length - 1 ? 'border-b border-border' : ''
                                    } hover:bg-secondary/50 transition-colors ${!activity.is_read ? 'bg-primary/5' : ''
                                    }`}
                            >
                                <div className={`p-3 rounded-xl ${colors.bg}`}>
                                    <ActivityIcon size={20} className={colors.text} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="font-medium truncate">{activity.title}</div>
                                    <div className="text-sm text-muted-foreground truncate">
                                        {activity.description}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Clock size={14} />
                                    {activity.time}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </motion.div>
    );
};

export default RecentActivity;
