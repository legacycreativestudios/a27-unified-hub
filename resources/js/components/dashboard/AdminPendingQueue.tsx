import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
    Briefcase,
    Home,
    Sparkles,
    Palette,
    ChevronRight,
    AlertCircle,
    LucideIcon
} from "lucide-react";

interface PendingAction {
    id: string;
    label: string;
    count: number;
    icon: string;
    color: string;
    link: string;
}

const iconMap: Record<string, LucideIcon> = {
    briefcase: Briefcase,
    home: Home,
    sparkles: Sparkles,
    palette: Palette
};

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
    amber: { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-200 dark:border-amber-800' },
    orange: { bg: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-600 dark:text-orange-400', border: 'border-orange-200 dark:border-orange-800' },
    cyan: { bg: 'bg-cyan-50 dark:bg-cyan-900/20', text: 'text-cyan-600 dark:text-cyan-400', border: 'border-cyan-200 dark:border-cyan-800' },
    purple: { bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800' },
};

const AdminPendingQueue = () => {
    const [pending, setPending] = useState<PendingAction[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchPending = async () => {
            try {
                const { data } = await axios.get('/dashboard/admin/pending-actions');
                setPending(data);
            } catch (error) {
                console.error("Failed to load pending actions", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchPending();
    }, []);

    if (isLoading) {
        return (
            <div className="rounded-xl border border-border bg-card p-6">
                <div className="space-y-3">
                    {[1, 2].map(i => (
                        <div key={i} className="h-14 bg-muted animate-pulse rounded-lg" />
                    ))}
                </div>
            </div>
        );
    }

    if (pending.length === 0) {
        return (
            <div className="rounded-xl border border-border bg-card p-6 text-center">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <AlertCircle className="h-8 w-8" />
                    <p className="text-sm">No pending items requiring approval</p>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
            {pending.map((item, index) => {
                const Icon = iconMap[item.icon] || Briefcase;
                const colors = colorMap[item.color] || colorMap.amber;

                return (
                    <Link
                        key={item.id}
                        to={item.link}
                        className={`flex items-center justify-between p-4 hover:bg-muted/50 transition-colors ${index !== pending.length - 1 ? 'border-b border-border' : ''
                            }`}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`p-2 rounded-lg ${colors.bg}`}>
                                <Icon className={`h-5 w-5 ${colors.text}`} />
                            </div>
                            <div>
                                <p className="font-medium text-sm">{item.label}</p>
                                <p className="text-xs text-muted-foreground">{item.count} item{item.count > 1 ? 's' : ''} pending</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${colors.bg} ${colors.text}`}>
                                {item.count}
                            </span>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                    </Link>
                );
            })}
        </div>
    );
};

export default AdminPendingQueue;
