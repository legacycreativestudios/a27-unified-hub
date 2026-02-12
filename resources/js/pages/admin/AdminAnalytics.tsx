import { useState, useEffect } from "react";
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
} from "recharts";
import {
    Users,
    Eye,
    TrendingUp,
    Globe,
    Monitor,
    Smartphone,
    Tablet,
    Calendar,
    ExternalLink,
} from "lucide-react";
import AdminSettingsLayout from "@/components/admin/AdminSettingsLayout";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import axios from "axios";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";

// ── Types ────────────────────────────────────────────────────────────
interface OverviewData {
    total_views: number;
    unique_visitors: number;
    today_views: number;
    top_pages: { path: string; views: number }[];
    views_by_day: { date: string; views: number }[];
    device_breakdown: { device_type: string; count: number }[];
    referrers: { referrer: string; full_url: string; count: number }[];
    period_days: number;
}

// ── Components ──────────────────────────────────────────────────────
const StatCard = ({
    title,
    value,
    icon: Icon,
    description,
    color,
    bgColor,
}: {
    title: string;
    value: string | number;
    icon: any;
    description: string;
    color: string;
    bgColor: string;
}) => (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
        <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <div className={`${bgColor} p-2 rounded-lg`}>
                    <Icon className={color} size={18} />
                </div>
            </div>
            <div className="flex flex-col gap-1 mt-2">
                <div className="text-2xl font-bold">{value}</div>
                <p className="text-xs text-muted-foreground">{description}</p>
            </div>
        </CardContent>
    </Card>
);

const AdminAnalytics = () => {
    const { isAdmin } = useAuth();
    if (!isAdmin) return <Navigate to="/dashboard/admin" replace />;

    const [data, setData] = useState<OverviewData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [period, setPeriod] = useState("30");

    useEffect(() => {
        const fetchAnalytics = async () => {
            setIsLoading(true);
            try {
                const res = await axios.get(`/admin/analytics/overview?days=${period}`);
                setData(res.data);
            } catch (err) {
                toast.error("Failed to load analytics data");
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAnalytics();
    }, [period]);

    if (isLoading && !data) {
        return (
            <AdminSettingsLayout title="Analytics" description="Loading platform stats...">
                <div className="flex items-center justify-center p-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
            </AdminSettingsLayout>
        );
    }

    const deviceIcons: Record<string, any> = {
        desktop: Monitor,
        mobile: Smartphone,
        tablet: Tablet,
    };

    return (
        <AdminSettingsLayout
            title="Analytics"
            description="Track platform performance, user engagement, and traffic sources. Values recorded in real-time."
        >
            <div className="space-y-6">
                {/* Period Selector */}
                <div className="flex justify-end">
                    <div className="flex items-center gap-3">
                        <Label className="text-sm text-muted-foreground flex items-center gap-2">
                            <Calendar size={14} /> View Period:
                        </Label>
                        <Select value={period} onValueChange={setPeriod}>
                            <SelectTrigger className="w-[180px] bg-background">
                                <SelectValue placeholder="Select period" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7">Last 7 Days</SelectItem>
                                <SelectItem value="30">Last 30 Days</SelectItem>
                                <SelectItem value="90">Last 90 Days</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard
                        title="Total Page Views"
                        value={data?.total_views || 0}
                        icon={Eye}
                        description={`Page views in the last ${period} days`}
                        color="text-blue-500"
                        bgColor="bg-blue-500/10"
                    />
                    <StatCard
                        title="Unique Visitors"
                        value={data?.unique_visitors || 0}
                        icon={Users}
                        description="Based on unique IP hashes (privacy safe)"
                        color="text-green-500"
                        bgColor="bg-green-500/10"
                    />
                    <StatCard
                        title="Today's Traffic"
                        value={data?.today_views || 0}
                        icon={TrendingUp}
                        description="New views recorded in last 24h"
                        color="text-orange-500"
                        bgColor="bg-orange-500/10"
                    />
                </div>

                {/* Views Chart */}
                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm pt-6">
                    <CardContent>
                        <div className="flex flex-col gap-1 mb-6">
                            <CardTitle className="text-base">Traffic Over Time</CardTitle>
                            <CardDescription className="text-xs">
                                Daily page views across all public pages
                            </CardDescription>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data?.views_by_day || []}>
                                    <defs>
                                        <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 10 }}
                                        tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                        stroke="hsl(var(--muted-foreground))"
                                    />
                                    <YAxis
                                        tick={{ fontSize: 10 }}
                                        stroke="hsl(var(--muted-foreground))"
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '12px', fontSize: '12px' }}
                                        labelStyle={{ fontWeight: 'bold' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="views"
                                        stroke="hsl(var(--primary))"
                                        strokeWidth={2}
                                        fillOpacity={1}
                                        fill="url(#colorViews)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Top Pages */}
                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                        <CardContent className="p-0">
                            <div className="p-6 pb-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Globe size={18} className="text-blue-500" /> Top Content
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Most visited pages on your platform
                                </CardDescription>
                            </div>
                            <div className="divide-y divide-border/50">
                                {data?.top_pages.length === 0 ? (
                                    <div className="p-10 text-center text-sm text-muted-foreground italic">
                                        No data recorded yet
                                    </div>
                                ) : (
                                    data?.top_pages.map((page, idx) => (
                                        <div key={idx} className="px-6 py-3 flex items-center justify-between hover:bg-secondary/20 transition-colors">
                                            <div className="flex flex-col min-w-0 pr-4">
                                                <span className="text-sm font-medium truncate">{page.path === '/' ? 'Homepage' : page.path}</span>
                                                <span className="text-[10px] text-muted-foreground truncate">{page.path}</span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-right">
                                                    <div className="text-sm font-bold">{page.views}</div>
                                                    <div className="text-[10px] text-muted-foreground">views</div>
                                                </div>
                                                <a href={page.path} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary p-1">
                                                    <ExternalLink size={14} />
                                                </a>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-6">
                        {/* Device Breakdown */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                            <CardContent className="p-6">
                                <CardTitle className="text-base mb-1">Devices</CardTitle>
                                <CardDescription className="text-xs mb-6">Traffic by device category</CardDescription>
                                <div className="space-y-4">
                                    {data?.device_breakdown.map((item) => {
                                        const Icon = deviceIcons[item.device_type] || Monitor;
                                        const percentage = Math.round((item.count / (data?.total_views || 1)) * 100);
                                        return (
                                            <div key={item.device_type} className="space-y-1.5">
                                                <div className="flex items-center justify-between text-sm">
                                                    <div className="flex items-center gap-2">
                                                        <Icon size={14} className="text-muted-foreground" />
                                                        <span className="capitalize">{item.device_type}</span>
                                                    </div>
                                                    <span className="font-medium">{percentage}%</span>
                                                </div>
                                                <div className="h-2 w-full bg-secondary/50 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-primary rounded-full"
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Top Referrers */}
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                            <CardContent className="p-6">
                                <CardTitle className="text-base mb-1">Top Referrers</CardTitle>
                                <CardDescription className="text-xs mb-4">Where your traffic comes from</CardDescription>
                                <div className="space-y-3">
                                    {data?.referrers.map((ref, idx) => (
                                        <div key={idx} className="flex items-center justify-between text-sm">
                                            <span className="truncate max-w-[200px] text-muted-foreground font-medium">
                                                {ref.referrer === 'localhost:8000' ? 'Direct/Internal' : ref.referrer}
                                            </span>
                                            <span className="font-bold">{ref.count}</span>
                                        </div>
                                    ))}
                                    {data?.referrers.length === 0 && (
                                        <div className="text-center text-sm text-muted-foreground italic py-4">
                                            No referrer data yet
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AdminSettingsLayout>
    );
};

export default AdminAnalytics;
