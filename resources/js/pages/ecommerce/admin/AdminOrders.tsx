import { useState, useEffect, useCallback } from "react";
import { Package, Search, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
    Collapsible, CollapsibleContent, CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import DataTablePagination from "@/components/dashboard/DataTablePagination";
import axios from "axios";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Filter } from "lucide-react";

const statusColor: Record<string, string> = {
    pending:    "text-amber-500 border-amber-500/20 bg-amber-500/10",
    processing: "text-blue-500 border-blue-500/20 bg-blue-500/10",
    shipped:    "text-purple-500 border-purple-500/20 bg-purple-500/10",
    delivered:  "text-emerald-500 border-emerald-500/20 bg-emerald-500/10",
    cancelled:  "text-red-500 border-red-500/20 bg-red-500/10",
};

const paymentColor: Record<string, string> = {
    paid:    "text-emerald-500 border-emerald-500/20 bg-emerald-500/10",
    pending: "text-amber-500 border-amber-500/20 bg-amber-500/10",
    failed:  "text-red-500 border-red-500/20 bg-red-500/10",
};

const AdminOrders = () => {
    const [orders, setOrders]         = useState<any[]>([]);
    const [pagination, setPagination] = useState<any>(null);
    const [loading, setLoading]       = useState(true);
    const [filtersOpen, setFiltersOpen] = useState(false);

    const [search, setSearch]   = useState("");
    const [status, setStatus]   = useState("");
    const [payment, setPayment] = useState("");
    const [page, setPage]       = useState(1);
    const [perPage, setPerPage] = useState(20);

    // Status update dialog
    const [selected, setSelected]   = useState<any>(null);
    const [newStatus, setNewStatus] = useState("");
    const [newPayment, setNewPayment] = useState("");
    const [updating, setUpdating]   = useState(false);

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = { page, per_page: perPage };
            if (search)  params.search = search;
            if (status)  params.status = status;
            if (payment) params.payment_status = payment;
            const res = await axios.get("/ecommerce/admin/orders", { params });
            setOrders(res.data.data || []);
            setPagination(res.data);
        } catch { /* silent */ }
        finally { setLoading(false); }
    }, [page, perPage, search, status, payment]);

    useEffect(() => {
        const t = setTimeout(fetchOrders, 300);
        return () => clearTimeout(t);
    }, [fetchOrders]);

    const openUpdate = (order: any) => {
        setSelected(order);
        setNewStatus(order.status);
        setNewPayment(order.payment_status);
    };

    const handleUpdate = async () => {
        if (!selected) return;
        setUpdating(true);
        try {
            await axios.patch(`/ecommerce/admin/orders/${selected.id}/status`, {
                status:         newStatus,
                payment_status: newPayment,
            });
            toast.success("Order updated successfully");
            setSelected(null);
            fetchOrders();
        } catch { toast.error("Failed to update order"); }
        finally { setUpdating(false); }
    };

    return (
        <>
            <div className="max-w-7xl mx-auto space-y-8">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold font-heading">Order Management</h1>
                    <p className="text-muted-foreground">Fulfil and track all customer orders</p>
                </div>

                {/* Filters */}
                <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen} className="bg-card p-4 rounded-lg border space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by order number or customer..."
                                className="pl-8"
                                value={search}
                                onChange={e => { setSearch(e.target.value); setPage(1); }}
                            />
                        </div>
                        <CollapsibleTrigger asChild>
                            <Button variant="outline" className="gap-2"><Filter size={16} /> Filters</Button>
                        </CollapsibleTrigger>
                    </div>
                    <CollapsibleContent>
                        <div className="flex flex-wrap gap-4 pt-2">
                            <div className="space-y-1.5 min-w-[180px]">
                                <Label className="text-xs">Order Status</Label>
                                <Select value={status || "all"} onValueChange={v => { setStatus(v === "all" ? "" : v); setPage(1); }}>
                                    <SelectTrigger><SelectValue placeholder="All Statuses" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Statuses</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="processing">Processing</SelectItem>
                                        <SelectItem value="shipped">Shipped</SelectItem>
                                        <SelectItem value="delivered">Delivered</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5 min-w-[180px]">
                                <Label className="text-xs">Payment Status</Label>
                                <Select value={payment || "all"} onValueChange={v => { setPayment(v === "all" ? "" : v); setPage(1); }}>
                                    <SelectTrigger><SelectValue placeholder="All Payments" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All</SelectItem>
                                        <SelectItem value="paid">Paid</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="failed">Failed</SelectItem>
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
                                <TableHead>Order</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Items</TableHead>
                                <TableHead>Total</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Payment</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                [1, 2, 3].map(i => (
                                    <TableRow key={i}>
                                        <TableCell colSpan={8}>
                                            <div className="h-10 bg-muted animate-pulse rounded" />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : orders.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                                        <Package className="h-8 w-8 mx-auto mb-2 opacity-20" />
                                        No orders found.
                                    </TableCell>
                                </TableRow>
                            ) : orders.map((order: any) => (
                                <TableRow key={order.id} className="hover:bg-muted/30">
                                    <TableCell className="font-mono text-sm font-medium">#{order.order_number}</TableCell>
                                    <TableCell>
                                        <p className="font-medium text-sm">{order.user?.name}</p>
                                        <p className="text-xs text-muted-foreground">{order.user?.email}</p>
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">{order.items?.length || 0} items</TableCell>
                                    <TableCell className="font-semibold text-sm">₦{parseFloat(order.total_amount).toLocaleString()}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={cn("text-[10px] font-bold uppercase", statusColor[order.status])}>
                                            {order.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={cn("text-[10px] font-bold uppercase", paymentColor[order.payment_status])}>
                                            {order.payment_status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground text-sm whitespace-nowrap">
                                        {new Date(order.created_at).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button size="sm" variant="ghost" className="gap-1 text-xs" onClick={() => openUpdate(order)}>
                                            Update <ChevronRight size={12} />
                                        </Button>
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

            {/* Status Update Dialog */}
            <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>Update Order #{selected?.order_number}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-1.5">
                            <Label className="text-xs">Order Status</Label>
                            <Select value={newStatus} onValueChange={setNewStatus}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="processing">Processing</SelectItem>
                                    <SelectItem value="shipped">Shipped</SelectItem>
                                    <SelectItem value="delivered">Delivered</SelectItem>
                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs">Payment Status</Label>
                            <Select value={newPayment} onValueChange={setNewPayment}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="paid">Paid</SelectItem>
                                    <SelectItem value="failed">Failed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
                        <Button onClick={handleUpdate} disabled={updating}>
                            {updating ? "Saving..." : "Save Changes"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default AdminOrders;
