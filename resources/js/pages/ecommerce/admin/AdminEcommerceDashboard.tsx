import { useState, useEffect } from "react";
import axios from "axios";

import { Card, CardContent } from "@/components/ui/card";
import {
    DollarSign, ShoppingBag, Clock, Package,
    TrendingUp, Activity, CheckCircle2, ChevronRight
} from "lucide-react";
import {
    Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

const iconMap: Record<string, React.ElementType> = {
    DollarSign, ShoppingBag, Clock, Package, TrendingUp,
};

const iconColorMap: Record<string, string> = {
    DollarSign: "bg-emerald-100 text-emerald-600",
    ShoppingBag: "bg-blue-100 text-blue-600",
    Clock:       "bg-amber-100 text-amber-600",
    Package:     "bg-purple-100 text-purple-600",
    TrendingUp:  "bg-primary/10 text-primary",
};

const statusColors: Record<string, string> = {
    pending:    "bg-amber-50 text-amber-600 border-amber-200",
    processing: "bg-blue-50 text-blue-600 border-blue-200",
    shipped:    "bg-purple-50 text-purple-600 border-purple-200",
    delivered:  "bg-emerald-50 text-emerald-600 border-emerald-200",
    cancelled:  "bg-red-50 text-red-600 border-red-200",
};

const AdminEcommerceDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        axios.get("/ecommerce/admin/stats")
            .then(r => setData(r.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            
                <div className="p-6 space-y-4">
                    <div className="h-10 w-64 bg-muted animate-pulse rounded" />
                    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                        {[1, 2, 3, 4].map(i => <Card key={i} className="h-32 bg-muted animate-pulse" />)}
                    </div>
                    <Card className="h-[400px] bg-muted animate-pulse" />
                </div>
            
        );
    }

    if (!data) return null;

    return (
        
            <div className="p-4 md:p-8 space-y-8 bg-background/50">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Ecommerce Intelligence</h1>
                        <p className="text-muted-foreground">Real-time marketplace metrics and order oversight.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button asChild size="sm">
                            <Link to="/dashboard/admin/ecommerce/orders">Manage Orders</Link>
                        </Button>
                    </div>
                </div>

                {/* KPI Grid */}
                <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                    {data.kpis?.map((kpi: any, i: number) => {
                        const Icon = iconMap[kpi.icon] || Package;
                        const colorClass = iconColorMap[kpi.icon] || "bg-primary/10 text-primary";
                        return (
                            <Card key={i} className="hover:shadow-md transition-shadow border-none shadow-sm bg-card/50">
                                <CardContent className="p-6 flex flex-col gap-4">
                                    <div className={cn("p-2.5 rounded-full w-fit", colorClass)}>
                                        <Icon className="h-4 w-4" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium text-muted-foreground truncate">{kpi.label}</p>
                                        <div className="text-2xl font-bold">
                                            {kpi.icon === "DollarSign"
                                                ? `₦${Number(kpi.value).toLocaleString()}`
                                                : kpi.value.toLocaleString()}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Pending Orders Work Station */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-1 bg-primary rounded-full" />
                        <h2 className="text-xl font-bold tracking-tight">Pending Orders</h2>
                        <Badge variant="outline" className="ml-2 bg-primary/5 text-primary border-primary/20">
                            {data.recent_orders?.filter((o: any) => ["pending","processing"].includes(o.status)).length || 0} Need Action
                        </Badge>
                    </div>

                    {!data.recent_orders?.some((o: any) => ["pending","processing"].includes(o.status)) ? (
                        <Card className="border-dashed bg-muted/20">
                            <CardContent className="p-8 text-center flex flex-col items-center gap-3">
                                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                                <div>
                                    <p className="font-semibold text-lg">All Clear!</p>
                                    <p className="text-sm text-muted-foreground">No orders pending action.</p>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-3">
                            {data.recent_orders
                                ?.filter((o: any) => ["pending","processing"].includes(o.status))
                                .map((order: any) => (
                                    <Card key={order.id} className="group relative overflow-hidden transition-all hover:shadow-lg border-l-4 border-l-amber-500">
                                        <CardContent className="p-3">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 rounded-lg bg-amber-100 text-amber-600 shrink-0">
                                                        <Package className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-sm">Order #{order.order_number}</h3>
                                                        <p className="text-xs text-muted-foreground">{order.user?.name} &middot; ₦{parseFloat(order.total_amount).toLocaleString()}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <Badge variant="outline" className={cn("text-[10px] uppercase font-bold", statusColors[order.status])}>
                                                        {order.status}
                                                    </Badge>
                                                    <Button
                                                        variant="ghost" size="sm"
                                                        className="h-7 text-xs gap-1 hover:bg-primary hover:text-white px-2"
                                                        asChild
                                                    >
                                                        <Link to="/dashboard/admin/ecommerce/orders">
                                                            Fulfil <ChevronRight className="h-3 w-3" />
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                        </div>
                    )}
                </div>

                {/* Charts */}
                <Accordion type="multiple" defaultValue={["sales", "top-products"]} className="space-y-4">

                    {/* Sales Trend */}
                    {data.sales_trend && data.sales_trend.length > 0 && (
                        <AccordionItem value="sales" className="border border-border shadow-none bg-card/40 backdrop-blur-xl rounded-xl overflow-hidden px-6">
                            <AccordionTrigger className="hover:no-underline py-6">
                                <div className="flex flex-col items-start text-left">
                                    <div className="flex items-center gap-2 font-semibold text-lg">
                                        <TrendingUp className="h-5 w-5 text-primary" /> Sales Velocity
                                    </div>
                                    <span className="text-sm text-muted-foreground font-normal">Revenue over the last 7 days</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="h-[250px] w-full mt-4 pb-6">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data.sales_trend} margin={{ left: 20, right: 40 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted)/0.5)" />
                                            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                                            <YAxis hide />
                                            <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", borderRadius: "12px", borderColor: "hsl(var(--border))" }} />
                                            <Legend verticalAlign="top" height={36} />
                                            <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={24} name="Revenue (₦)" />
                                            <Bar dataKey="orders"  fill="#10b981"                radius={[4, 4, 0, 0]} barSize={24} name="Orders" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    )}

                    {/* Orders by Status */}
                    {data.orders_by_status && data.orders_by_status.length > 0 && (
                        <AccordionItem value="status" className="border border-border shadow-none bg-card/40 backdrop-blur-xl rounded-xl overflow-hidden px-6">
                            <AccordionTrigger className="hover:no-underline py-6">
                                <div className="flex flex-col items-start text-left">
                                    <div className="flex items-center gap-2 font-semibold text-lg">
                                        <Activity className="h-5 w-5 text-primary" /> Order Pipeline
                                    </div>
                                    <span className="text-sm text-muted-foreground font-normal">Order distribution across fulfilment stages</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="h-[200px] py-6">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data.orders_by_status} layout="vertical" margin={{ left: 20, right: 60 }}>
                                            <XAxis type="number" hide />
                                            <YAxis dataKey="status" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: "hsl(var(--muted-foreground))" }} width={90} />
                                            <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", borderRadius: "12px", border: "1px solid hsl(var(--border))" }} />
                                            <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} barSize={28}
                                                label={{ position: "right", fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    )}

                    {/* Top Products */}
                    {data.top_products && data.top_products.length > 0 && (
                        <AccordionItem value="top-products" className="border border-border shadow-none bg-card/40 backdrop-blur-xl rounded-xl overflow-hidden px-6">
                            <AccordionTrigger className="hover:no-underline py-6">
                                <div className="flex flex-col items-start text-left">
                                    <div className="flex items-center gap-2 font-semibold text-lg">
                                        <Package className="h-5 w-5 text-primary" /> Top Products
                                    </div>
                                    <span className="text-sm text-muted-foreground font-normal">Best-selling products by units sold</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="divide-y divide-border pb-6">
                                    {data.top_products.map((p: any, i: number) => (
                                        <div key={p.id} className="flex items-center gap-4 py-3">
                                            <span className="text-2xl font-black text-muted-foreground/20 w-6 shrink-0">{i + 1}</span>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-sm truncate">{p.name}</p>
                                                <p className="text-xs text-muted-foreground">{p.total_sold} units sold</p>
                                            </div>
                                            <p className="font-bold text-sm text-primary shrink-0">₦{Number(p.total_revenue).toLocaleString()}</p>
                                        </div>
                                    ))}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    )}
                </Accordion>
            </div>
        
    );
};

export default AdminEcommerceDashboard;
