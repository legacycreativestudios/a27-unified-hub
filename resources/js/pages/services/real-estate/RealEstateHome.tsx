import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
    Calendar, Clock,
    FileText, ChevronRight, Search, Heart, Home,
    RefreshCcw, MapPin, ArrowRight,
    TrendingUp, MessageSquare, Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import axios from "axios";
import { format } from "date-fns";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const isValidDate = (date: any) => {
    return date && !isNaN(new Date(date).getTime());
};

const RealEstateHome = () => {
    const { user, isLoading: authLoading } = useAuth();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        try {
            const response = await axios.get('/dashboard/real-estate/stats');
            setStats(response.data);
            if (isRefresh) toast.success("Real estate dashboard updated");
        } catch (error) {
            console.error("Failed to load real estate dashboard data", error);
            toast.error("Failed to update dashboard. Please try again.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        if (authLoading) return;
        fetchData();
    }, [authLoading, fetchData]);

    if (authLoading || loading) {
        return (
            <DashboardLayout>
                <div className="flex flex-col items-center justify-center h-[80vh] gap-4">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    >
                        <Home className="h-12 w-12 text-primary/40" />
                    </motion.div>
                    <p className="text-sm text-muted-foreground animate-pulse font-medium">Preparing your real estate hub...</p>
                </div>
            </DashboardLayout>
        );
    }

    if (!stats && !loading) {
        return (
            <DashboardLayout>
                <div className="flex flex-col items-center justify-center h-[80vh] gap-4">
                    <Activity className="h-12 w-12 text-destructive/40" />
                    <p className="text-lg font-medium text-destructive">Failed to load dashboard data</p>
                    <Button onClick={() => fetchData(true)}>Retry Connection</Button>
                </div>
            </DashboardLayout>
        );
    }

    if (!stats) return null;

    const kpis = [
        {
            label: "Saved",
            value: stats.kpis?.saved_properties || 0,
            icon: Heart,
            bg: "bg-pink-500/10",
            iconColor: "text-pink-500",
            glow: "shadow-pink-500/20",
            link: "/dashboard/real-estate/saved"
        },
        {
            label: "Inquiries",
            value: stats.kpis?.active_inquiries || 0,
            icon: MessageSquare,
            bg: "bg-blue-500/10",
            iconColor: "text-blue-500",
            glow: "shadow-blue-500/20",
            link: "/dashboard/real-estate/inquiries"
        },
        {
            label: "Viewings",
            value: stats.upcoming_viewings?.length || 0,
            icon: Calendar,
            bg: "bg-purple-500/10",
            iconColor: "text-purple-500",
            glow: "shadow-purple-500/20",
            link: "/dashboard/real-estate/viewings"
        },
    ];

    return (
        <DashboardLayout>
            <div className="p-6 lg:p-10 space-y-12 max-w-7xl mx-auto">

                {/* Header matching Recruitment style */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Real Estate Dashboard</h1>
                        <p className="text-muted-foreground mt-1">
                            Welcome back, {user?.name}. Manage your property inquiries and saved listings.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => fetchData(true)}
                            disabled={refreshing}
                        >
                            <RefreshCcw className={cn("h-4 w-4", refreshing && "animate-spin")} />
                        </Button>
                        <Button asChild>
                            <Link to="/real-estate/properties">
                                <Search className="mr-2 h-4 w-4" /> Browse Properties
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* KPIs matching Recruitment style */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {kpis.map((kpi, i) => (
                        <Card key={i} className="hover:shadow-md transition-shadow border-none shadow-sm bg-card/50 h-full">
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

                {/* Content Sections */}
                <div className="grid gap-10 lg:grid-cols-12 flex-col-reverse lg:flex-row">

                    {/* Main Content: Recommendations & Activities */}
                    <div className="lg:col-span-8 space-y-12 order-2 lg:order-1">

                        {/* Recommendations */}
                        <section className="space-y-4">
                            <div className="flex items-center justify-between border-b pb-2">
                                <h2 className="text-xl font-bold">Recommended Properties</h2>
                                <Button variant="link" asChild className="p-0 h-auto">
                                    <Link to="/real-estate/properties">View All <ChevronRight className="h-4 w-4 ml-1" /></Link>
                                </Button>
                            </div>

                            {stats.recommended?.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {stats.recommended.slice(0, 4).map((property: any) => (
                                        <motion.div
                                            key={property.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.3 }} // Removed idx-based delay as idx is no longer passed
                                        >
                                            <Link to={`/real-estate/properties/${property.slug}`} className="group block h-full">
                                                <Card className="border-none bg-card/60 backdrop-blur-md shadow-xl overflow-hidden h-full group-hover:shadow-primary/10 transition-all duration-500">
                                                    <div className="aspect-video relative overflow-hidden">
                                                        {property.images?.[0] ? (
                                                            <img
                                                                src={`/storage/${property.images[0]}`}
                                                                alt={property.title}
                                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-muted">
                                                                <Home className="h-10 w-10 text-muted-foreground/30" />
                                                            </div>
                                                        )}
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                                                        <div className="absolute bottom-4 left-4 right-4">
                                                            <Badge className="bg-primary shadow-lg border-none mb-2">
                                                                {property.listing_type === 'sale' ? 'FOR SALE' : 'FOR RENT'}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                    <CardContent className="p-5 space-y-3">
                                                        <div className="flex justify-between items-start gap-2">
                                                            <h3 className="font-bold text-lg leading-tight line-clamp-1 group-hover:text-primary transition-colors">{property.title}</h3>
                                                            <p className="font-black text-xl text-primary shrink-0">
                                                                ₦{Number(property.price).toLocaleString()}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-4 text-sm text-muted-foreground font-medium">
                                                            <div className="flex items-center gap-1.5">
                                                                <MapPin size={14} className="text-primary/60" />
                                                                <span>{property.city}</span>
                                                            </div>
                                                            {property.bedrooms && (
                                                                <div className="flex items-center gap-1.5">
                                                                    <span className="w-1 h-1 bg-muted-foreground/30 rounded-full" />
                                                                    <span>{property.bedrooms} Beds</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </Link>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <Card className="border-dashed border-2 bg-card/20 p-12 flex flex-col items-center justify-center text-center gap-4">
                                    <Activity className="h-12 w-12 text-muted-foreground/20" />
                                    <p className="text-muted-foreground font-medium">No recommendations yet. Start favoriting properties!</p>
                                    <Button variant="outline" asChild><Link to="/real-estate/properties">Browse Properties</Link></Button>
                                </Card>
                            )}
                        </section>

                        {/* Recent Activity */}
                        <section className="space-y-4">
                            <div className="flex items-center justify-between border-b pb-2">
                                <h2 className="text-xl font-bold">Recent Activity</h2>
                            </div>
                            <div className="bg-card border rounded-lg overflow-hidden shadow-sm">
                                <CardContent className="p-0">
                                    {stats.recent_activity?.length > 0 ? (
                                        <div className="divide-y divide-border">
                                            {stats.recent_activity.map((activity: any) => (
                                                <div
                                                    key={activity.id}
                                                    className="group flex items-center gap-4 p-4 hover:bg-muted/50 transition-all duration-300"
                                                >
                                                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                                        <FileText size={18} />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex justify-between items-center">
                                                            <h4 className="font-medium text-sm truncate">{activity.title}</h4>
                                                            <span className="text-[10px] text-muted-foreground uppercase font-medium">{activity.time}</span>
                                                        </div>
                                                        <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="py-12 text-center text-muted-foreground italic text-sm">No recent interactions.</div>
                                    )}
                                </CardContent>
                            </div>
                        </section>
                    </div>

                    {/* Sidebar Content: Viewings & Featured */}
                    <div className="lg:col-span-4 space-y-10 order-1 lg:order-2">

                        {/* Upcoming Viewings */}
                        <section className="space-y-4">
                            <div className="flex items-center justify-between border-b pb-2">
                                <h2 className="text-xl font-bold">Upcoming Viewings</h2>
                                <Button variant="link" asChild className="p-0 h-auto">
                                    <Link to="/dashboard/real-estate/viewings">View All <ChevronRight className="h-4 w-4 ml-1" /></Link>
                                </Button>
                            </div>
                            <Card className="border shadow-sm bg-card">
                                <CardHeader className="pb-2 pt-4">
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Schedule</div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {stats.upcoming_viewings?.length > 0 ? (
                                        <div className="space-y-2">
                                            {stats.upcoming_viewings.slice(0, 3).map((viewing: any) => (
                                                <div key={viewing.id} className="flex gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors border border-transparent">
                                                    <div className="h-10 w-10 rounded bg-primary/10 flex flex-col items-center justify-center shrink-0 border border-primary/20">
                                                        <span className="text-[10px] font-bold uppercase text-primary leading-none">
                                                            {viewing.viewing_date && isValidDate(viewing.viewing_date) ? format(new Date(viewing.viewing_date), 'MMM') : 'TBD'}
                                                        </span>
                                                        <span className="text-sm font-bold leading-none">
                                                            {viewing.viewing_date && isValidDate(viewing.viewing_date) ? format(new Date(viewing.viewing_date), 'd') : '-'}
                                                        </span>
                                                    </div>
                                                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                                                        <h4 className="font-medium text-sm truncate">{viewing.property?.title}</h4>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <div className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase font-medium">
                                                                <Clock size={10} className="text-primary/60" />
                                                                {viewing.viewing_date && isValidDate(viewing.viewing_date) ? format(new Date(viewing.viewing_date), 'h:mm a') : 'TBD'}
                                                            </div>
                                                            <Badge variant="outline" className="text-[9px] border-primary/20 text-primary px-1.5 py-0 h-4 font-bold uppercase shrink-0">
                                                                {viewing.status}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="py-10 text-center space-y-3">
                                            <p className="text-sm text-muted-foreground font-medium italic">No viewings scheduled.</p>
                                            <Button variant="link" size="sm" asChild>
                                                <Link to="/real-estate/properties" className="font-bold">Book a Tour &rarr;</Link>
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </section>

                        {/* Quick Actions */}
                        <div className="grid gap-4">
                            <Link to="/real-estate/properties" className="group">
                                <Card className="border-none bg-blue-500/10 hover:bg-blue-500/20 transition-all duration-300 shadow-xl p-6 flex flex-col gap-4 relative overflow-hidden group">
                                    <div className="absolute -bottom-6 -right-6 h-24 w-24 bg-blue-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform" />
                                    <div className="flex items-center justify-between relative z-10">
                                        <TrendingUp className="h-6 w-6 text-blue-500" />
                                        <ArrowRight className="h-4 w-4 text-blue-500 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                    <div className="relative z-10">
                                        <p className="font-black text-sm uppercase tracking-wider">Market Analysis</p>
                                        <p className="text-xs text-muted-foreground font-medium">See the latest trends in your area.</p>
                                    </div>
                                </Card>
                            </Link>

                            <Card className="border-none bg-emerald-500/5 backdrop-blur-md shadow-xl p-7 flex items-center justify-between group overflow-hidden relative">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/20 blur-[60px] rounded-full -mr-16 -mt-16" />
                                <div className="space-y-1 relative z-10">
                                    <p className="text-xs font-black text-emerald-500 uppercase tracking-widest">Premium Care</p>
                                    <p className="font-bold">Personal Agent</p>
                                    <p className="text-xs text-muted-foreground font-medium italic">Assistance is just a call away.</p>
                                </div>
                                <Button size="sm" variant="outline" className="font-bold border-emerald-500/20 hover:bg-emerald-500/10 relative z-10">Connect</Button>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default RealEstateHome;
