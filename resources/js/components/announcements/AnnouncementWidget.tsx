import { Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

export const AnnouncementWidget = () => {
    // Fetch Unread Count
    const { data } = useQuery({
        queryKey: ['announcements-unread-count'],
        queryFn: async () => {
            const { data } = await axios.get<{ unread_count: number }>('/announcements/unread-count');
            return data;
        },
        refetchInterval: 30000, // Refresh every 30 seconds
    });

    const unreadCount = data?.unread_count || 0;

    return (
        <Link to="/dashboard/announcements">
            <div className="relative">
                <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full h-10 w-10 hover:bg-muted text-muted-foreground hover:text-foreground"
                >
                    <Megaphone className="h-5 w-5" />
                    <span className="sr-only">Announcements</span>
                </Button>

                {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground ring-2 ring-background">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </div>
        </Link>
    );
};
