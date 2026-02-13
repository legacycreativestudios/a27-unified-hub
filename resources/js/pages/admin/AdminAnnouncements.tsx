import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Trash2, Edit2, Loader2, Send, Mail, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useConfirm } from "@/hooks/useConfirm";

interface Announcement {
    id: number;
    title: string;
    content: string;
    type: 'dashboard' | 'email' | 'both';
    target_audience: string[];
    status: 'draft' | 'published';
    published_at: string | null;
    expires_at: string | null;
    created_at: string;
}

const AdminAnnouncements = () => {
    const queryClient = useQueryClient();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [editingItem, setEditingItem] = useState<Announcement | null>(null);
    const { confirm } = useConfirm();
    const [formData, setFormData] = useState({
        title: "",
        content: "",
        type: "both" as 'dashboard' | 'email' | 'both',
        target_audience: [] as string[],
        status: "draft" as 'draft' | 'published',
        published_at: "",
        expires_at: "",
    });

    const audienceOptions = [
        { id: 'all', label: 'All Users' },
        { id: 'individual', label: 'Individuals/Candidates' },
        { id: 'company', label: 'Companies/Employers' },
        { id: 'staff', label: 'Staff' },
        { id: 'admin', label: 'Admins' },
    ];

    // Fetch Announcements
    const { data: response, isLoading } = useQuery({
        queryKey: ['admin-announcements', page],
        queryFn: async () => {
            const { data } = await axios.get('/admin/announcements', {
                params: { page }
            });
            return data;
        },
    });

    const announcements = response?.data;
    const totalPages = response?.last_page || 1;

    // Create/Update Mutation
    const mutation = useMutation({
        mutationFn: async (data: any) => {
            if (editingItem) {
                return axios.put(`/admin/announcements/${editingItem.id}`, data);
            }
            return axios.post('/admin/announcements', data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-announcements'] });
            toast.success("Announcement saved successfully");
            setIsDialogOpen(false);
            resetForm();
        },
    });

    // Delete Mutation
    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            await axios.delete(`/admin/announcements/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-announcements'] });
            toast.success("Announcement deleted");
        },
    });

    // Broadcast Mutation
    const broadcastMutation = useMutation({
        mutationFn: async (id: number) => {
            const { data } = await axios.post(`/admin/announcements/${id}/broadcast`);
            return data;
        },
        onSuccess: (data) => {
            toast.success(data.message);
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to broadcast");
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title || !formData.content) {
            toast.error("Title and content are required");
            return;
        }
        mutation.mutate(formData);
    };

    const handleEdit = (item: Announcement) => {
        setEditingItem(item);
        setFormData({
            title: item.title,
            content: item.content,
            type: item.type,
            target_audience: item.target_audience || [],
            status: item.status,
            published_at: item.published_at ? new Date(item.published_at).toISOString().slice(0, 16) : "",
            expires_at: item.expires_at ? new Date(item.expires_at).toISOString().slice(0, 16) : "",
        });
        setIsDialogOpen(true);
    };

    const resetForm = () => {
        setEditingItem(null);
        setFormData({
            title: "",
            content: "",
            type: "both",
            target_audience: [],
            status: "draft",
            published_at: "",
            expires_at: "",
        });
    };

    const toggleAudience = (id: string) => {
        setFormData(prev => {
            const current = prev.target_audience;
            if (id === 'all') {
                return { ...prev, target_audience: current.includes('all') ? [] : ['all'] };
            }
            const filtered = current.filter(a => a !== 'all');
            return {
                ...prev,
                target_audience: filtered.includes(id)
                    ? filtered.filter(a => a !== id)
                    : [...filtered, id]
            };
        });
    };

    return (
        <DashboardLayout>
            <div className="p-6 space-y-6 max-w-7xl mx-auto">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Announcements</h1>
                        <p className="text-sm text-muted-foreground">Manage system-wide announcements and weekly newsletters.</p>
                    </div>
                    <Dialog open={isDialogOpen} onOpenChange={(open) => {
                        setIsDialogOpen(open);
                        if (!open) resetForm();
                    }}>
                        <DialogTrigger asChild>
                            <Button className="w-full sm:w-auto"><Plus className="mr-2 h-4 w-4" /> Create Announcement</Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[90vh] p-0 flex flex-col w-[95vw] sm:w-full">
                            <DialogHeader className="p-4 md:p-6 pb-2 border-b">
                                <DialogTitle>{editingItem ? 'Edit' : 'Create'} Announcement</DialogTitle>
                                <DialogDescription>
                                    Prepare your message for the community.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
                                <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="title">Title</Label>
                                                <Input
                                                    id="title"
                                                    value={formData.title}
                                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                    placeholder="e.g. Weekly Update - January Week 4"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label>Target Audience</Label>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 border rounded-md bg-muted/50">
                                                    {audienceOptions.map((opt) => (
                                                        <div key={opt.id} className="flex items-center space-x-2">
                                                            <Checkbox
                                                                id={`audience-${opt.id}`}
                                                                checked={formData.target_audience.includes(opt.id)}
                                                                onCheckedChange={() => toggleAudience(opt.id)}
                                                            />
                                                            <label htmlFor={`audience-${opt.id}`} className="text-sm font-medium leading-none cursor-pointer">
                                                                {opt.label}
                                                            </label>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="type">Channel</Label>
                                                    <select
                                                        id="type"
                                                        className="w-full h-10 px-3 rounded-md border border-input bg-background"
                                                        value={formData.type}
                                                        onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                                                    >
                                                        <option value="both">Both</option>
                                                        <option value="dashboard">Dashboard Only</option>
                                                        <option value="email">Email Only</option>
                                                    </select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="status">Status</Label>
                                                    <select
                                                        id="status"
                                                        className="w-full h-10 px-3 rounded-md border border-input bg-background"
                                                        value={formData.status}
                                                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                                                    >
                                                        <option value="draft">Draft</option>
                                                        <option value="published">Published</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="published_at">Publish Date (Optional)</Label>
                                                <Input
                                                    id="published_at"
                                                    type="datetime-local"
                                                    value={formData.published_at}
                                                    onChange={(e) => setFormData({ ...formData, published_at: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="expires_at">Expiry Date (Optional)</Label>
                                                <Input
                                                    id="expires_at"
                                                    type="datetime-local"
                                                    value={formData.expires_at}
                                                    onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                                                />
                                            </div>
                                            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg text-xs space-y-2">
                                                <p className="font-semibold text-primary flex items-center gap-2">
                                                    <Mail className="h-3 w-3" /> Newsletter Tip
                                                </p>
                                                <p className="text-muted-foreground">
                                                    Newsletters are <strong>not</strong> sent automatically when publishing. You must manually click the "Broadcast" button for published items.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Content</Label>
                                        <RichTextEditor
                                            value={formData.content}
                                            onChange={(content) => setFormData({ ...formData, content })}
                                            placeholder="Write your announcement content here..."
                                            className="min-h-[300px]"
                                        />
                                    </div>
                                </div>

                                <DialogFooter className="p-4 md:p-6 pt-2 border-t bg-background">
                                    <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                                    <Button type="submit" className="w-full sm:w-auto" disabled={mutation.isPending}>
                                        {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Save Announcement
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : announcements?.length === 0 ? (
                    <Card className="p-12 text-center text-muted-foreground border-dashed bg-muted/10">
                        <Mail className="h-10 w-10 mx-auto mb-4 opacity-20" />
                        <p>No announcements found. Create your first one above!</p>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {/* Mobile Gmail List Style View */}
                        <div className="flex flex-col md:hidden border rounded-xl overflow-hidden bg-background divide-y">
                            {announcements?.map((item: any) => (
                                <div key={item.id} className="p-4 flex flex-col gap-3 hover:bg-muted/30 transition-colors">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="space-y-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-sm truncate">{item.title}</h3>
                                                <Badge variant={item.status === 'published' ? 'default' : 'secondary'} className="text-[9px] h-4 px-1 capitalize flex-shrink-0">
                                                    {item.status}
                                                </Badge>
                                            </div>
                                            <div className="text-xs text-muted-foreground line-clamp-1" dangerouslySetInnerHTML={{ __html: item.content.replace(/<[^>]*>?/gm, '') }} />
                                        </div>
                                        <span className="text-[10px] text-muted-foreground font-medium whitespace-nowrap pt-0.5">
                                            {new Date(item.created_at).toLocaleDateString()}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex flex-wrap gap-1">
                                            <Badge variant="outline" className="text-[9px] uppercase px-1 h-4 border-primary/20 text-primary bg-primary/5">{item.type}</Badge>
                                            {item.target_audience?.slice(0, 2).map((a: any) => (
                                                <Badge key={a} variant="secondary" className="text-[9px] uppercase px-1 h-4">{a}</Badge>
                                            ))}
                                            {item.target_audience?.length > 2 && (
                                                <Badge variant="secondary" className="text-[9px] uppercase px-1 h-4">+{item.target_audience.length - 2}</Badge>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            {item.status === 'published' && (item.type === 'email' || item.type === 'both') && (
                                                <Button
                                                    variant="secondary"
                                                    size="icon"
                                                    className="h-8 w-8 text-primary bg-primary/10 hover:bg-primary/20 border-none shadow-none"
                                                    onClick={() => broadcastMutation.mutate(item.id)}
                                                    disabled={broadcastMutation.isPending}
                                                    title="Broadcast Newsletter"
                                                >
                                                    {broadcastMutation.isPending && broadcastMutation.variables === item.id
                                                        ? <Loader2 className="h-3 w-4 animate-spin" />
                                                        : <Send className="h-3.5 w-3.5" />
                                                    }
                                                </Button>
                                            )}
                                            <Button variant="secondary" size="icon" className="h-8 w-8 border-none shadow-none" onClick={() => handleEdit(item)}>
                                                <Edit2 className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button
                                                variant="secondary"
                                                size="icon"
                                                className="h-8 w-8 text-destructive bg-destructive/10 hover:bg-destructive/20 border-none shadow-none"
                                                onClick={async () => {
                                                    const confirmed = await confirm({
                                                        title: "Delete Announcement",
                                                        description: "Are you sure you want to delete this announcement?",
                                                        variant: "destructive",
                                                        confirmText: "Delete",
                                                    });
                                                    if (confirmed) {
                                                        deleteMutation.mutate(item.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Desktop Table View */}
                        <Card className="hidden md:block overflow-hidden border-muted/60">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Announcement</TableHead>
                                        <TableHead>Channel</TableHead>
                                        <TableHead>Target</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {announcements?.map((item: any) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="max-w-[300px]">
                                                <div className="font-medium truncate">{item.title}</div>
                                                <div className="text-xs text-muted-foreground truncate" dangerouslySetInnerHTML={{ __html: item.content.slice(0, 100).replace(/<[^>]*>?/gm, '') }} />
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap">
                                                <Badge variant="outline" className="capitalize">{item.type}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-1">
                                                    {item.target_audience?.map((a: any) => (
                                                        <Badge key={a} variant="secondary" className="text-[10px] uppercase">{a}</Badge>
                                                    ))}
                                                </div>
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap">
                                                <Badge variant={item.status === 'published' ? 'default' : 'secondary'} className="capitalize">
                                                    {item.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-xs whitespace-nowrap">
                                                {new Date(item.created_at).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {item.status === 'published' && (item.type === 'email' || item.type === 'both') && (
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            className="h-8 w-8 text-primary border-primary/20 hover:bg-primary/5"
                                                            title="Broadcast Newsletter"
                                                            onClick={() => broadcastMutation.mutate(item.id)}
                                                            disabled={broadcastMutation.isPending}
                                                        >
                                                            {broadcastMutation.isPending && broadcastMutation.variables === item.id
                                                                ? <Loader2 className="h-4 w-4 animate-spin" />
                                                                : <Send className="h-3.5 w-3.5" />
                                                            }
                                                        </Button>
                                                    )}
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(item)}>
                                                        <Edit2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-destructive hover:bg-destructive/5"
                                                        onClick={async () => {
                                                            const confirmed = await confirm({
                                                                title: "Delete Announcement",
                                                                description: "Are you sure you want to delete this announcement?",
                                                                variant: "destructive",
                                                                confirmText: "Delete",
                                                            });
                                                            if (confirmed) {
                                                                deleteMutation.mutate(item.id);
                                                            }
                                                        }}
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Card>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-center space-x-2 py-4 border-t">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                                    disabled={page === 1}
                                >
                                    <ChevronLeft size={16} className="mr-2" />
                                    Previous
                                </Button>
                                <span className="text-sm text-muted-foreground">
                                    Page {page} of {totalPages}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={page === totalPages}
                                >
                                    Next
                                    <ChevronRight size={16} className="ml-2" />
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default AdminAnnouncements;
