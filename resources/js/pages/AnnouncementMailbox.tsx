import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Loader2, Mail, MailOpen, Calendar, ChevronRight, Inbox, ArrowLeft, ChevronLeft } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Announcement {
    id: number;
    title: string;
    content: string;
    type: string;
    is_read: boolean;
    published_at: string;
    created_at: string;
}

const AnnouncementMailbox = () => {
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
    const [page, setPage] = useState(1);

    const queryClient = useQueryClient();

    // Fetch User Announcements
    const { data: response, isLoading } = useQuery({
        queryKey: ['user-announcements', page],
        queryFn: async () => {
            const { data } = await axios.get('/announcements', {
                params: { page }
            });
            return data;
        },
    });

    const announcements = response?.data;
    const totalPages = response?.last_page || 1;

    const markAsRead = async (announcement: Announcement) => {
        if (!announcement.is_read) {
            try {
                await axios.put(`/announcements/${announcement.id}/read`);
                // Invalidate lists to refresh UI
                queryClient.invalidateQueries({ queryKey: ['user-announcements'] });
                queryClient.invalidateQueries({ queryKey: ['announcements-unread-count'] });
            } catch (error) {
                console.error("Failed to mark announcement as read", error);
            }
        }
        setSelectedAnnouncement(announcement);
    };

    return (
        <DashboardLayout>
            <div className="h-[calc(100vh-140px)] md:h-[calc(100vh-100px)] flex bg-background sm:border sm:rounded-xl overflow-hidden sm:shadow-sm max-w-7xl mx-auto my-0 md:my-4 sm:mx-6">
                {/* Inbox Sidebar */}
                <div className={cn(
                    "w-full sm:w-80 md:w-96 border-r flex flex-col bg-muted/20",
                    selectedAnnouncement ? "hidden sm:flex" : "flex"
                )}>
                    <div className="p-4 border-b bg-background flex items-center justify-between sticky top-0 z-10">
                        <h2 className="font-bold flex items-center gap-2">
                            <Inbox className="h-4 w-4 text-primary" />
                            Announcements
                        </h2>
                        {response && (
                            <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary border-none">{response.total}</Badge>
                        )}
                    </div>
                    <div className="flex-1 overflow-y-auto divide-y bg-background sm:bg-transparent text-foreground">
                        {isLoading ? (
                            <div className="flex items-center justify-center p-8">
                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                            </div>
                        ) : announcements?.length === 0 ? (
                            <div className="p-12 text-center text-muted-foreground space-y-3">
                                <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                                    <Mail className="h-8 w-8 opacity-20" />
                                </div>
                                <p className="text-sm font-medium">No announcements yet.</p>
                            </div>
                        ) : (
                            announcements?.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => markAsRead(item)}
                                    className={cn(
                                        "w-full text-left p-4 hover:bg-muted/50 transition-colors flex flex-col gap-1.5 group relative border-l-2 border-l-transparent",
                                        selectedAnnouncement?.id === item.id ? "bg-primary/5 border-l-primary" : "bg-transparent",
                                        !item.is_read && "bg-primary/[0.03]"
                                    )}
                                >
                                    <div className="flex items-center justify-between w-full">
                                        <div className="flex items-center gap-2 min-w-0">
                                            {!item.is_read && <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0 animate-pulse" />}
                                            <h3 className={cn(
                                                "text-sm truncate pr-4",
                                                !item.is_read ? "font-bold text-foreground" : "font-medium text-muted-foreground"
                                            )}>
                                                {item.title}
                                            </h3>
                                        </div>
                                        <span className={cn(
                                            "text-[10px] font-bold tracking-wider flex-shrink-0",
                                            !item.is_read ? "text-primary" : "text-muted-foreground"
                                        )}>
                                            {new Date(item.published_at || item.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="text-xs text-muted-foreground line-clamp-1 pr-6" dangerouslySetInnerHTML={{ __html: item.content.replace(/<[^>]*>?/gm, '') }} />
                                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30 absolute right-4 top-1/2 -translate-y-1/2 hidden sm:block group-hover:translate-x-1 transition-transform" />
                                </button>
                            ))
                        )}
                    </div>

                    {/* Sidebar Pagination */}
                    {totalPages > 1 && (
                        <div className="p-2 border-t flex items-center justify-between bg-muted/10">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                                disabled={page === 1}
                                className="h-8 w-8 p-0"
                            >
                                <ChevronLeft size={16} />
                            </Button>
                            <span className="text-[10px] text-muted-foreground font-medium">
                                Page {page} of {totalPages}
                            </span>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={page === totalPages}
                                className="h-8 w-8 p-0"
                            >
                                <ChevronRight size={16} />
                            </Button>
                        </div>
                    )}
                </div>

                {/* Message Detail View */}
                <div className={cn(
                    "flex-1 flex flex-col bg-background min-w-0",
                    selectedAnnouncement ? "flex" : "hidden sm:flex"
                )}>
                    {selectedAnnouncement ? (
                        <>
                            <div className="p-4 md:p-6 border-b flex items-center gap-4 bg-muted/5 sticky top-0 z-10 backdrop-blur-md">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="sm:hidden"
                                    onClick={() => setSelectedAnnouncement(null)}
                                >
                                    <ArrowLeft className="h-5 w-5" />
                                </Button>
                                <div className="flex-1 min-w-0">
                                    <h1 className="text-lg md:text-2xl font-bold tracking-tight truncate">{selectedAnnouncement.title}</h1>
                                    <p className="text-[10px] md:text-xs text-muted-foreground mt-1 flex items-center gap-1.5 font-medium">
                                        <Calendar className="h-3 w-3" />
                                        {new Date(selectedAnnouncement.published_at || selectedAnnouncement.created_at).toLocaleString()}
                                    </p>
                                </div>
                                <div className="hidden md:block p-2 rounded-full bg-primary/10 text-primary">
                                    <MailOpen className="h-5 w-5" />
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-6 md:p-10">
                                <article className="prose dark:prose-invert max-w-none prose-p:leading-relaxed prose-headings:font-bold prose-a:text-primary prose-img:rounded-xl">
                                    <div dangerouslySetInnerHTML={{ __html: selectedAnnouncement.content }} />
                                </article>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-muted/5">
                            <div className="p-6 rounded-full bg-muted/50 mb-4">
                                <Inbox className="h-10 w-10 text-muted-foreground/30" />
                            </div>
                            <h3 className="text-lg font-bold">Select an announcement</h3>
                            <p className="text-muted-foreground max-w-xs mt-2 text-sm leading-relaxed">
                                Choose a message from the list to view the full details and stay updated with the community.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AnnouncementMailbox;
