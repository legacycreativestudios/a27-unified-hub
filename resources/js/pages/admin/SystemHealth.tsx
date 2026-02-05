import { useState, useEffect } from "react";
import { CheckCircle, AlertTriangle, XCircle, Info, RefreshCw, Database, Mail, Server, HardDrive, Cpu, Activity, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import axios from "axios";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

interface HealthData {
    status: string;
    message: string;
    [key: string]: any;
}

interface SystemHealthResponse {
    status: string;
    data: {
        environment: {
            php_version: string;
            laravel_version: string;
            app_env: string;
            debug_mode: boolean;
            app_url: string;
        };
        database: HealthData;
        email: HealthData;
        queue: HealthData;
        storage: HealthData;
        cache: HealthData;
        logs: HealthData;
    };
    timestamp: string;
}

const SystemHealth = () => {
    const [health, setHealth] = useState<SystemHealthResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const fetchHealth = async () => {
        setIsRefreshing(true);
        try {
            const response = await axios.get<SystemHealthResponse>("/admin/health");
            setHealth(response.data);
            if (!isLoading) toast.success("System status refreshed");
        } catch (error) {
            toast.error("Failed to fetch system health status");
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    useEffect(() => {
        fetchHealth();
    }, []);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "healthy":
                return <CheckCircle className="text-emerald-500 h-5 w-5" />;
            case "warning":
                return <AlertTriangle className="text-amber-500 h-5 w-5" />;
            case "error":
                return <XCircle className="text-rose-500 h-5 w-5" />;
            default:
                return <Info className="text-slate-400 h-5 w-5" />;
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "healthy":
                return <Badge className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20">Optimal</Badge>;
            case "warning":
                return <Badge className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border-amber-500/20">Review Required</Badge>;
            case "error":
                return <Badge className="bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 border-rose-500/20">Critical Issue</Badge>;
            default:
                return <Badge variant="outline">Unknown</Badge>;
        }
    };

    if (isLoading) {
        return (
            <DashboardLayout>
                <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                    <div className="relative">
                        <div className="h-12 w-12 rounded-full border-4 border-primary/20 animate-ping"></div>
                        <Activity className="absolute inset-0 m-auto text-primary h-6 w-6 animate-pulse" />
                    </div>
                    <p className="text-muted-foreground animate-pulse">Running system diagnostics...</p>
                </div>
            </DashboardLayout>
        );
    }

    if (!health) return null;

    const { environment, database, email, queue, storage, cache, logs } = health.data;

    return (
        <DashboardLayout>
            <div className="space-y-8 p-6 max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">System Health</h1>
                        <p className="text-muted-foreground mt-1 text-lg">Real-time status monitoring for platform infrastructure and services.</p>
                    </div>
                    <Button
                        onClick={fetchHealth}
                        disabled={isRefreshing}
                        className="gap-2 h-11 px-6 rounded-xl shadow-lg transition-all active:scale-95 group"
                    >
                        <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
                        {isRefreshing ? "Checking..." : "Refresh Diagnostics"}
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="border-border/50 bg-card/40 backdrop-blur-md shadow-sm border-2">
                        <CardHeader className="pb-2">
                            <div className="flex items-center gap-2 text-primary font-semibold mb-1">
                                <Server size={18} />
                                <span>Environment</span>
                            </div>
                            <CardTitle className="text-xl">Infrastructure Info</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex justify-between text-sm items-center py-2 border-b border-border/30">
                                <span className="text-muted-foreground">Framework</span>
                                <span className="font-medium">Laravel {environment.laravel_version}</span>
                            </div>
                            <div className="flex justify-between text-sm items-center py-2 border-b border-border/30">
                                <span className="text-muted-foreground">PHP Runtime</span>
                                <span className="font-medium">{environment.php_version}</span>
                            </div>
                            <div className="flex justify-between text-sm items-center py-2 border-b border-border/30">
                                <span className="text-muted-foreground">App Environment</span>
                                <Badge variant="outline" className="capitalize">{environment.app_env}</Badge>
                            </div>
                            <div className="flex justify-between text-sm items-center py-2">
                                <span className="text-muted-foreground">Debug Mode</span>
                                <Badge variant={environment.debug_mode ? "destructive" : "secondary"}>
                                    {environment.debug_mode ? "Enabled" : "Disabled"}
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Database Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <Card className={`border-border/50 h-full transition-all duration-300 hover:shadow-md ${database.status === 'error' ? 'border-rose-500/30' : ''}`}>
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500">
                                        <Database size={22} />
                                    </div>
                                    {getStatusBadge(database.status)}
                                </div>
                                <CardTitle className="mt-4">Database Engine</CardTitle>
                                <CardDescription className="line-clamp-2">Storage and retrieval system status.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 text-sm">
                                    {getStatusIcon(database.status)}
                                    <span className="font-medium line-clamp-2">{database.message}</span>
                                </div>
                                {database.status === 'healthy' && (
                                    <div className="text-xs text-muted-foreground">
                                        Primary connection: <span className="text-foreground font-mono">{database.connection}</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Email Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Card className={`border-border/50 h-full transition-all duration-300 hover:shadow-md ${email.status !== 'healthy' ? 'border-amber-500/30' : ''}`}>
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-500">
                                        <Mail size={22} />
                                    </div>
                                    {getStatusBadge(email.status)}
                                </div>
                                <CardTitle className="mt-4">Mail Delivery</CardTitle>
                                <CardDescription>Notification and transactional email system.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 text-sm">
                                    {getStatusIcon(email.status)}
                                    <span className="font-medium">{email.message}</span>
                                </div>
                                {email.mailer && (
                                    <div className="flex flex-col gap-2">
                                        <div className="text-xs text-muted-foreground">
                                            Active Driver: <span className="text-foreground font-mono">{email.mailer}</span>
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            Sender Identity: <span className="text-foreground font-mono">{email.from}</span>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Queue Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <Card className="border-border/50 transition-all duration-300 hover:shadow-md">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="p-2.5 rounded-xl bg-orange-500/10 text-orange-500">
                                        <RefreshCw size={22} />
                                    </div>
                                    {getStatusBadge(queue.status)}
                                </div>
                                <CardTitle className="mt-4">Background Jobs</CardTitle>
                                <CardDescription>Asynchronous task processing and queues.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 text-sm">
                                    {getStatusIcon(queue.status)}
                                    <span className="font-medium">{queue.message}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Pending</div>
                                        <div className="text-lg font-bold">{queue.pending_count}</div>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Failed</div>
                                        <div className="text-lg font-bold text-rose-500">{queue.failed_count}</div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Storage Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <Card className="border-border/50 transition-all duration-300 hover:shadow-md">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-500">
                                        <HardDrive size={22} />
                                    </div>
                                    {getStatusBadge(storage.status)}
                                </div>
                                <CardTitle className="mt-4">File Storage</CardTitle>
                                <CardDescription>Media and document persistence layer.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 text-sm">
                                    {getStatusIcon(storage.status)}
                                    <span className="font-medium">{storage.message}</span>
                                </div>
                                <div className="space-y-2">
                                    {Object.entries(storage.disks || {}).map(([disk, status]) => (
                                        <div key={disk} className="flex justify-between text-xs items-center">
                                            <span className="capitalize text-muted-foreground">{disk} Disk</span>
                                            <Badge variant={status === 'writable' ? "outline" : "destructive"} className="h-4 text-[10px] px-1.5">
                                                {status as string}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Cache Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                    >
                        <Card className="border-border/50 transition-all duration-300 hover:shadow-md">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500">
                                        <Cpu size={22} />
                                    </div>
                                    {getStatusBadge(cache.status)}
                                </div>
                                <CardTitle className="mt-4">Memory Cache</CardTitle>
                                <CardDescription>High-performance data caching system.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 text-sm">
                                    {getStatusIcon(cache.status)}
                                    <span className="font-medium">{cache.message}</span>
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    Active Driver: <span className="text-foreground font-mono">{cache.driver}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Logs Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                    >
                        <Card className="border-border/50 transition-all duration-300 hover:shadow-md">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="p-2.5 rounded-xl bg-slate-500/10 text-slate-500">
                                        <FileText size={22} />
                                    </div>
                                    {getStatusBadge(logs.status)}
                                </div>
                                <CardTitle className="mt-4">System Logs</CardTitle>
                                <CardDescription>Error reporting and activity logging status.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 text-sm">
                                    {getStatusIcon(logs.status)}
                                    <span className="font-medium">{logs.message}</span>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <div className="text-xs text-muted-foreground">
                                        Current File Size: <span className="text-foreground font-mono">{logs.size}</span>
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        Path: <span className="text-foreground font-mono">{logs.path}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                <div className="mt-8 text-center text-sm text-muted-foreground py-4 border-t border-border/30">
                    <p>Last full diagnostic run: {new Date(health.timestamp).toLocaleString()}</p>
                    <p className="mt-1">All systems monitored every 60 seconds.</p>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default SystemHealth;
