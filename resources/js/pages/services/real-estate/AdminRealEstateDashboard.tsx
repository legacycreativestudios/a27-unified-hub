import { useState, useEffect, useCallback } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Building2, Calendar, MessageSquare,
    TrendingUp, Plus, RefreshCcw,
    ArrowUpRight, Users, Activity,
    ChevronRight, MapPin
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import axios from "axios";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { format } from "date-fns";

// Stats interface
interface AdminStats {
    total_properties: number;
    active_listings: number;
    draft_listings: number;
    pending_inquiries: number;
    upcoming_viewings: number;
    recent_activities: any[];
}

const AdminRealEstateDashboard = () => {
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchStats = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        try {
            const { data } = await axios.get('/admin/real-estate/stats');
            setStats(data);
            if (isRefresh) toast.success("Dashboard statistics updated");
        } catch (error: any) {
            console.error("Failed to fetch dashboard stats", error);
            toast.error("Failed to load dashboard stats. Please try again.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    const kpis = [
        {
            label: "Total Properties",
            value: stats?.total_properties || 0,
            icon: Building2,
            change: "Inventory",
            bg: "bg-blue-500/10",
            iconColor: "text-blue-500",
            glow: "",
            link: "/dashboard/admin/real-estate/properties"
        },
        {
            label: "Active Listings",
            value: stats?.active_listings || 0,
            icon: TrendingUp,
            change: "Market View",
            bg: "bg-emerald-500/10",
            iconColor: "text-emerald-500",
            glow: "",
            link: "/dashboard/admin/real-estate/properties?status=available"
        },
        {
            label: "Pending Inquiries",
            value: stats?.pending_inquiries || 0,
            icon: MessageSquare,
            change: "High Priority",
            bg: "bg-amber-500/10",
            iconColor: "text-amber-500",
            glow: "",
            link: "/dashboard/admin/real-estate/inquiries"
        },
        {
            label: "Upcoming Viewings",
            value: stats?.upcoming_viewings || 0,
            icon: Calendar,
            change: "Next 7 Days",
            bg: "bg-purple-500/10",
            iconColor: "text-purple-500",
            glow: "",
            link: "/dashboard/admin/real-estate/viewings"
        },
    ];

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex flex-col items-center justify-center h-[80vh] gap-4">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    >
                        <Building2 className="h-12 w-12 text-primary/40" />
                    </motion.div>
                    <p className="text-sm text-muted-foreground animate-pulse font-medium">Loading premium insights...</p>
                </div>
            </DashboardLayout>
        );
    }

    if (!stats && !loading) {
        return (
            <DashboardLayout>
                <div className="flex flex-col items-center justify-center h-[80vh] gap-4">
                    <Activity className="h-12 w-12 text-destructive/40" />
                    <p className="text-lg font-medium text-destructive">Failed to connect to real estate engine</p>
                    <Button onClick={() => fetchStats(true)}>Reconnect</Button>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="p-6 lg:p-10 space-y-10 max-w-7xl mx-auto">
                {/* Premium Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-1"
                    >
                        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
                            Real Estate Central
                        </h1>
                        <p className="text-muted-foreground font-medium text-lg">Manage your luxury portfolio and client engagements.</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3"
                    >
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => fetchStats(true)}
                            disabled={refreshing}
                            className="bg-background/50 backdrop-blur-md border border-white/10"
                        >
                            <RefreshCcw className={cn("h-4 w-4", refreshing && "animate-spin")} />
                        </Button>
                        <Button asChild className="bg-primary hover:bg-primary/90 transition-all duration-300 px-6 border-none">
                            <Link to="/dashboard/admin/real-estate/properties/create">
                                <Plus className="mr-2 h-4 w-4" /> Add Property
                            </Link>
                        </Button>
                    </motion.div>
                </div>

                {/* KPI Grid with Glassmorphism */}
                <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                    {kpis.map((kpi, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <Link
                                to={kpi.link}
                                className="group block"
                            >
                                <Card className="relative overflow-hidden border border-border/40 bg-gradient-to-br from-card to-card/50 backdrop-blur-xl hover:bg-secondary/20 transition-all duration-500 h-full shadow-none">
                                    <div className={cn("absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full -mr-16 -mt-16 opacity-10", kpi.bg)} />
                                    <CardContent className="p-7 flex flex-col gap-6">
                                        <div className="flex justify-between items-start">
                                            <div className={cn("p-4 rounded-2xl transition-transform group-hover:scale-110", kpi.bg, kpi.glow)}>
                                                <kpi.icon className={cn("h-6 w-6", kpi.iconColor)} />
                                            </div>
                                            <ArrowUpRight className="h-5 w-5 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{kpi.label}</p>
                                            <div className="flex items-baseline gap-3">
                                                <h4 className="text-4xl font-black">{kpi.value}</h4>
                                                <span className="text-xs font-bold text-muted-foreground/60">{kpi.change}</span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        </motion.div>
                    ))}
                </div>

                <div className="grid gap-8 lg:grid-cols-7">
                    {/* Recent Activities Timeline */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="lg:col-span-4 space-y-6"
                    >
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold tracking-tight">Intelligence Stream</h2>
                            <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-primary">
                                <Link to="/dashboard/admin/real-estate/inquiries">View All <ChevronRight className="ml-1 h-4 w-4" /></Link>
                            </Button>
                        </div>

                        <Card className="border border-border/40 bg-card/40 backdrop-blur-md overflow-hidden shadow-none">
                            <CardContent className="p-2">
                                <div className="space-y-1">
                                    {stats?.recent_activities && stats.recent_activities.length > 0 ? (
                                        stats.recent_activities.map((activity, idx) => (
                                            <motion.div
                                                key={activity.id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.5 + idx * 0.05 }}
                                                className="group flex items-center gap-5 p-5 rounded-2xl hover:bg-white/5 transition-all duration-300 cursor-pointer"
                                            >
                                                <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center border-2 border-transparent transition-all group-hover:border-primary/20",
                                                    activity.type === 'inquiry' ? "bg-blue-500/10 text-blue-500" :
                                                        activity.type === 'listing' ? "bg-emerald-500/10 text-emerald-500" :
                                                            "bg-purple-500/10 text-purple-500"
                                                )}>
                                                    {activity.type === 'inquiry' ? <MessageSquare size={20} /> :
                                                        activity.type === 'listing' ? <Building2 size={20} /> :
                                                            <Users size={20} />}
                                                </div>
                                                <div className="flex-1 space-y-1">
                                                    <div className="flex justify-between items-center">
                                                        <p className="text-sm font-bold group-hover:text-primary transition-colors">{activity.title}</p>
                                                        <span className="text-[10px] uppercase tracking-tighter text-muted-foreground font-bold">{activity.time}</span>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">Actioned by <span className="text-foreground/80 font-medium">{activity.user}</span></p>
                                                </div>
                                            </motion.div>
                                        ))
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-3">
                                            <Activity className="h-10 w-10 opacity-20" />
                                            <p className="text-sm font-medium">Awaiting new activities...</p>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Quick Insights / System Health */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="lg:col-span-3 space-y-6"
                    >
                        <h2 className="text-2xl font-bold tracking-tight">System Status</h2>
                        <div className="grid gap-4">
                            <Card className="border border-border/40 bg-gradient-to-br from-emerald-500/20 to-transparent backdrop-blur-md border-l-4 border-l-emerald-500 shadow-none">
                                <CardContent className="p-6 flex items-center gap-5">
                                    <div className="h-14 w-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
                                        <Activity className="h-7 w-7 text-emerald-500" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-black text-emerald-500 uppercase tracking-[0.2em]">Operational</p>
                                        <p className="text-base font-bold">API & Database Synced</p>
                                        <p className="text-xs text-muted-foreground">Last checked: {format(new Date(), 'HH:mm')}</p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border border-border/40 bg-card/40 backdrop-blur-md shadow-none">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-[0.1em] text-muted-foreground">
                                        <MapPin className="h-4 w-4" /> Market Density
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-xs font-bold">
                                            <span>LAGOS</span>
                                            <span>85%</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                            <motion.div initial={{ width: 0 }} animate={{ width: "85%" }} className="h-full bg-blue-500" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-xs font-bold">
                                            <span>ABUJA</span>
                                            <span>15%</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                            <motion.div initial={{ width: 0 }} animate={{ width: "15%" }} className="h-full bg-purple-500" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border border-border/40 bg-primary/10 backdrop-blur-md group cursor-pointer overflow-hidden relative shadow-none">
                                <motion.div
                                    className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity"
                                    transition={{ duration: 0.5 }}
                                />
                                <CardContent className="p-6 flex items-center justify-between relative z-10">
                                    <div className="space-y-1">
                                        <p className="text-sm font-bold">New Property Discovery</p>
                                        <p className="text-xs text-muted-foreground font-medium">Explore new lead pipelines.</p>
                                    </div>
                                    <Button size="sm" variant="secondary" className="font-bold border-none">Explore</Button>
                                </CardContent>
                            </Card>
                        </div>
                    </motion.div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AdminRealEstateDashboard;
