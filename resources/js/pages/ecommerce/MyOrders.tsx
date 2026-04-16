import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Package, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
    Collapsible, CollapsibleContent, CollapsibleTrigger,
} from "@/components/ui/collapsible";
import axios from "axios";

import DataTablePagination from "@/components/dashboard/DataTablePagination";
import { cn } from "@/lib/utils";

const statusColor: Record<string, string> = {
    pending:    "text-amber-500 border-amber-500/20 bg-amber-500/10",
    processing: "text-blue-500 border-blue-500/20 bg-blue-500/10",
    shipped:    "text-purple-500 border-purple-500/20 bg-purple-500/10",
    delivered:  "text-emerald-500 border-emerald-500/20 bg-emerald-500/10",
    cancelled:  "text-red-500 border-red-500/20 bg-red-500/10",
};

const MyOrders = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [orders, setOrders] = useState<any[]>([]);
    const [pagination, setPagination] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [filtersOpen, setFiltersOpen] = useState(false);

    const [search, setSearch]   = useState(searchParams.get("search") || "");
    const [status, setStatus]   = useState(searchParams.get("status") || "");
    const [page, setPage]       = useState(parseInt(searchParams.get("page") || "1"));
    const [perPage, setPerPage] = useState(20);

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = { page, per_page: perPage };
            if (search) params.search = search;
            if (status) params.status = status;
            const res = await axios.get("/ecommerce/orders", { params });
            const data = res.data;
            setOrders(data.data || []);
            setPagination(data);

            const url: any = {};
            if (page > 1) url.page = String(page);
            if (search) url.search = search;
            if (status) url.status = status;
            setSearchParams(url, { replace: true });
        } catch {
            // silently fail
        } finally {
            setLoading(false);
        }
    }, [page, perPage, search, status, setSearchParams]);

    useEffect(() => {
        const t = setTimeout(fetchOrders, 300);
        return () => clearTimeout(t);
    }, [fetchOrders]);

    return (
        
            <div className="max-w-5xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold font-heading">My Orders</h1>
                        <p className="text-muted-foreground">Track and manage all your purchases</p>
                    </div>
                </div>

                {/* Filters */}
                <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen} className="bg-card p-4 rounded-lg border space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by order number..."
                                className="pl-8"
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            />
                        </div>
                        <CollapsibleTrigger asChild>
                            <Button variant="outline" className="gap-2">
                                <Filter size={16} /> Filters
                            </Button>
                        </CollapsibleTrigger>
                    </div>
                    <CollapsibleContent>
                        <div className="pt-2">
                            <Select value={status || "all"} onValueChange={(v) => { setStatus(v === "all" ? "" : v); setPage(1); }}>
                                <SelectTrigger className="w-[200px]">
                                    <SelectValue placeholder="All Statuses" />
                                </SelectTrigger>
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
                    </CollapsibleContent>
                </Collapsible>

                {/* Orders List */}
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                    {loading ? (
                        <div className="space-y-1 p-4">
                            {[1, 2, 3].map(i => <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />)}
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="py-16 text-center space-y-3">
                            <Package className="h-12 w-12 text-muted-foreground/20 mx-auto" />
                            <p className="text-muted-foreground font-medium">No orders found.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-border">
                            {orders.map((order) => (
                                <div key={order.id} className="p-4 md:p-6 hover:bg-muted/30 transition-colors">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-3 flex-wrap">
                                                <p className="font-bold text-base">Order #{order.order_number}</p>
                                                <Badge variant="outline" className={cn("text-[10px] font-bold uppercase", statusColor[order.status])}>
                                                    {order.status}
                                                </Badge>
                                                {order.payment_status === "paid" && (
                                                    <Badge variant="outline" className="text-[10px] font-bold uppercase text-emerald-500 border-emerald-500/20 bg-emerald-500/10">
                                                        Paid
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {order.items?.length || 0} item{(order.items?.length !== 1) ? "s" : ""} &middot; Placed {new Date(order.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-black text-primary">₦{parseFloat(order.total_amount).toLocaleString()}</p>
                                        </div>
                                    </div>

                                    {order.items && order.items.length > 0 && (
                                        <div className="mt-4 flex gap-3 flex-wrap">
                                            {order.items.slice(0, 3).map((item: any) => (
                                                <div key={item.id} className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
                                                    {item.product?.images?.[0] && (
                                                        <img
                                                            src={item.product.images[0]}
                                                            alt={item.product?.name}
                                                            className="h-8 w-8 rounded object-cover"
                                                        />
                                                    )}
                                                    <div>
                                                        <p className="text-xs font-medium line-clamp-1">{item.product?.name}</p>
                                                        <p className="text-[10px] text-muted-foreground">Qty: {item.quantity}</p>
                                                    </div>
                                                </div>
                                            ))}
                                            {order.items.length > 3 && (
                                                <div className="flex items-center justify-center bg-muted/50 rounded-lg px-3 py-2 text-xs text-muted-foreground font-medium">
                                                    +{order.items.length - 3} more
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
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
                        onPerPageChange={(v) => { setPerPage(v); setPage(1); }}
                    />
                )}
            </div>
        
    );
};

export default MyOrders;
