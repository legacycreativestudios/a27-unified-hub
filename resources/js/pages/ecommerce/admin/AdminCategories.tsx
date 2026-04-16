import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle,
    DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import axios from "axios";
import { toast } from "sonner";
import { useConfirm } from "@/hooks/useConfirm";

const AdminCategories = () => {
    const { confirm } = useConfirm();
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading]       = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editing, setEditing]       = useState<any>(null);
    const [form, setForm]             = useState({ name: "", description: "", icon: "" });
    const [saving, setSaving]         = useState(false);

    const fetchCategories = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get("/ecommerce/admin/categories");
            setCategories(res.data || []);
        } catch { /* silent */ }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchCategories(); }, [fetchCategories]);

    const openCreate = () => {
        setEditing(null);
        setForm({ name: "", description: "", icon: "" });
        setIsDialogOpen(true);
    };
    const openEdit = (cat: any) => {
        setEditing(cat);
        setForm({ name: cat.name, description: cat.description || "", icon: cat.icon || "" });
        setIsDialogOpen(true);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            if (editing) {
                await axios.patch(`/ecommerce/admin/categories/${editing.id}`, form);
                toast.success("Category updated");
            } else {
                await axios.post("/ecommerce/admin/categories", form);
                toast.success("Category created");
            }
            setIsDialogOpen(false);
            fetchCategories();
        } catch (e: any) {
            toast.error(e?.response?.data?.message || "Failed to save category");
        } finally { setSaving(false); }
    };

    const handleDelete = async (cat: any) => {
        const ok = await confirm({
            title: "Delete Category",
            description: `Delete "${cat.name}"? Products in this category must be reassigned first.`,
            confirmText: "Delete", variant: "destructive",
        });
        if (!ok) return;
        try {
            await axios.delete(`/ecommerce/admin/categories/${cat.id}`);
            toast.success("Category deleted");
            fetchCategories();
        } catch (e: any) {
            toast.error(e?.response?.data?.message || "Failed to delete category");
        }
    };

    return (
        <>
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold font-heading">Product Categories</h1>
                        <p className="text-muted-foreground">Organise your product catalogue into categories</p>
                    </div>
                    <Button onClick={openCreate} className="gap-2">
                        <Plus size={16} /> Add Category
                    </Button>
                </div>

                {loading ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        {[1,2,3,4].map(i => <div key={i} className="h-28 bg-muted animate-pulse rounded-xl" />)}
                    </div>
                ) : categories.length === 0 ? (
                    <div className="text-center py-20">
                        <Tag className="h-12 w-12 mx-auto mb-3 text-muted-foreground/20" />
                        <p className="text-muted-foreground">No categories yet. Create your first one.</p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {categories.map((cat: any) => (
                            <Card key={cat.id} className="group hover:shadow-md transition-all bg-card/50 border-none shadow-sm">
                                <CardContent className="p-6 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                            <Tag size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold">{cat.name}</h3>
                                            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{cat.description || "No description"}</p>
                                            <Badge variant="outline" className="mt-2 text-[10px] font-bold">
                                                {cat.products_count || 0} products
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 shrink-0">
                                        <Button size="icon" variant="ghost" onClick={() => openEdit(cat)}>
                                            <Pencil size={15} />
                                        </Button>
                                        <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => handleDelete(cat)}>
                                            <Trash2 size={15} />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader>
                        <DialogTitle>{editing ? "Edit Category" : "Add Category"}</DialogTitle>
                        <DialogDescription>
                            {editing ? "Update this category's details." : "Create a new product category."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-1.5">
                            <Label className="text-xs">Category Name</Label>
                            <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs">Description</Label>
                            <Textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs">Icon Name (optional)</Label>
                            <Input placeholder="e.g. shirt, cpu, home" value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleSave} disabled={saving}>
                            {saving ? "Saving..." : editing ? "Save Changes" : "Create Category"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default AdminCategories;
