import { Bell, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotifications } from "@/hooks/useNotifications";
import { NotificationItem } from "./NotificationItem";
import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

export const NotificationBell = () => {
    const {
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        deleteAllNotifications,
        fetchNotifications
    } = useNotifications();
    const [open, setOpen] = useState(false);
    const isMobile = useIsMobile();

    // Refresh on open
    const handleOpenChange = (newOpen: boolean) => {
        setOpen(newOpen);
        if (newOpen) {
            fetchNotifications();
        }
    };

    const NotificationContent = ({ isMobileView = false }: { isMobileView?: boolean }) => (
        <div className="flex flex-col h-full bg-background">
            {/* Header */}
            <div className={cn(
                "flex items-center justify-between p-4 border-b border-border/40",
                isMobileView && "pt-12" // Increased from pt-6 to avoid close button
            )}>
                <h4 className="font-semibold text-base">Notifications</h4>
                <div className="flex items-center gap-1">
                    {unreadCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2 text-[11px] text-primary hover:text-primary/80 hover:bg-primary/5"
                            onClick={() => markAllAsRead()}
                        >
                            <Check className="mr-1 h-3 w-3" />
                            Mark all read
                        </Button>
                    )}
                    {notifications.length > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2 text-[11px] text-muted-foreground hover:text-destructive hover:bg-destructive/5"
                            onClick={() => {
                                if (window.confirm("Are you sure you want to clear all notifications?")) {
                                    deleteAllNotifications();
                                }
                            }}
                        >
                            <Trash2 className="mr-1 h-3 w-3" />
                            Clear all
                        </Button>
                    )}
                </div>
            </div>

            {/* List */}
            <ScrollArea className={cn(isMobileView ? "flex-1" : "h-[450px]")}>
                {notifications.length > 0 ? (
                    <div className="flex flex-col">
                        {notifications.map((notification) => (
                            <NotificationItem
                                key={notification.id}
                                notification={notification}
                                onRead={markAsRead}
                                onClose={() => setOpen(false)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                        <div className="h-16 w-16 rounded-full bg-muted/30 flex items-center justify-center mb-4">
                            <Bell className="h-8 w-8 text-muted-foreground/30" />
                        </div>
                        <p className="text-base font-semibold text-foreground">All caught up!</p>
                        <p className="text-sm text-muted-foreground mt-2 max-w-[200px]">
                            No new notifications at the moment.
                        </p>
                    </div>
                )}
            </ScrollArea>
        </div>
    );

    const Trigger = (
        <div className="relative">
            <Button
                variant="ghost"
                size="icon"
                className="rounded-full h-10 w-10 hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-200"
            >
                <Bell className={cn("h-5 w-5", unreadCount > 0 && "animate-none")} />
                <span className="sr-only">Notifications</span>
            </Button>

            {unreadCount > 0 && (
                <span className="absolute top-2.5 right-2.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-background animate-pulse" />
            )}
        </div>
    );

    if (isMobile) {
        return (
            <Sheet open={open} onOpenChange={handleOpenChange}>
                <SheetTrigger asChild>
                    {Trigger}
                </SheetTrigger>
                <SheetContent side="right" className="p-0 w-full sm:max-w-md border-l-0">
                    <SheetHeader className="sr-only">
                        <SheetTitle>Notifications</SheetTitle>
                    </SheetHeader>
                    <NotificationContent isMobileView />
                </SheetContent>
            </Sheet>
        );
    }

    return (
        <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
                {Trigger}
            </PopoverTrigger>
            <PopoverContent className="w-96 p-0 mt-2 shadow-2xl border-border/50 overflow-hidden" align="end">
                <NotificationContent />
            </PopoverContent>
        </Popover>
    );
};
