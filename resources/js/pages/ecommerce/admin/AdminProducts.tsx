import { useState, useEffect, useCallback } from "react";
import { MoreHorizontal, Plus, Search, Filter, Pencil, Trash2, Package } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
    Collapsible, CollapsibleContent, CollapsibleTrigger,
} from "@/components/ui/collapsible";
import DataTablePagination from "@/components/dashboard/DataTablePagination";
import axios from "axios";
import { toast } from "sonner";
import { useConfirm } from "@/hooks/useConfirm";

const emptyForm = {
    category_id: "",
    name: "",
    description: "",
    price: "",
    stock_quantity: "",
    status: "active",
    images: "",
};

const AdminProducts = () => {
    const { confirm } = useConfirm();
    const [products, setProducts] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [pagination, setPagination] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [filtersOpen, setFiltersOpen] = useState(false);

    const [search, setSearch]     = useState("");
    const [statusFilter, setStatusFilter]   = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [page, setPage]         = useState(1);
    const [perPage, setPerPage]   = useState(20);

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editing, setEditing]   = useState<any>(null);
    const [form, setForm]         = useState(emptyForm);
    const [saving, setSaving]     = useState(false);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = { page, per_page: perPage };
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;
            if (categoryFilter) params.category_id = categoryFilter;
            const res = await axios.get("/ecommerce/admin/products", { params });
            setProducts(res.data.data || []);
            setPagination(res.data);
        } catch { /* silent */ }
        finally { setLoading(false); }
    }, [page, perPage, search, statusFilter, categoryFilter]);

    useEffect(() => {
        axios.get("/ecommerce/admin/categories").then(r => setCategories(r.data || []));
    }, []);

    useEffect(() => {
        const t = setTimeout(fetchProducts, 300);
        return () => clearTimeout(t);
    }, [fetchProducts]);

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setIsDialogOpen(true);
    };

    const openEdit = (product: any) => {
        setEditing(product);
        setForm({
            category_id:    String(product.category_id),
            name:           product.name,
            description:    product.description || "",
            price:          String(product.price),
            stock_quantity: String(product.stock_quantity),
            status:         product.status,
            images:         product.images?.[0] || "",
        });
        setIsDialogOpen(true);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const payload = {
                category_id:    Number(form.category_id),
                name:           form.name,
                description:    form.description,
                price:          Number(form.price),
                stock_quantity: Number(form.stock_quantity),
                status:         form.status,
                images:         form.images ? [form.images] : [],
            };
            if (editing) {
                await axios.patch(`/ecommerce/admin/products/${editing.id}`, payload);
                toast.success("Product updated");
            } else {
                await axios.post("/ecommerce/admin/products", payload);
                toast.success("Product created");
            }
            setIsDialogOpen(false);
            fetchProducts();
        } catch (e: any) {
            const msg = e?.response?.data?.message || "Failed to save product";
            toast.error(msg);
        } finally { setSaving(false); }
    };

    const handleDelete = async (product: any) => {
        const ok = await confirm({
            title: "Delete Product",
            description: `Delete "${product.name}"? This cannot be undone.`,
            confirmText: "Delete", variant: "destructive",
        });
        if (!ok) return;
        try {
            await axios.delete(`/ecommerce/admin/products/${product.id}`);
            toast.success("Product deleted");
            fetchProducts();
        } catch { toast.error("Failed to delete product"); }
    };

    const setField = (field: string, val: string) => setForm(f => ({ ...f, [field]: val }));

    return (
        <>
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold font-heading">Product Management</h1>
                        <p className="text-muted-foreground">Create, edit and manage the marketplace catalogue</p>
                    </div>
                    <Button onClick={openCreate} className="gap-2">
                        <Plus size={16} /> Add Product
                    </Button>
                </div>

                {/* Filters */}
                <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen} className="bg-card p-4 rounded-lg border space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search products..." className="pl-8" value={search}
                                onChange={e => { setSearch(e.target.value); setPage(1); }} />
                        </div>
                        <CollapsibleTrigger asChild>
                            <Button variant="outline" className="gap-2"><Filter size={16} /> Filters</Button>
                        </CollapsibleTrigger>
                    </div>
                    <CollapsibleContent>
                        <div className="flex flex-wrap gap-4 pt-2">
                            <div className="space-y-1.5 min-w-[180px]">
                                <Label className="text-xs">Status</Label>
                                <Select value={statusFilter || "all"} onValueChange={v => { setStatusFilter(v === "all" ? "" : v); setPage(1); }}>
                                    <SelectTrigger><SelectValue placeholder="All Statuses" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Statuses</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="draft">Draft</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5 min-w-[180px]">
                                <Label className="text-xs">Category</Label>
                                <Select value={categoryFilter || "all"} onValueChange={v => { setCategoryFilter(v === "all" ? "" : v); setPage(1); }}>
                                    <SelectTrigger><SelectValue placeholder="All Categories" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Categories</SelectItem>
                                        {categories.map((c: any) => (
                                            <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CollapsibleContent>
                </Collapsible>

                {/* Table */}
                <div className="bg-card border border-border rounded-xl overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Stock</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                [1,2,3].map(i => (
                                    <TableRow key={i}><TableCell colSpan={6}><div className="h-10 bg-muted animate-pulse rounded" /></TableCell></TableRow>
                                ))
                            ) : products.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                                        <Package className="h-8 w-8 mx-auto mb-2 opacity-20" />
                                        No products found.
                                    </TableCell>
                                </TableRow>
                            ) : products.map((product: any) => (
                                <TableRow key={product.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            {product.images?.[0] ? (
                                                <img src={product.images[0]} alt={product.name}
                                                    className="h-10 w-10 rounded object-cover shrink-0" />
                                            ) : (
                                                <div className="h-10 w-10 rounded bg-muted flex items-center justify-center shrink-0">
                                                    <Package size={16} className="text-muted-foreground" />
                                                </div>
                                            )}
                                            <div>
                                                <p className="font-medium text-sm">{product.name}</p>
                                                <p className="text-xs text-muted-foreground">{product.slug}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">{product.category?.name || "—"}</TableCell>
                                    <TableCell className="font-semibold text-sm">₦{Number(product.price).toLocaleString()}</TableCell>
                                    <TableCell>
                                        <span className={product.stock_quantity < 10 ? "text-red-500 font-semibold" : "text-sm"}>
                                            {product.stock_quantity}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={
                                            product.status === "active"
                                                ? "text-emerald-500 border-emerald-500/20 bg-emerald-500/10"
                                                : "text-amber-500 border-amber-500/20 bg-amber-500/10"
                                        }>
                                            {product.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon"><MoreHorizontal size={16} /></Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem onClick={() => openEdit(product)}>
                                                    <Pencil className="mr-2 h-4 w-4" /> Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(product)}>
                                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                {pagination && (
                    <DataTablePagination
                        total={pagination.total}
                        from={pagination.from}
                        to={pagination.to}
                        currentPage={pagination.current_page}
                        lastPage={pagination.last_page}
                        perPage={perPage}
                        onPageChange={setPage}
                        onPerPageChange={v => { setPerPage(v); setPage(1); }}
                    />
                )}
            </div>

            {/* Create / Edit Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[560px]">
                    <DialogHeader>
                        <DialogTitle>{editing ? "Edit Product" : "Add Product"}</DialogTitle>
                        <DialogDescription>
                            {editing ? "Update the product details below." : "Fill in the details to add a new product."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right text-xs">Category</Label>
                            <div className="col-span-3">
                                <Select value={form.category_id} onValueChange={v => setField("category_id", v)}>
                                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                                    <SelectContent>
                                        {categories.map((c: any) => (
                                            <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right text-xs">Name</Label>
                            <Input className="col-span-3" value={form.name} onChange={e => setField("name", e.target.value)} />
                        </div>
                        <div className="grid grid-cols-4 items-start gap-4">
                            <Label className="text-right text-xs pt-2">Description</Label>
                            <Textarea className="col-span-3" rows={3} value={form.description} onChange={e => setField("description", e.target.value)} />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right text-xs">Price (₦)</Label>
                            <Input className="col-span-3" type="number" value={form.price} onChange={e => setField("price", e.target.value)} />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right text-xs">Stock</Label>
                            <Input className="col-span-3" type="number" value={form.stock_quantity} onChange={e => setField("stock_quantity", e.target.value)} />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right text-xs">Status</Label>
                            <div className="col-span-3">
                                <Select value={form.status} onValueChange={v => setField("status", v)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="draft">Draft</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right text-xs">Image URL</Label>
                            <Input className="col-span-3" placeholder="https://..." value={form.images} onChange={e => setField("images", e.target.value)} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleSave} disabled={saving}>
                            {saving ? "Saving..." : editing ? "Save Changes" : "Create Product"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default AdminProducts;
