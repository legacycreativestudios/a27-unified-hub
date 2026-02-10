import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import {
    Info,
    CheckCircle2,
    AlertTriangle,
    AlertCircle,
    Briefcase,
    FileText,
    CreditCard,
    Star,
    MessageSquare,
    Calendar,
    Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Notification } from "@/hooks/useNotifications";

interface NotificationItemProps {
    notification: Notification;
    onRead: (id: string) => void;
    onClose?: () => void; // To close dropdown if needed
}

// Icon Mapping
// Icon Mapping
const getIcon = (type: string, iconName?: string, module?: string) => {
    // 1. Specific icon name check
    if (iconName) {
        switch (iconName) {
            case 'briefcase': return Briefcase;
            case 'file-text': return FileText;
            case 'credit-card': return CreditCard;
            case 'star': return Star;
            case 'message': return MessageSquare;
            case 'calendar': return Calendar;
            case 'users': return Users;
        }
    }

    // 2. Module based fallback
    if (module) {
        switch (module) {
            case 'jobs':
            case 'recruitment':
                return Briefcase;
            case 'billing':
            case 'finance':
            case 'invoices':
                return CreditCard;
            case 'users':
            case 'staff':
                return Users;
            case 'calendar':
            case 'interviews':
                return Calendar;
        }
    }

    // 3. Type based fallback
    switch (type) {
        case 'success': return CheckCircle2;
        case 'warning': return AlertTriangle;
        case 'error': return AlertCircle;
        default: return Info;
    }
};

const getColors = (type: string) => {
    switch (type) {
        case 'success': return "text-green-600 bg-green-500/10 border-green-200/50";
        case 'warning': return "text-orange-600 bg-orange-500/10 border-orange-200/50";
        case 'error': return "text-red-600 bg-red-500/10 border-red-200/50";
        default: return "text-blue-600 bg-blue-500/10 border-blue-200/50";
    }
};

export const NotificationItem = ({ notification, onRead, onClose }: NotificationItemProps) => {
    const navigate = useNavigate();
    const Icon = getIcon(notification.type, notification.icon, notification.module);
    const colors = getColors(notification.type);

    const handleClick = (e: React.MouseEvent) => {
        // Prevent event bubbling if needed, though usually not critical here
        e.stopPropagation();

        if (!notification.is_read) {
            onRead(notification.id);
        }

        if (notification.link) {
            // Check if external link
            if (notification.link.startsWith('http')) {
                window.open(notification.link, '_blank');
            } else {
                navigate(notification.link);
            }
            onClose?.();
        }
    };

    return (
        <div
            onClick={handleClick}
            className={cn(
                "group relative flex gap-4 p-4 sm:p-5 hover:bg-muted/50 transition-all duration-200 cursor-pointer border-b border-border/40 last:border-0",
                !notification.is_read ? "bg-primary/[0.03]" : "bg-transparent"
            )}
        >
            {/* Unread Indicator Dot */}
            {!notification.is_read && (
                <div className="absolute left-1.5 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.6)]" />
            )}

            <div className={cn(
                "h-12 w-12 shrink-0 rounded-2xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110",
                colors
            )}>
                <Icon size={22} strokeWidth={1.5} />
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                    <p className={cn(
                        "text-sm font-semibold leading-none truncate",
                        !notification.is_read ? "text-foreground" : "text-muted-foreground"
                    )}>
                        {notification.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(new Date(notification.timestamp || notification.created_at), { addSuffix: true })}
                    </p>
                </div>
                <p className={cn(
                    "text-xs leading-relaxed line-clamp-2",
                    !notification.is_read ? "text-muted-foreground" : "text-muted-foreground/70"
                )}>
                    {notification.message}
                </p>
            </div>
        </div>
    );
};
