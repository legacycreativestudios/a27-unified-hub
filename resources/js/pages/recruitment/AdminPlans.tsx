import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea"; // Assuming you have this
import { Plus, Edit, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { useConfirm } from "@/hooks/useConfirm";

interface Plan {
    id: number;
    name: string;
    description: string;
    price: string;
    duration_days: number;
    job_limit: number;
    featured_limit: number;
    features: string[];
    is_active: boolean;
    sort_order: number;
    subscriptions_count?: number;
}

const AdminPlans = () => {
    const [plans, setPlans] = useState<Plan[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
    const { confirm } = useConfirm();

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "0",
        duration_days: "30",
        job_limit: "5",
        featured_limit: "0",
        features: "",
        sort_order: "0"
    });

    const fetchPlans = async () => {
        setIsLoading(true);
        try {
            const res = await axios.get("/admin/plans");
            setPlans(res.data.plans);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load plans");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPlans();
    }, []);

    const resetForm = () => {
        setFormData({
            name: "",
            description: "",
            price: "0",
            duration_days: "30",
            job_limit: "5",
            featured_limit: "0",
            features: "",
            sort_order: "0"
        });
        setEditingPlan(null);
    };

    const handleEdit = (plan: Plan) => {
        setEditingPlan(plan);
        setFormData({
            name: plan.name,
            description: plan.description || "",
            price: parseFloat(plan.price).toString(),
            duration_days: plan.duration_days.toString(),
            job_limit: plan.job_limit.toString(),
            featured_limit: plan.featured_limit.toString(),
            features: plan.features ? plan.features.join("\n") : "",
            sort_order: plan.sort_order.toString()
        });
        setIsDialogOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                price: parseFloat(formData.price),
                duration_days: parseInt(formData.duration_days),
                job_limit: parseInt(formData.job_limit),
                featured_limit: parseInt(formData.featured_limit),
                sort_order: parseInt(formData.sort_order),
                features: formData.features.split("\n").filter(f => f.trim() !== "")
            };

            if (editingPlan) {
                await axios.put(`/admin/plans/${editingPlan.id}`, payload);
                toast.success("Plan updated successfully");
            } else {
                await axios.post("/admin/plans", payload);
                toast.success("Plan created successfully");
            }

            setIsDialogOpen(false);
            fetchPlans();
            resetForm();
        } catch (error: any) {
            console.error(error);
            toast.error(error.response?.data?.message || "Failed to save plan");
        }
    };

    const toggleStatus = async (plan: Plan) => {
        try {
            await axios.post(`/admin/plans/${plan.id}/toggle`);
            toast.success(`Plan ${plan.is_active ? 'deactivated' : 'activated'}`);
            fetchPlans();
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const handleDelete = async (plan: Plan) => {
        const isConfirmed = await confirm({
            title: "Delete Plan",
            description: `Are you sure you want to delete the plan "${plan.name}"? This action cannot be undone.`,
            variant: "destructive",
            confirmText: "Delete",
        });

        if (!isConfirmed) return;
        try {
            await axios.delete(`/admin/plans/${plan.id}`);
            toast.success("Plan deleted");
            fetchPlans();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to delete plan");
        }
    };

    return (
        <DashboardLayout>
            <div className="p-6 max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-2xl font-bold">Recruitment Plans</h1>
                        <p className="text-muted-foreground">Manage subscription packages for employers.</p>
                    </div>
                    <Dialog open={isDialogOpen} onOpenChange={(open) => {
                        setIsDialogOpen(open);
                        if (!open) resetForm();
                    }}>
                        <DialogTrigger asChild>
                            <Button><Plus className="mr-2 h-4 w-4" /> Create Plan</Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>{editingPlan ? 'Edit Plan' : 'Create New Plan'}</DialogTitle>
                                <DialogDescription>Configure pricing and limits.</DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Plan Name</Label>
                                        <Input
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="e.g. Gold Tier"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Price (NGN)</Label>
                                        <Input
                                            type="number"
                                            value={formData.price}
                                            onChange={e => setFormData({ ...formData, price: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Duration (Days)</Label>
                                        <Input
                                            type="number"
                                            value={formData.duration_days}
                                            onChange={e => setFormData({ ...formData, duration_days: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Sort Order</Label>
                                        <Input
                                            type="number"
                                            value={formData.sort_order}
                                            onChange={e => setFormData({ ...formData, sort_order: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Job Post Limit (-1 for unlimited)</Label>
                                        <Input
                                            type="number"
                                            value={formData.job_limit}
                                            onChange={e => setFormData({ ...formData, job_limit: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Featured Job Limit</Label>
                                        <Input
                                            type="number"
                                            value={formData.featured_limit}
                                            onChange={e => setFormData({ ...formData, featured_limit: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Description</Label>
                                    <Input
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Features (One per line)</Label>
                                    <Textarea
                                        value={formData.features}
                                        onChange={e => setFormData({ ...formData, features: e.target.value })}
                                        placeholder="- Feature 1&#10;- Feature 2"
                                        rows={5}
                                    />
                                </div>
                                <DialogFooter>
                                    <Button type="submit">{editingPlan ? 'Update Plan' : 'Create Plan'}</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="border rounded-md hidden md:block">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Limits</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center h-24">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                                    </TableCell>
                                </TableRow>
                            ) : plans.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                                        No plans found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                plans.map(plan => (
                                    <TableRow key={plan.id}>
                                        <TableCell>{plan.sort_order}</TableCell>
                                        <TableCell className="font-medium">
                                            <div>{plan.name}</div>
                                            <div className="text-xs text-muted-foreground">{plan.duration_days} days</div>
                                        </TableCell>
                                        <TableCell>₦{parseFloat(plan.price).toLocaleString()}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-1 text-xs">
                                                <Badge variant="outline" className="w-fit">
                                                    Jobs: {plan.job_limit === -1 ? '∞' : plan.job_limit}
                                                </Badge>
                                                <Badge variant="secondary" className="w-fit">
                                                    Featured: {plan.featured_limit}
                                                </Badge>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Switch
                                                checked={plan.is_active}
                                                onCheckedChange={() => toggleStatus(plan)}
                                            />
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => handleEdit(plan)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(plan)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Mobile Card Layout */}
                <div className="md:hidden space-y-4">
                    {isLoading ? (
                        <div className="text-center py-10 text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></div>
                    ) : plans.length === 0 ? (
                        <div className="text-center py-10 text-muted-foreground">No plans found.</div>
                    ) : (
                        plans.map(plan => (
                            <div key={plan.id} className="bg-card border rounded-lg p-4 flex flex-col gap-3">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="font-bold text-lg">{plan.name}</div>
                                        <div className="text-xs text-muted-foreground">{plan.duration_days} days • Sort: {plan.sort_order}</div>
                                    </div>
                                    <div className="font-bold text-primary">
                                        ₦{parseFloat(plan.price).toLocaleString()}
                                    </div>
                                </div>

                                <div className="flex gap-2 flex-wrap">
                                    <Badge variant="outline">
                                        Jobs: {plan.job_limit === -1 ? '∞' : plan.job_limit}
                                    </Badge>
                                    <Badge variant="secondary">
                                        Featured: {plan.featured_limit}
                                    </Badge>
                                </div>

                                <div className="flex items-center justify-between pt-3 border-t mt-1">
                                    <div className="flex items-center gap-2">
                                        <Label className="text-xs text-muted-foreground">Active</Label>
                                        <Switch
                                            checked={plan.is_active}
                                            onCheckedChange={() => toggleStatus(plan)}
                                            className="scale-75 origin-left"
                                        />
                                    </div>
                                    <div className="flex gap-1">
                                        <Button variant="ghost" size="sm" onClick={() => handleEdit(plan)}>
                                            <Edit className="h-4 w-4 mr-1" /> Edit
                                        </Button>
                                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDelete(plan)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AdminPlans;
