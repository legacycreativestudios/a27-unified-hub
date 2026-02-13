import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import {
    Users, Briefcase, TrendingUp, Activity,
    Trophy, Calendar, ArrowUpRight, ArrowDownRight,
    ShieldCheck, ChevronRight, AlertCircle,
    CheckCircle2
} from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PendingAction {
    id: string;
    type: string;
    priority: 'critical' | 'high' | 'medium' | 'low';
    title: string;
    description: string;
    link: string;
    icon: string;
    color: string;
    created_at: string;
}

interface Stats {
    kpis: Array<{
        label: string;
        value: number;
        icon: string;
        trend?: string;
    }>;
    pipeline: Array<{
        status: string;
        label: string;
        count: number;
        percentage: number;
    }>;
    trends: Array<{
        date: string;
        jobs: number;
        applications: number;
    }>;
    top_employers: Array<{
        name: string;
        company: string;
        count: number;
    }>;
    activities: Array<{
        id: number;
        type: string;
        title: string;
        user: { name: string; avatar: string } | null;
        time: string;
    }>;
    pending_actions: PendingAction[];
}

const AdminRecruitmentDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<Stats | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get("/dashboard/admin/recruitment/stats");
                setData(response.data);
            } catch (error) {
                console.error("Failed to fetch recruitment stats", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const getIcon = (iconName: string) => {
        switch (iconName) {
            case 'Briefcase': return Briefcase;
            case 'TrendingUp': return TrendingUp;
            case 'Users': return Users;
            case 'Trophy': return Trophy;
            default: return Activity;
        }
    };

    const getIconColor = (iconName: string) => {
        switch (iconName) {
            case 'Briefcase': return "bg-blue-100 text-blue-600";
            case 'TrendingUp': return "bg-emerald-100 text-emerald-600";
            case 'Users': return "bg-purple-100 text-purple-600";
            case 'Trophy': return "bg-amber-100 text-amber-600";
            default: return "bg-primary/10 text-primary";
        }
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="p-6 space-y-4">
                    <div className="h-10 w-64 bg-muted animate-pulse rounded" />
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {[1, 2, 3, 4].map(i => <Card key={i} className="h-32 bg-muted animate-pulse" />)}
                    </div>
                    <div className="grid gap-4 md:grid-cols-7">
                        <Card className="col-span-4 h-[400px] bg-muted animate-pulse" />
                        <Card className="col-span-3 h-[400px] bg-muted animate-pulse" />
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    if (!data) return null;

    return (
        <DashboardLayout>
            <div className="p-4 md:p-8 space-y-8 bg-background/50">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Recruitment Intelligence</h1>
                        <p className="text-muted-foreground">Real-time platform-wide talent acquisition metrics.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="hidden sm:flex">
                            <Calendar className="mr-2 h-4 w-4" />
                            Last 30 Days
                        </Button>
                        <Button size="sm">
                            Download Report
                        </Button>
                    </div>
                </div>

                {/* KPI Grid */}
                <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                    {data.kpis.map((kpi, i) => {
                        const Icon = getIcon(kpi.icon);
                        const colorClass = getIconColor(kpi.icon);

                        return (
                            <Card key={i} className="hover:shadow-md transition-shadow border-none shadow-sm bg-card/50 h-full">
                                <CardContent className="p-6 flex flex-col gap-4">
                                    <div className={cn("p-2.5 rounded-full w-fit", colorClass)}>
                                        <Icon className="h-4 w-4" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium text-muted-foreground truncate">{kpi.label}</p>
                                        <div className="flex items-baseline gap-2">
                                            <div className="text-2xl font-bold">{kpi.value.toLocaleString()}</div>
                                            {kpi.trend && (
                                                <span className={cn(
                                                    "flex items-center text-xs font-medium",
                                                    kpi.trend.startsWith('+') ? "text-emerald-600" : "text-rose-600"
                                                )}>
                                                    {kpi.trend.startsWith('+') ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />}
                                                    {kpi.trend}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Priority Work Station (Action-Based) */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-1 bg-primary rounded-full" />
                            <h2 className="text-xl font-bold tracking-tight">Priority Work Station</h2>
                            <Badge variant="outline" className="ml-2 bg-primary/5 text-primary border-primary/20">
                                {data.pending_actions.length} Tasks
                            </Badge>
                        </div>
                    </div>

                    {data.pending_actions.length === 0 ? (
                        <Card className="border-dashed bg-muted/20">
                            <CardContent className="p-8 text-center flex flex-col items-center gap-3">
                                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                                <div>
                                    <p className="font-semibold text-lg">Queue Clear!</p>
                                    <p className="text-sm text-muted-foreground">All recruitment tasks have been processed.</p>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-4 grid-cols-1">
                            {data.pending_actions.map((action) => (
                                <Card key={action.id} className={cn(
                                    "group relative overflow-hidden transition-all hover:shadow-lg border-l-4",
                                    action.priority === 'critical' ? "border-l-rose-500" :
                                        action.priority === 'high' ? "border-l-amber-500" : "border-l-blue-500"
                                )}>
                                    <CardContent className="p-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    "p-2 rounded-lg shrink-0",
                                                    `bg-${action.color}-100 text-${action.color}-600`
                                                )}>
                                                    {(() => {
                                                        switch (action.icon) {
                                                            case 'shield-check': return <ShieldCheck className="h-4 w-4" />;
                                                            case 'alert': return <AlertCircle className="h-4 w-4" />;
                                                            case 'users': return <Users className="h-4 w-4" />;
                                                            case 'briefcase':
                                                            default: return <Briefcase className="h-4 w-4" />;
                                                        }
                                                    })()}
                                                </div>
                                                <div className="space-y-0.5">
                                                    <h3 className="font-bold text-sm leading-none group-hover:text-primary transition-colors">
                                                        {action.title}
                                                    </h3>
                                                    <p className="text-xs text-muted-foreground line-clamp-1">
                                                        {action.description}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <Badge variant="secondary" className={cn(
                                                    "text-[9px] uppercase tracking-wider font-bold py-0.5 px-1.5",
                                                    action.priority === 'critical' ? "bg-rose-50 text-rose-600" :
                                                        action.priority === 'high' ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"
                                                )}>
                                                    {action.priority}
                                                </Badge>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-7 text-xs gap-1 hover:bg-primary hover:text-white transition-all px-2"
                                                    onClick={() => window.location.href = action.link}
                                                >
                                                    Take Action
                                                    <ChevronRight className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border/50 text-[10px] text-muted-foreground">
                                            <span>{action.created_at}</span>
                                        </div>
                                    </CardContent>

                                    {/* Glass reflection effect */}
                                    <div className="absolute top-0 right-0 p-1 opacity-10 group-hover:opacity-20 transition-opacity">
                                        {action.priority === 'critical' && <AlertCircle className="h-16 w-16 -mr-4 -mt-4 rotate-12" />}
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                {/* Intelligence Sections - Full Width Collapsible */}
                <Accordion type="multiple" defaultValue={["trends", "pipeline"]} className="space-y-4">
                    {/* Performance Trend */}
                    <AccordionItem value="trends" className="border border-border shadow-none bg-card/40 backdrop-blur-xl rounded-xl overflow-hidden px-6">
                        <AccordionTrigger className="hover:no-underline py-6">
                            <div className="flex flex-col items-start text-left">
                                <div className="flex items-center gap-2 font-semibold text-lg">
                                    <TrendingUp className="h-5 w-5 text-primary" />
                                    Recruitment Velocity
                                </div>
                                <span className="text-sm text-muted-foreground font-normal">Daily volume of jobs posted vs incoming applications</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent>
                            <div className="h-[250px] w-full mt-4 pb-6">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={data.trends}
                                        layout="vertical"
                                        margin={{ left: 20, right: 40 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--muted)/0.5)" />
                                        <XAxis type="number" hide />
                                        <YAxis
                                            dataKey="date"
                                            type="category"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                                            width={50}
                                        />
                                        <Tooltip
                                            cursor={{ fill: 'hsl(var(--muted)/0.2)' }}
                                            contentStyle={{
                                                backgroundColor: 'hsl(var(--card))',
                                                borderColor: 'hsl(var(--border))',
                                                borderRadius: '12px',
                                            }}
                                        />
                                        <Legend verticalAlign="top" height={36} />
                                        <Bar
                                            dataKey="applications"
                                            fill="#10b981"
                                            radius={[0, 4, 4, 0]}
                                            barSize={12}
                                            name="Applications"
                                        />
                                        <Bar
                                            dataKey="jobs"
                                            fill="hsl(var(--primary))"
                                            radius={[0, 4, 4, 0]}
                                            barSize={12}
                                            name="Jobs"
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </AccordionContent>
                    </AccordionItem>

                    {/* Pipeline Progress */}
                    <AccordionItem value="pipeline" className="border border-border shadow-none bg-card/40 backdrop-blur-xl rounded-xl overflow-hidden px-6">
                        <AccordionTrigger className="hover:no-underline py-6">
                            <div className="flex flex-col items-start text-left">
                                <div className="flex items-center gap-2 font-semibold text-lg">
                                    <Activity className="h-5 w-5 text-primary" />
                                    Application Pipeline
                                </div>
                                <span className="text-sm text-muted-foreground font-normal">Workflow distribution across all categories</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent>
                            <div className="h-[300px] py-6">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={data.pipeline}
                                        layout="vertical"
                                        margin={{ left: 20, right: 40 }}
                                    >
                                        <XAxis type="number" hide />
                                        <YAxis
                                            dataKey="label"
                                            type="category"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fontSize: 13, fill: 'hsl(var(--muted-foreground))' }}
                                            width={100}
                                        />
                                        <Tooltip
                                            cursor={{ fill: 'transparent' }}
                                            contentStyle={{
                                                backgroundColor: 'hsl(var(--card))',
                                                borderRadius: '12px',
                                                border: '1px solid hsl(var(--border))'
                                            }}
                                        />
                                        <Bar
                                            dataKey="count"
                                            fill="hsl(var(--primary))"
                                            radius={[0, 6, 6, 0]}
                                            barSize={32}
                                            label={{
                                                position: 'right',
                                                fill: 'hsl(var(--muted-foreground))',
                                                fontSize: 12,
                                                formatter: (value: number) => value.toLocaleString()
                                            }}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </AccordionContent>
                    </AccordionItem>


                    {/* Global Activity */}
                    <AccordionItem value="activity" className="border border-border shadow-none bg-card/40 backdrop-blur-xl rounded-xl overflow-hidden px-6">
                        <AccordionTrigger className="hover:no-underline py-6">
                            <div className="flex flex-col items-start text-left">
                                <div className="flex items-center gap-2 font-semibold text-lg">
                                    <Activity className="h-5 w-5 text-primary" />
                                    Recent Global Activity
                                </div>
                                <span className="text-sm text-muted-foreground font-normal">Live stream of platform events</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 py-6">
                                {data.activities.length === 0 ? (
                                    <div className="col-span-full text-center py-8 text-muted-foreground italic text-sm">No activity recorded yet</div>
                                ) : (
                                    data.activities.map((activity) => (
                                        <Card key={activity.id} className="bg-background/20 hover:bg-background/40 transition-colors border border-border/50 shadow-none h-full">
                                            <CardContent className="pt-6">
                                                <div className="flex gap-4">
                                                    <div className={cn(
                                                        "h-10 w-10 rounded-full flex items-center justify-center border-2 border-background shrink-0",
                                                        activity.type.includes('job') ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
                                                    )}>
                                                        {activity.type.includes('job') ? <Briefcase className="h-4 w-4" /> : <Users className="h-4 w-4" />}
                                                    </div>
                                                    <div className="flex-1 space-y-1">
                                                        <p className="text-sm font-semibold text-foreground leading-tight">
                                                            {activity.title}
                                                        </p>
                                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                                                            <span className="font-medium text-primary/80">{activity.user?.name}</span>
                                                            <span className="opacity-40">•</span>
                                                            <span>{activity.time}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))
                                )}
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
        </DashboardLayout>
    );
};

export default AdminRecruitmentDashboard;
