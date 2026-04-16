import { useState, useEffect, useCallback } from "react";
import { Package, RefreshCcw, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import axios from "axios";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const statusColor: Record<string, string> = {
    pending:    "text-amber-500 border-amber-500/20 bg-amber-500/10",
    processing: "text-blue-500 border-blue-500/20 bg-blue-500/10",
    shipped:    "text-purple-500 border-purple-500/20 bg-purple-500/10",
    delivered:  "text-emerald-500 border-emerald-500/20 bg-emerald-500/10",
    cancelled:  "text-red-500 border-red-500/20 bg-red-500/10",
};

const nextStatus: Record<string, string> = {
    pending:    "processing",
    processing: "shipped",
    shipped:    "delivered",
};

const actionLabel: Record<string, string> = {
    pending:    "Mark Processing",
    processing: "Mark Shipped",
    shipped:    "Mark Delivered",
};

const StaffOrderQueue = () => {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading]   = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [updating, setUpdating] = useState<number | null>(null);

    const [statusFilter, setStatusFilter] = useState("pending");

    const fetchOrders = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        try {
            const params: any = { per_page: 50 };
            // Staff can see pending + processing orders
            if (statusFilter !== "all") params.status = statusFilter;
            const res = await axios.get("/ecommerce/admin/orders", { params });
            setOrders(res.data.data || []);
            if (isRefresh) toast.success("Queue refreshed");
        } catch { toast.error("Failed to load orders"); }
        finally { setLoading(false); setRefreshing(false); }
    }, [statusFilter]);

    useEffect(() => { fetchOrders(); }, [fetchOrders]);

    const advance = async (order: any) => {
        const next = nextStatus[order.status];
        if (!next) return;
        setUpdating(order.id);
        try {
            await axios.patch(`/ecommerce/admin/orders/${order.id}/status`, { status: next });
            toast.success(`Order #${order.order_number} → ${next}`);
            fetchOrders();
        } catch { toast.error("Failed to update order"); }
        finally { setUpdating(null); }
    };

    const actionableOrders = orders.filter(o => ["pending","processing","shipped"].includes(o.status));
    const doneOrders       = orders.filter(o => o.status === "delivered");

    return (
        
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold font-heading">Order Queue</h1>
                        <p className="text-muted-foreground">Process and fulfil customer orders</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-[160px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="processing">Processing</SelectItem>
                                <SelectItem value="shipped">Shipped</SelectItem>
                                <SelectItem value="all">All</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button variant="outline" size="icon" onClick={() => fetchOrders(true)} disabled={refreshing}>
                            <RefreshCcw className={cn("h-4 w-4", refreshing && "animate-spin")} />
                        </Button>
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-4">
                        {[1,2,3].map(i => <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />)}
                    </div>
                ) : actionableOrders.length === 0 ? (
                    <div className="text-center py-20 border-2 border-dashed rounded-xl bg-muted/20">
                        <Package className="h-12 w-12 mx-auto mb-3 text-muted-foreground/20" />
                        <p className="font-semibold text-lg">Queue Empty</p>
                        <p className="text-sm text-muted-foreground">No orders require action right now.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {actionableOrders.map((order: any) => (
                            <Card key={order.id} className={cn(
                                "group transition-all border-l-4",
                                order.status === "pending"    ? "border-l-amber-500" :
                                order.status === "processing" ? "border-l-blue-500"  :
                                                                "border-l-purple-500"
                            )}>
                                <CardContent className="p-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className={cn("p-2.5 rounded-xl shrink-0",
                                                order.status === "pending"    ? "bg-amber-500/10 text-amber-600" :
                                                order.status === "processing" ? "bg-blue-500/10 text-blue-600"  :
                                                                                "bg-purple-500/10 text-purple-600"
                                            )}>
                                                <Package className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h3 className="font-bold text-base">#{order.order_number}</h3>
                                                    <Badge variant="outline" className={cn("text-[10px] font-bold uppercase", statusColor[order.status])}>
                                                        {order.status}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-muted-foreground mt-0.5">
                                                    {order.user?.name} &middot; {order.items?.length || 0} items &middot; ₦{parseFloat(order.total_amount).toLocaleString()}
                                                </p>
                                                <p className="text-xs text-muted-foreground mt-0.5">
                                                    Placed: {new Date(order.created_at).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>

                                        {nextStatus[order.status] && (
                                            <Button
                                                size="sm"
                                                className="gap-2 shrink-0"
                                                disabled={updating === order.id}
                                                onClick={() => advance(order)}
                                            >
                                                {updating === order.id ? "Updating..." : actionLabel[order.status]}
                                                <ChevronRight size={14} />
                                            </Button>
                                        )}
                                    </div>

                                    {/* Order Items Preview */}
                                    {order.items && order.items.length > 0 && (
                                        <div className="mt-4 flex flex-wrap gap-2">
                                            {order.items.slice(0, 4).map((item: any) => (
                                                <div key={item.id} className="flex items-center gap-2 bg-muted/50 rounded-lg px-2.5 py-1.5 text-xs">
                                                    <span className="font-medium">{item.product?.name}</span>
                                                    <span className="text-muted-foreground">× {item.quantity}</span>
                                                </div>
                                            ))}
                                            {order.items.length > 4 && (
                                                <span className="text-xs text-muted-foreground self-center">+{order.items.length - 4} more</span>
                                            )}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Completed orders reference */}
                {doneOrders.length > 0 && (
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                            Recently Completed ({doneOrders.length})
                        </p>
                        <div className="space-y-2">
                            {doneOrders.slice(0, 3).map((order: any) => (
                                <div key={order.id} className="flex items-center justify-between px-4 py-3 bg-card/50 rounded-lg border opacity-60">
                                    <span className="font-mono text-sm font-medium">#{order.order_number}</span>
                                    <Badge variant="outline" className="text-[10px] font-bold uppercase text-emerald-500 border-emerald-500/20 bg-emerald-500/10">
                                        Delivered
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        
    );
};

export default StaffOrderQueue;
