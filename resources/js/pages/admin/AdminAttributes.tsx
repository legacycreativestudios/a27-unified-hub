import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Plus, Trash2, Edit2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useConfirm } from "@/hooks/useConfirm";
import { Checkbox } from "@/components/ui/checkbox";
import DynamicIcon from "@/components/DynamicIcon";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

// Generic Attribute Interface
interface Attribute {
    id: number;
    name: string;
    slug?: string;
    description?: string;
    icon?: string; // For categories
    is_active?: boolean;
    sort_order?: number;
    count?: number;
    type?: string;
}

const AttributeManager = ({ type, title, description, hasIcon = false, viewType = 'pills' }: {
    type: string;
    title: string;
    description: string;
    hasIcon?: boolean;
    viewType?: 'table' | 'pills';
}) => {
    const queryClient = useQueryClient();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Attribute | null>(null);
    const [formData, setFormData] = useState({ name: "", description: "", icon: "" });
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const { confirm } = useConfirm();

    // Fetch Attributes
    const { data: items, isLoading } = useQuery({
        queryKey: ['attributes', type],
        queryFn: async () => {
            const { data } = await axios.get<Attribute[]>(`/admin/attributes/${type}`);
            return data;
        },
    });

    const displayItems = items;

    // Create/Update Mutation
    const mutation = useMutation({
        mutationFn: async (data: any) => {
            if (editingItem) {
                // Update logic would go here if backend supports PUT
                // For now, let's assume simple store or we might need a specific update endpoint
                // Since user didn't specify update endpoint in Phase 5, we'll focus on Create/Delete
                // or assume store handles upsert if ID provided?
                // Actually typical REST is PUT /admin/attributes/{type}/{id}
                // Let's implement CREATE for now as requested.
                return axios.put(`/admin/attributes/${type}/${editingItem.id}`, data);
            }
            return axios.post(`/admin/attributes/${type}`, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['attributes', type] });
            toast.success(`${title} saved successfully`);
            setIsDialogOpen(false);
            resetForm();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to save item");
        }
    });

    // Delete Mutation
    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            await axios.delete(`/admin/attributes/${type}/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['attributes', type] });
            toast.success("Item deleted");
        },
    });

    // Bulk Delete Mutation
    const bulkDeleteMutation = useMutation({
        mutationFn: async (ids: number[]) => {
            await axios.post(`/admin/attributes/${type}/bulk-delete`, { ids });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['attributes', type] });
            toast.success("Selected items deleted");
            setSelectedIds([]);
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name) {
            toast.error("Name is required");
            return;
        }
        mutation.mutate(formData);
    };

    const handleEdit = (item: Attribute) => {
        setEditingItem(item);
        setFormData({
            name: item.name,
            description: item.description || "",
            icon: item.icon || "",
        });
        setIsDialogOpen(true);
    };

    const resetForm = () => {
        setEditingItem(null);
        setFormData({ name: "", description: "", icon: "" });
    };

    const toggleSelect = (id: number) => {
        setSelectedIds((prev: number[]) =>
            prev.includes(id) ? prev.filter((i: number) => i !== id) : [...prev, id]
        );
    };

    const handleBulkDelete = async () => {
        const isConfirmed = await confirm({
            title: "Bulk Delete",
            description: `Are you sure you want to delete ${selectedIds.length} items? This cannot be undone.`,
            variant: "destructive",
            confirmText: "Delete All",
        });

        if (isConfirmed) {
            bulkDeleteMutation.mutate(selectedIds);
        }
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                        {selectedIds.length > 0 && (
                            <Button
                                variant="destructive"
                                size="icon"
                                onClick={handleBulkDelete}
                                disabled={bulkDeleteMutation.isPending}
                                className="h-9 w-9 rounded-full relative animate-in scale-in duration-200"
                                title={`Delete ${selectedIds.length} items`}
                            >
                                <Trash2 className="h-4 w-4" />
                                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-background text-[10px] font-bold border-2 border-background">
                                    {selectedIds.length}
                                </span>
                            </Button>
                        )}
                        <Dialog open={isDialogOpen} onOpenChange={(open) => {
                            setIsDialogOpen(open);
                            if (!open) resetForm();
                        }}>
                            <DialogTrigger asChild>
                                <Button size="icon" className="h-9 w-9 rounded-full shadow-gold" title={`Add ${title}`}>
                                    <Plus className="h-5 w-5" />
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>{editingItem ? 'Edit' : 'Add'} {title}</DialogTitle>
                                    <DialogDescription>
                                        {editingItem ? 'Update the details below.' : 'Create a new item for the system.'}
                                    </DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="e.g. Engineering"
                                        />
                                    </div>
                                    {hasIcon && (
                                        <div className="space-y-2">
                                            <Label htmlFor="icon">Icon (Lucide Name)</Label>
                                            <Input
                                                id="icon"
                                                value={formData.icon}
                                                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                                placeholder="e.g. Briefcase"
                                            />
                                        </div>
                                    )}
                                    <div className="space-y-2">
                                        <Label htmlFor="description">Description (Optional)</Label>
                                        <Input
                                            id="description"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Short description..."
                                        />
                                    </div>
                                    <DialogFooter>
                                        <Button type="submit" disabled={mutation.isPending}>
                                            {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            Save Changes
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex justify-center py-8"><Loader2 className="animate-spin" /></div>
                ) : (
                    viewType === 'table' ? (
                        <ScrollArea className="h-[400px] sm:h-[500px] border rounded-md">
                            <Table>
                                <TableHeader className="sticky top-0 bg-card z-10 shadow-sm">
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="w-[50px] bg-card">
                                            <Checkbox
                                                className="rounded-full border-primary/50 data-[state=checked]:bg-primary/20 data-[state=checked]:text-primary"
                                                checked={!!items?.length && selectedIds.length === items?.length}
                                                onCheckedChange={(checked) => {
                                                    if (checked) {
                                                        setSelectedIds(items?.map(i => i.id) || []);
                                                    } else {
                                                        setSelectedIds([]);
                                                    }
                                                }}
                                            />
                                        </TableHead>
                                        <TableHead className="bg-card whitespace-nowrap">Name</TableHead>
                                        {hasIcon && <TableHead className="bg-card whitespace-nowrap">Icon</TableHead>}
                                        <TableHead className="bg-card">Description</TableHead>
                                        <TableHead className="text-right bg-card">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {items?.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={hasIcon ? 5 : 4} className="text-center text-muted-foreground py-8">
                                                No items found. Add one to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        items?.map((item) => (
                                            <TableRow key={item.id} className={selectedIds.includes(item.id) ? "bg-primary/5" : ""}>
                                                <TableCell>
                                                    <Checkbox
                                                        className="rounded-full border-primary/50 data-[state=checked]:bg-primary/20 data-[state=checked]:text-primary"
                                                        checked={selectedIds.includes(item.id)}
                                                        onCheckedChange={() => toggleSelect(item.id)}
                                                    />
                                                </TableCell>
                                                <TableCell className="font-medium whitespace-nowrap">{item.name}</TableCell>
                                                {hasIcon && <TableCell className="whitespace-nowrap"><code className="text-xs bg-muted px-1 rounded">{item.icon}</code></TableCell>}
                                                <TableCell className="text-muted-foreground truncate max-w-[200px]">{item.description || '-'}</TableCell>
                                                <TableCell className="text-right space-x-2">
                                                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                                                        <Edit2 className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-destructive hover:text-destructive"
                                                        onClick={async () => {
                                                            const isConfirmed = await confirm({
                                                                title: "Delete Attribute",
                                                                description: "Are you sure? This cannot be undone.",
                                                                variant: "destructive",
                                                                confirmText: "Delete",
                                                            });
                                                            if (isConfirmed) {
                                                                deleteMutation.mutate(item.id);
                                                            }
                                                        }}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    ) : (
                        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
                            {displayItems?.length === 0 ? (
                                <div className="text-muted-foreground py-8 w-full text-center">No items found. Add one to get started.</div>
                            ) : (
                                displayItems?.map((item) => (
                                    <div
                                        key={item.id}
                                        className={`inline-flex items-center px-3 py-2 sm:py-1.5 rounded-lg sm:rounded-full border transition-colors group w-full sm:w-auto ${selectedIds.includes(item.id)
                                            ? "bg-primary/10 border-primary text-primary"
                                            : "bg-background hover:bg-muted/50"
                                            }`}
                                    >
                                        <div className="flex items-center flex-1">
                                            <Checkbox
                                                checked={selectedIds.includes(item.id)}
                                                onCheckedChange={() => toggleSelect(item.id)}
                                                className="mr-2 h-4 w-4 rounded-full border-primary/50 data-[state=checked]:bg-primary/20 data-[state=checked]:text-primary"
                                            />
                                            {hasIcon && item.icon && (
                                                <span className="mr-2 text-primary">
                                                    <DynamicIcon name={item.icon} size={14} strokeWidth={2.5} />
                                                </span>
                                            )}
                                            <span className="font-medium text-xs sm:text-sm">{item.name}</span>
                                        </div>
                                        <div className="ml-2 flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 rounded-full hover:bg-muted"
                                                onClick={() => handleEdit(item)}
                                            >
                                                <Edit2 className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 rounded-full hover:bg-destructive/10 text-destructive"
                                                onClick={async () => {
                                                    const isConfirmed = await confirm({
                                                        title: "Delete Attribute",
                                                        description: "Are you sure?",
                                                        variant: "destructive",
                                                        confirmText: "Delete",
                                                    });
                                                    if (isConfirmed) {
                                                        deleteMutation.mutate(item.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )
                )}
            </CardContent>
        </Card>
    );
};

const AdminAttributes = () => {
    return (
        <DashboardLayout>
            <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">System Attributes</h1>
                        <p className="text-sm text-muted-foreground mt-1">Manage master data and configurations.</p>
                    </div>
                </div>

                <Tabs defaultValue="jobs" className="w-full">
                    <TabsList className="w-full sm:w-auto grid grid-cols-3 sm:flex mb-6 bg-muted/50 p-1">
                        <TabsTrigger value="jobs" className="flex-1">Jobs</TabsTrigger>
                        <TabsTrigger value="skills" className="flex-1">Skills</TabsTrigger>
                        <TabsTrigger value="levels" className="flex-1">Levels</TabsTrigger>
                    </TabsList>

                    <TabsContent value="jobs" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <AttributeManager
                            type="categories"
                            title="Job Categories"
                            description="Manage job categories (e.g. Technology, Healthcare)."
                            hasIcon
                            viewType="table"
                        />
                        <AttributeManager
                            type="benefits"
                            title="Benefits"
                            description="Common job perks and benefits."
                            hasIcon
                            viewType="table"
                        />
                    </TabsContent>

                    <TabsContent value="skills" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <AttributeManager
                            type="skills"
                            title="Skills"
                            description="Standardized skills for job listings."
                            viewType="table"
                        />
                    </TabsContent>

                    <TabsContent value="levels" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <AttributeManager
                            type="experience-levels"
                            title="Experience Levels"
                            description="Professional experience tiers."
                            viewType="table"
                        />
                        <AttributeManager
                            type="education-levels"
                            title="Education Levels"
                            description="Manage academic requirement levels."
                            viewType="table"
                        />
                    </TabsContent>
                </Tabs>
            </div>
        </DashboardLayout>
    );
};

export default AdminAttributes;
