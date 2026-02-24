import { useState, useEffect } from "react";
import {
    Rocket,
    Database,
    RefreshCw,
    Zap,
    FileText,
    AlertTriangle,
    Clock,
    Server,
    Play,
    Loader2,
    Archive,
    CheckCircle2,
    Circle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface MigrationStatus {
    ran_count: number;
    pending_count: number;
    pending: string[];
}

interface SystemInfo {
    php_version: string;
    laravel_version: string;
    app_env: string;
    debug_mode: boolean;
    timezone: string;
}

interface DeployStatus {
    status: string;
    data: {
        has_update_package: boolean;
        package_date: string | null;
        needs_migration: boolean;
        needs_seeding: boolean;
        is_fresh_install: boolean;
        migrations: MigrationStatus;
        system: SystemInfo;
        last_migration: string | null;
        timestamp: string;
    };
}

interface CommandOutput {
    status: string;
    message: string;
    output?: string | Record<string, string>;
    timestamp: string;
}

const DeployManagement = () => {
    const [status, setStatus] = useState<DeployStatus | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [commandOutput, setCommandOutput] = useState<string>("");
    const [isRunningUnzip, setIsRunningUnzip] = useState(false);
    const [isRunningMigrate, setIsRunningMigrate] = useState(false);
    const [isRunningCache, setIsRunningCache] = useState(false);
    const [isRunningOptimize, setIsRunningOptimize] = useState(false);
    const [logs, setLogs] = useState<string[]>([]);
    const [showMigrateDialog, setShowMigrateDialog] = useState(false);
    const [showUnzipDialog, setShowUnzipDialog] = useState(false);

    const fetchStatus = async () => {
        setIsRefreshing(true);
        try {
            const response = await axios.get<DeployStatus>("/admin/deploy/status");
            setStatus(response.data);
            if (!isLoading) toast.success("Deploy status refreshed");
        } catch (error) {
            toast.error("Failed to fetch deploy status");
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    const fetchLogs = async () => {
        try {
            const response = await axios.get("/admin/deploy/logs");
            setLogs(response.data.data?.logs || []);
        } catch (error) {
            console.error("Failed to fetch logs");
        }
    };

    useEffect(() => {
        fetchStatus();
        fetchLogs();
    }, []);

    const runUnzip = async () => {
        setIsRunningUnzip(true);
        setCommandOutput("");
        setShowUnzipDialog(false);
        try {
            const response = await axios.post<CommandOutput>("/admin/deploy/extract-files");
            setCommandOutput(response.data.message);
            toast.success(response.data.message);
            fetchStatus();
            fetchLogs();
        } catch (error: any) {
            const message = error.response?.data?.message || "Extraction failed";
            toast.error(message);
            setCommandOutput(message);
        } finally {
            setIsRunningUnzip(false);
        }
    };

    const runMigrations = async () => {
        setIsRunningMigrate(true);
        setCommandOutput("");
        setShowMigrateDialog(false);
        try {
            const response = await axios.post<CommandOutput>("/admin/deploy/migrate");
            setCommandOutput(typeof response.data.output === 'string' ? response.data.output : JSON.stringify(response.data.output, null, 2));
            toast.success(response.data.message);
            fetchStatus();
            fetchLogs();
        } catch (error: any) {
            const message = error.response?.data?.message || "Migration failed";
            toast.error(message);
            setCommandOutput(message);
        } finally {
            setIsRunningMigrate(false);
        }
    };

    const clearCache = async () => {
        setIsRunningCache(true);
        setCommandOutput("");
        try {
            const response = await axios.post<CommandOutput>("/admin/deploy/cache");
            setCommandOutput(typeof response.data.output === 'string' ? response.data.output : JSON.stringify(response.data.output, null, 2));
            toast.success(response.data.message);
            fetchLogs();
        } catch (error: any) {
            const message = error.response?.data?.message || "Cache clear failed";
            toast.error(message);
            setCommandOutput(message);
        } finally {
            setIsRunningCache(false);
        }
    };

    const runOptimize = async () => {
        setIsRunningOptimize(true);
        setCommandOutput("");
        try {
            const response = await axios.post<CommandOutput>("/admin/deploy/optimize");
            setCommandOutput(typeof response.data.output === 'string' ? response.data.output : JSON.stringify(response.data.output, null, 2));
            toast.success(response.data.message);
            fetchLogs();
        } catch (error: any) {
            const message = error.response?.data?.message || "Optimization failed";
            toast.error(message);
            setCommandOutput(message);
        } finally {
            setIsRunningOptimize(false);
        }
    };

    const [isRunningSeed, setIsRunningSeed] = useState(false);
    const runSeed = async (className?: string) => {
        setIsRunningSeed(true);
        setCommandOutput("");
        try {
            const response = await axios.post<CommandOutput>("/admin/deploy/seed", { class: className });
            setCommandOutput(typeof response.data.output === 'string' ? response.data.output : JSON.stringify(response.data.output, null, 2));
            toast.success(response.data.message);
            fetchStatus();
            fetchLogs();
        } catch (error: any) {
            const message = error.response?.data?.message || "Seeding failed";
            toast.error(message);
            setCommandOutput(message);
        } finally {
            setIsRunningSeed(false);
        }
    };

    if (isLoading) {
        return (
            <DashboardLayout>
                <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                    <div className="relative">
                        <div className="h-12 w-12 rounded-full border-4 border-primary/20 animate-ping"></div>
                        <Rocket className="absolute inset-0 m-auto text-primary h-6 w-6 animate-pulse" />
                    </div>
                    <p className="text-muted-foreground animate-pulse">Loading deploy status...</p>
                </div>
            </DashboardLayout>
        );
    }

    const {
        migrations,
        system,
        last_migration,
        has_update_package,
        package_date,
        needs_migration,
        needs_seeding,
        is_fresh_install
    } = status?.data || {
        migrations: { ran_count: 0, pending_count: 0, pending: [] },
        system: { php_version: 'N/A', laravel_version: 'N/A', app_env: 'unknown', debug_mode: false, timezone: 'UTC' },
        last_migration: null,
        has_update_package: false,
        package_date: null,
        needs_migration: false,
        needs_seeding: false,
        is_fresh_install: false
    };

    return (
        <DashboardLayout>
            <div className="space-y-8 p-6 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                            Deploy Management
                        </h1>
                        <p className="text-muted-foreground mt-1 text-lg">
                            Run migrations and manage deployments without terminal access.
                        </p>
                    </div>
                    <Button
                        onClick={fetchStatus}
                        disabled={isRefreshing}
                        variant="outline"
                        className="gap-2 h-11 px-6 rounded-xl shadow-sm transition-all active:scale-95 group"
                    >
                        <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
                        {isRefreshing ? "Refreshing..." : "Refresh Status"}
                    </Button>
                </div>

                {/* Smart Deployment Wizard */}
                <AnimatePresence>
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="relative overflow-hidden rounded-3xl border-2 border-primary/20 bg-primary/5 p-1"
                    >
                        <div className="rounded-[22px] bg-background p-6 shadow-2xl">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                    <Zap size={20} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold">Smart Deployment Wizard</h2>
                                    <p className="text-sm text-muted-foreground">The system has detected pending actions. Follow these steps to sync your system.</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
                                {/* Step 1: Extract */}
                                <div className={`relative p-4 rounded-2xl border-2 transition-all ${has_update_package ? 'border-amber-500 bg-amber-500/5 shadow-lg shadow-amber-500/10' : 'border-border/50 bg-muted/30 opacity-60'}`}>
                                    <div className="flex justify-between items-start mb-2">
                                        <div className={`p-2 rounded-lg ${has_update_package ? 'bg-amber-500 text-white' : 'bg-muted text-muted-foreground'}`}>
                                            <Archive size={18} />
                                        </div>
                                        {has_update_package ? <Badge className="bg-amber-500">Update Found</Badge> : <CheckCircle2 className="text-emerald-500" size={18} />}
                                    </div>
                                    <h3 className="font-bold text-sm">1. Extract Files</h3>
                                    <p className="text-[10px] text-muted-foreground mt-1 mb-3">
                                        {is_fresh_install ? "Unpack initial system core." : "Unpack release.zip to update your system."}
                                        {package_date && <span className="block mt-1 opacity-70 italic">Package date: {new Date(package_date).toLocaleDateString()}</span>}
                                    </p>
                                    <Button
                                        size="sm"
                                        className="w-full h-8 text-xs bg-amber-500 hover:bg-amber-600 border-none"
                                        disabled={!has_update_package || isRunningUnzip}
                                        onClick={() => setShowUnzipDialog(true)}
                                    >
                                        {isRunningUnzip ? <Loader2 size={12} className="animate-spin mr-1" /> : null}
                                        Extract Update
                                    </Button>
                                </div>

                                {/* Step 2: Initialize / Sync */}
                                <div className={`relative p-4 rounded-2xl border-2 transition-all ${!has_update_package && (needs_migration || is_fresh_install) ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10' : 'border-border/50 bg-muted/30 opacity-60'}`}>
                                    <div className="flex justify-between items-start mb-2">
                                        <div className={`p-2 rounded-lg ${(needs_migration || is_fresh_install) ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                                            <Database size={18} />
                                        </div>
                                        {(needs_migration || is_fresh_install) ? <Badge variant={is_fresh_install ? "default" : "destructive"}>{is_fresh_install ? "New Install" : "Required"}</Badge> : <CheckCircle2 className="text-emerald-500" size={18} />}
                                    </div>
                                    <h3 className="font-bold text-sm">{is_fresh_install ? "2. Initialize System" : "2. Database Sync"}</h3>
                                    <p className="text-[10px] text-muted-foreground mt-1 mb-3">
                                        {is_fresh_install ? "Initialize tables and load master data in one click." : "Update your database structure to match the new code."}
                                    </p>
                                    <Button
                                        size="sm"
                                        variant={(needs_migration || is_fresh_install) ? "default" : "outline"}
                                        className={`w-full h-8 text-xs ${is_fresh_install ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                                        disabled={isRunningMigrate}
                                        onClick={() => setShowMigrateDialog(true)}
                                    >
                                        {isRunningMigrate ? <Loader2 size={12} className="animate-spin mr-1" /> : <Rocket size={12} className="mr-1" />}
                                        {is_fresh_install ? "One-Click Init" : (needs_migration ? "Run Migrations" : "Sync Database")}
                                    </Button>
                                </div>

                                {/* Step 3: Optimize */}
                                <div className={`relative p-4 rounded-2xl border-2 transition-all border-border/50 bg-muted/30 opacity-60`}>
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                                            <Rocket size={18} />
                                        </div>
                                        <Circle className="text-muted-foreground/30" size={18} />
                                    </div>
                                    <h3 className="font-bold text-sm">3. Optimize</h3>
                                    <p className="text-[10px] text-muted-foreground mt-1 mb-3">Rebuild system caches for maximum performance.</p>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="w-full h-8 text-xs"
                                        disabled={isRunningOptimize}
                                        onClick={runOptimize}
                                    >
                                        {isRunningOptimize ? <Loader2 size={12} className="animate-spin mr-1" /> : null}
                                        Optimize Now
                                    </Button>
                                </div>

                                {/* Step 4: Seed */}
                                <div className={`relative p-4 rounded-2xl border-2 transition-all ${needs_seeding ? 'border-emerald-500 bg-emerald-500/5 shadow-lg shadow-emerald-500/10' : 'border-border/50 bg-muted/30 opacity-60'}`}>
                                    <div className="flex justify-between items-start mb-2">
                                        <div className={`p-2 rounded-lg ${needs_seeding ? 'bg-emerald-500 text-white' : 'bg-muted text-muted-foreground'}`}>
                                            <Play size={18} />
                                        </div>
                                        {needs_seeding ? <Badge className="bg-emerald-500">Urgent</Badge> : <CheckCircle2 className="text-emerald-500" size={18} />}
                                    </div>
                                    <h3 className="font-bold text-sm">4. Load Data</h3>
                                    <p className="text-[10px] text-muted-foreground mt-1 mb-3">Fill the database with industries, roles, and settings.</p>
                                    <Button
                                        size="sm"
                                        variant={needs_seeding ? "default" : "outline"}
                                        className={`w-full h-8 text-xs ${needs_seeding ? 'bg-emerald-600 hover:bg-emerald-700 border-none text-white' : ''}`}
                                        disabled={isRunningSeed}
                                        onClick={() => runSeed()}
                                    >
                                        {isRunningSeed ? <Loader2 size={12} className="animate-spin mr-1" /> : null}
                                        Run Seeders
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* System Info & Migration Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* System Info Card */}
                    <Card className="border-border/50 bg-card/40 backdrop-blur-md shadow-sm border-2">
                        <CardHeader className="pb-2">
                            <div className="flex items-center gap-2 text-primary font-semibold mb-1">
                                <Server size={18} />
                                <span>System</span>
                            </div>
                            <CardTitle className="text-xl">Environment Info</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex justify-between text-sm items-center py-2 border-b border-border/30">
                                <span className="text-muted-foreground">Laravel</span>
                                <span className="font-medium font-mono">{system.laravel_version}</span>
                            </div>
                            <div className="flex justify-between text-sm items-center py-2 border-b border-border/30">
                                <span className="text-muted-foreground">PHP</span>
                                <span className="font-medium font-mono">{system.php_version}</span>
                            </div>
                            <div className="flex justify-between text-sm items-center py-2 border-b border-border/30">
                                <span className="text-muted-foreground">Environment</span>
                                <Badge variant="outline" className="capitalize">{system.app_env}</Badge>
                            </div>
                            <div className="flex justify-between text-sm items-center py-2">
                                <span className="text-muted-foreground">Timezone</span>
                                <span className="font-medium font-mono text-xs">{system.timezone}</span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Migration Status Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <Card className={`border-border/50 h-full transition-all duration-300 hover:shadow-md ${migrations.pending_count > 0 ? 'border-amber-500/30' : ''}`}>
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500">
                                        <Database size={22} />
                                    </div>
                                    {migrations.pending_count > 0 ? (
                                        <Badge className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border-amber-500/20">
                                            {migrations.pending_count} Pending
                                        </Badge>
                                    ) : (
                                        <Badge className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20">
                                            Up to Date
                                        </Badge>
                                    )}
                                </div>
                                <CardTitle className="mt-4">Database Migrations</CardTitle>
                                <CardDescription>Track and run pending migrations.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Completed</div>
                                        <div className="text-2xl font-bold text-emerald-500">{migrations.ran_count}</div>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Pending</div>
                                        <div className={`text-2xl font-bold ${migrations.pending_count > 0 ? 'text-amber-500' : 'text-muted-foreground'}`}>
                                            {migrations.pending_count}
                                        </div>
                                    </div>
                                </div>
                                {last_migration && (
                                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                                        <Clock size={12} />
                                        Last: <span className="font-mono truncate">{last_migration}</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Pending Migrations List */}
                    {migrations.pending_count > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <Card className="border-amber-500/30 h-full">
                                <CardHeader>
                                    <div className="flex items-center gap-2 text-amber-500">
                                        <AlertTriangle size={18} />
                                        <CardTitle className="text-base">Pending Migrations</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2 max-h-40 overflow-y-auto">
                                        {migrations.pending.map((migration, idx) => (
                                            <div key={idx} className="text-xs font-mono p-2 bg-muted/50 rounded truncate">
                                                {migration}
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    )}
                </div>

                {/* Action Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <Card className="border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Rocket size={20} />
                                Deploy Actions
                            </CardTitle>
                            <CardDescription>
                                Execute deployment commands. These actions run directly on the server.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-4">
                                <Button
                                    onClick={() => setShowMigrateDialog(true)}
                                    disabled={isRunningMigrate || migrations.pending_count === 0}
                                    className="gap-2 bg-blue-600 hover:bg-blue-700"
                                >
                                    {isRunningMigrate ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Database size={16} />
                                    )}
                                    Run Migrations
                                    {migrations.pending_count > 0 && (
                                        <Badge variant="secondary" className="ml-1">{migrations.pending_count}</Badge>
                                    )}
                                </Button>

                                <Button
                                    onClick={clearCache}
                                    disabled={isRunningCache}
                                    variant="outline"
                                    className="gap-2"
                                >
                                    {isRunningCache ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <RefreshCw size={16} />
                                    )}
                                    Clear & Rebuild Cache
                                </Button>

                                <Button
                                    onClick={runOptimize}
                                    disabled={isRunningOptimize}
                                    variant="outline"
                                    className="gap-2"
                                >
                                    {isRunningOptimize ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Zap size={16} />
                                    )}
                                    Optimize Application
                                </Button>

                                <div className="w-full h-px bg-border/50 my-2" />

                                <div className="w-full space-y-3">
                                    <div className="text-sm font-semibold flex items-center gap-2">
                                        <Database size={16} className="text-amber-500" />
                                        Database Seeding
                                    </div>
                                    <div className="flex flex-wrap gap-3">
                                        <Button
                                            onClick={() => runSeed()}
                                            disabled={isRunningSeed}
                                            variant="secondary"
                                            className="bg-amber-600 hover:bg-amber-700 text-white border-0"
                                        >
                                            {isRunningSeed ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play size={14} className="mr-2" />}
                                            Run All Seeders (Main)
                                        </Button>

                                        <Button
                                            onClick={() => runSeed('SettingsSeeder')}
                                            disabled={isRunningSeed}
                                            variant="outline"
                                            size="sm"
                                        >
                                            Seed Settings
                                        </Button>

                                        <Button
                                            onClick={() => runSeed('AccessControlIsSeeder')}
                                            disabled={isRunningSeed}
                                            variant="outline"
                                            size="sm"
                                        >
                                            Seed Access
                                        </Button>

                                        <Button
                                            onClick={() => runSeed('RecruitmentSettingsSeeder')}
                                            disabled={isRunningSeed}
                                            variant="outline"
                                            size="sm"
                                        >
                                            Seed Recruitment
                                        </Button>

                                        <Button
                                            onClick={() => runSeed('DesignSettingsSeeder')}
                                            disabled={isRunningSeed}
                                            variant="outline"
                                            size="sm"
                                        >
                                            Seed Design
                                        </Button>

                                        <Button
                                            onClick={() => runSeed('EmailTemplatesSeeder')}
                                            disabled={isRunningSeed}
                                            variant="outline"
                                            size="sm"
                                        >
                                            Seed Emails
                                        </Button>

                                        <Button
                                            onClick={() => runSeed('SeoSettingsSeeder')}
                                            disabled={isRunningSeed}
                                            variant="outline"
                                            size="sm"
                                            className="border-emerald-500/50 hover:bg-emerald-500/10"
                                        >
                                            Seed SEO & Meta
                                        </Button>

                                        <Button
                                            onClick={() => runSeed('JobMasterDataSeeder')}
                                            disabled={isRunningSeed}
                                            variant="outline"
                                            size="sm"
                                        >
                                            Seed Jobs Master
                                        </Button>

                                        <Button
                                            onClick={() => runSeed('MediaSeeder')}
                                            disabled={isRunningSeed}
                                            variant="outline"
                                            size="sm"
                                        >
                                            Seed Media
                                        </Button>
                                    </div>
                                    <p className="text-[10px] text-muted-foreground">
                                        Note: Seeding might take a few moments. Run individual seeders if the main one times out on your server.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Command Output */}
                {commandOutput && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <Card className="border-border/50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <Play size={16} />
                                    Command Output
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <pre className="bg-slate-950 text-slate-100 p-4 rounded-lg text-xs font-mono overflow-x-auto max-h-60 overflow-y-auto whitespace-pre-wrap">
                                    {commandOutput}
                                </pre>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}

                {/* Recent Logs */}
                {logs.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <Card className="border-border/50">
                            <CardHeader>
                                <div className="flex justify-between items-center">
                                    <div>
                                        <CardTitle className="flex items-center gap-2">
                                            <FileText size={20} />
                                            Recent Deploy Logs
                                        </CardTitle>
                                        <CardDescription>
                                            Showing recent deployment-related log entries.
                                        </CardDescription>
                                    </div>
                                    <Button variant="ghost" size="sm" onClick={fetchLogs}>
                                        <RefreshCw size={14} />
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="bg-slate-950 text-slate-100 p-4 rounded-lg font-mono text-xs max-h-60 overflow-y-auto space-y-1">
                                    {logs.slice(-20).map((log, idx) => (
                                        <div key={idx} className={log.includes('error') || log.includes('Error') ? 'text-rose-400' : log.includes('Deploy') ? 'text-emerald-400' : ''}>
                                            {log}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}

                {/* Timestamp */}
                <div className="mt-8 text-center text-sm text-muted-foreground py-4 border-t border-border/30">
                    <p>Last status check: {status?.data?.timestamp ? new Date(status.data.timestamp).toLocaleString() : 'N/A'}</p>
                </div>
            </div>

            {/* Confirmation Dialog for Unzip */}
            <AlertDialog open={showUnzipDialog} onOpenChange={setShowUnzipDialog}>
                <AlertDialogContent className="max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <Archive className="text-amber-500" size={20} />
                            Extract System Update?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="space-y-4 pt-2">
                            <p>
                                This will extract the <code className="bg-muted px-1 rounded text-primary">release.zip</code> file and **overwrite** existing system files.
                            </p>
                            <div className="rounded-xl bg-amber-500/10 p-4 border border-amber-500/20 text-xs text-amber-700 space-y-2">
                                <p className="font-bold flex items-center gap-1 uppercase tracking-wider">
                                    <AlertTriangle size={12} /> Warning
                                </p>
                                <p>Ensure you have a full backup of your files and database before proceeding. This action cannot be undone.</p>
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-4">
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={runUnzip} className="bg-amber-500 hover:bg-amber-600">
                            Confirm Extraction
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Confirmation Dialog for Migrations */}
            <AlertDialog open={showMigrateDialog} onOpenChange={setShowMigrateDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{status?.data?.is_fresh_install ? 'Initialize System Core?' : 'Run Database Migrations?'}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {status?.data?.is_fresh_install
                                ? 'This will create all initial tables and automatically load system settings, master data, and design presets. This is the recommended "One-Click" setup for new servers.'
                                : `This will execute ${migrations.pending_count} pending migration(s) on your database. This action cannot be easily undone.`
                            }
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={runMigrations} className="bg-blue-600 hover:bg-blue-700">
                            {status?.data?.is_fresh_install ? 'Begin Initialization' : 'Run Migrations'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </DashboardLayout>
    );
};

export default DeployManagement;
