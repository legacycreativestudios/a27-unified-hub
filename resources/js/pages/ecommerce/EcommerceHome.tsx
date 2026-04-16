import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
    ShoppingBag, Package, Clock, ChevronRight,
    ArrowRight, RefreshCcw, TrendingUp, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import axios from "axios";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { toast } from "sonner";

const statusColor: Record<string, string> = {
    pending:    "text-amber-500 border-amber-500/20 bg-amber-500/10",
    processing: "text-blue-500 border-blue-500/20 bg-blue-500/10",
    shipped:    "text-purple-500 border-purple-500/20 bg-purple-500/10",
    delivered:  "text-emerald-500 border-emerald-500/20 bg-emerald-500/10",
    cancelled:  "text-red-500 border-red-500/20 bg-red-500/10",
};

const EcommerceHome = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        try {
            const res = await axios.get("/ecommerce/orders");
            setOrders(res.data.data || res.data || []);
            if (isRefresh) toast.success("Orders refreshed");
        } catch {
            toast.error("Failed to load orders");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const totalOrders   = orders.length;
    const pendingOrders = orders.filter(o => ["pending", "processing"].includes(o.status)).length;
    const totalSpent    = orders
        .filter(o => o.payment_status === "paid")
        .reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);

    const kpis = [
        { label: "Total Orders",    value: totalOrders,   icon: ShoppingBag, bg: "bg-blue-500/10",    iconColor: "text-blue-500",    link: "/dashboard/ecommerce/orders" },
        { label: "Pending Delivery",value: pendingOrders, icon: Clock,       bg: "bg-amber-500/10",   iconColor: "text-amber-500",   link: "/dashboard/ecommerce/orders?status=processing" },
        { label: "Total Spent (₦)", value: `₦${totalSpent.toLocaleString()}`, icon: TrendingUp, bg: "bg-emerald-500/10", iconColor: "text-emerald-500", link: "/dashboard/ecommerce/orders" },
    ];

    if (loading) {
        return (
            
                <div className="flex flex-col items-center justify-center h-[80vh] gap-4">
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}>
                        <ShoppingBag className="h-12 w-12 text-primary/40" />
                    </motion.div>
                    <p className="text-sm text-muted-foreground animate-pulse font-medium">Loading your shop dashboard...</p>
                </div>
            
        );
    }

    return (
        <div className="p-6 lg:p-10 space-y-12 max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Shop Dashboard</h1>
                        <p className="text-muted-foreground mt-1">
                            Welcome back, {user?.name}. Track your orders and explore new products.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="icon" onClick={() => fetchData(true)} disabled={refreshing}>
                            <RefreshCcw className={cn("h-4 w-4", refreshing && "animate-spin")} />
                        </Button>
                        <Button asChild>
                            <Link to="/services/ecommerce">
                                <ShoppingBag className="mr-2 h-4 w-4" /> Browse Marketplace
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* KPIs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {kpis.map((kpi, i) => (
                        <Card key={i} className="hover:shadow-md transition-shadow border-none shadow-sm bg-card/50">
                            <Link to={kpi.link}>
                                <CardContent className="p-6 flex flex-col gap-4">
                                    <div className={cn("p-2.5 rounded-full w-fit", kpi.bg)}>
                                        <kpi.icon className={cn("h-4 w-4", kpi.iconColor)} />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium text-muted-foreground">{kpi.label}</p>
                                        <div className="text-2xl font-bold">{kpi.value}</div>
                                    </div>
                                </CardContent>
                            </Link>
                        </Card>
                    ))}
                </div>

                <div className="grid gap-10 lg:grid-cols-12">

                    {/* Recent Orders */}
                    <div className="lg:col-span-8 space-y-6">
                        <div className="flex items-center justify-between border-b pb-2">
                            <h2 className="text-xl font-bold">Recent Orders</h2>
                            <Button variant="link" asChild className="p-0 h-auto">
                                <Link to="/dashboard/ecommerce/orders">View All <ChevronRight className="h-4 w-4 ml-1" /></Link>
                            </Button>
                        </div>

                        {orders.length === 0 ? (
                            <Card className="border-dashed border-2 bg-card/20 p-12 flex flex-col items-center justify-center text-center gap-4">
                                <Package className="h-12 w-12 text-muted-foreground/20" />
                                <p className="text-muted-foreground font-medium">No orders yet. Start shopping!</p>
                                <Button asChild><Link to="/services/ecommerce">Browse Products</Link></Button>
                            </Card>
                        ) : (
                            <div className="bg-card border rounded-lg overflow-hidden shadow-sm divide-y divide-border">
                                {orders.slice(0, 5).map((order) => (
                                    <Link
                                        key={order.id}
                                        to={`/dashboard/ecommerce/orders`}
                                        className="group flex items-center gap-4 p-4 hover:bg-muted/50 transition-all"
                                    >
                                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                            <Package size={18} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-center gap-2">
                                                <h4 className="font-medium text-sm truncate">Order #{order.order_number}</h4>
                                                <span className="text-xs text-muted-foreground whitespace-nowrap">
                                                    {new Date(order.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-3 mt-1">
                                                <Badge variant="outline" className={cn("text-[10px] font-bold uppercase", statusColor[order.status])}>
                                                    {order.status}
                                                </Badge>
                                                <span className="text-sm font-semibold text-primary">
                                                    ₦{parseFloat(order.total_amount).toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Quick Actions Sidebar */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="border-b pb-2">
                            <h2 className="text-xl font-bold">Quick Actions</h2>
                        </div>

                        <div className="grid gap-4">
                            <Link to="/services/ecommerce" className="group">
                                <Card className="border-none bg-blue-500/10 hover:bg-blue-500/20 transition-all duration-300 shadow-xl p-6 flex flex-col gap-4 relative overflow-hidden">
                                    <div className="absolute -bottom-6 -right-6 h-24 w-24 bg-blue-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform" />
                                    <div className="flex items-center justify-between relative z-10">
                                        <ShoppingBag className="h-6 w-6 text-blue-500" />
                                        <ArrowRight className="h-4 w-4 text-blue-500 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                    <div className="relative z-10">
                                        <p className="font-black text-sm uppercase tracking-wider">Marketplace</p>
                                        <p className="text-xs text-muted-foreground font-medium">Browse our full product catalogue.</p>
                                    </div>
                                </Card>
                            </Link>

                            <Link to="/dashboard/ecommerce/orders" className="group">
                                <Card className="border-none bg-emerald-500/10 hover:bg-emerald-500/20 transition-all duration-300 shadow-xl p-6 flex flex-col gap-4 relative overflow-hidden">
                                    <div className="absolute -bottom-6 -right-6 h-24 w-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform" />
                                    <div className="flex items-center justify-between relative z-10">
                                        <Package className="h-6 w-6 text-emerald-500" />
                                        <ArrowRight className="h-4 w-4 text-emerald-500 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                    <div className="relative z-10">
                                        <p className="font-black text-sm uppercase tracking-wider">My Orders</p>
                                        <p className="text-xs text-muted-foreground font-medium">Track and manage all your purchases.</p>
                                    </div>
                                </Card>
                            </Link>

                            <Card className="border-none bg-card/60 shadow-xl p-6 flex items-center justify-between relative overflow-hidden">
                                <div className="space-y-1">
                                    <p className="text-xs font-black text-primary uppercase tracking-widest">Premium</p>
                                    <p className="font-bold">A27 Quality Guarantee</p>
                                    <p className="text-xs text-muted-foreground italic">Every product is vetted for quality.</p>
                                </div>
                                <Star className="h-8 w-8 text-primary/20" />
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        
    );
};

export default EcommerceHome;
