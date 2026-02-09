import { useState, useEffect } from "react";
import { Save, ShieldAlert, UserPlus, Cog, Database, RefreshCw, Trash2, HardDrive, FileType } from "lucide-react";
import AdminSettingsLayout from "@/components/admin/AdminSettingsLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "sonner";
import axios from "axios";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

import { useSettings } from "@/hooks/useSettings";

interface Setting {
    key: string;
    value: string;
    label: string;
    description: string;
    group: string;
}

const AdminSystemSettings = () => {
    const { invalidateSettings } = useSettings();
    const [settings, setSettings] = useState<Setting[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await axios.get("/admin/settings/all?group=system");
            const cacheResponse = await axios.get("/admin/cache/settings");

            let allSettings = response.data.settings;
            // Merge cache setting if not present
            if (!allSettings.find((s: any) => s.key === 'cache_auto_clear_frequency')) {
                allSettings.push({
                    key: 'cache_auto_clear_frequency',
                    value: cacheResponse.data.frequency,
                    group: 'system',
                    label: 'Automated Cache Clearing',
                    description: 'Frequency of auto-cache clearing'
                });
            } else {
                // update existing value
                allSettings = allSettings.map((s: any) => s.key === 'cache_auto_clear_frequency' ? { ...s, value: cacheResponse.data.frequency } : s);
            }

            setSettings(allSettings);
        } catch (error) {
            toast.error("Failed to load system settings");
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateSetting = (key: string, value: string) => {
        setSettings(prev => {
            const exists = prev.find(s => s.key === key);
            if (exists) {
                return prev.map(s => s.key === key ? { ...s, value } : s);
            }
            return [...prev, { key, value, group: 'system', label: key, description: '' }];
        });
    };

    const handleToggleSetting = (key: string, checked: boolean) => {
        handleUpdateSetting(key, checked ? "1" : "0");
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // Split save: General settings go to /settings/all, Cache setting sends to /cache/settings
            const cacheSetting = settings.find(s => s.key === 'cache_auto_clear_frequency');

            await Promise.all([
                axios.put("/admin/settings/all", {
                    settings: settings.filter(s => s.key !== 'cache_auto_clear_frequency').map(s => ({ key: s.key, value: s.value }))
                }),
                cacheSetting ? axios.put("/admin/cache/settings", { frequency: cacheSetting.value }) : Promise.resolve()
            ]);
            invalidateSettings();
            toast.success("System configurations updated");
        } catch (error) {
            toast.error("Failed to save changes");
        } finally {
            setIsSaving(false);
        }
    };

    const getSettingValue = (key: string) => settings.find(s => s.key === key)?.value === "1";

    if (isLoading) return (
        <AdminSettingsLayout title="System Settings" description="Loading core configurations...">
            <div className="flex items-center justify-center p-20">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        </AdminSettingsLayout>
    );

    return (
        <AdminSettingsLayout
            title="System Settings"
            description="Control mission-critical database and application behaviors."
        >
            <div className="space-y-6">
                {/* Maintenance Mode Alert */}
                {getSettingValue('maintenance_mode') && (
                    <Alert variant="destructive" className="bg-destructive/10 border-destructive/50 animate-pulse">
                        <ShieldAlert className="h-4 w-4" />
                        <AlertTitle>System is in Maintenance Mode</AlertTitle>
                        <AlertDescription>
                            All public access is currently disabled. Only administrators can access the platform.
                        </AlertDescription>
                    </Alert>
                )}

                <Accordion type="multiple" className="space-y-4">
                    <AccordionItem value="access" className="border-none">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                            <AccordionTrigger className="px-6 py-4 hover:no-underline [&[data-state=open]]:bg-secondary/20 transition-colors border-b border-border/50">
                                <div className="flex items-center gap-2">
                                    <Cog className="text-primary h-5 w-5" />
                                    <div className="text-left">
                                        <CardTitle className="text-lg">Core Access Control</CardTitle>
                                        <CardDescription>Manage system-level platform interactions.</CardDescription>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-0">
                                <CardContent className="p-6 space-y-6">
                                    {/* Maintenance Mode */}
                                    <div className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-background/50">
                                        <div className="space-y-1">
                                            <Label className="text-base font-semibold flex items-center gap-2">
                                                <ShieldAlert size={16} className="text-destructive" />
                                                Maintenance Mode
                                            </Label>
                                            <p className="text-sm text-muted-foreground pr-8">
                                                When enabled, all public-facing pages will show a maintenance notice and regular user login will be disabled.
                                            </p>
                                        </div>
                                        <Switch
                                            checked={getSettingValue('maintenance_mode')}
                                            onCheckedChange={(checked) => handleToggleSetting('maintenance_mode', checked)}
                                            className="data-[state=checked]:bg-destructive"
                                        />
                                    </div>

                                    {/* User Registration */}
                                    <div className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-background/50">
                                        <div className="space-y-1">
                                            <Label className="text-base font-semibold flex items-center gap-2">
                                                <UserPlus size={16} className="text-primary" />
                                                Allow Public Registration
                                            </Label>
                                            <p className="text-sm text-muted-foreground pr-8">
                                                Toggle whether new visitors can create accounts. If disabled, only admins can create new users.
                                            </p>
                                        </div>
                                        <Switch
                                            checked={getSettingValue('enable_registration')}
                                            onCheckedChange={(checked) => handleToggleSetting('enable_registration', checked)}
                                        />
                                    </div>

                                    {/* Debug Mode */}
                                    <div className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-background/50">
                                        <div className="space-y-1">
                                            <Label className="text-base font-semibold flex items-center gap-2">
                                                <RefreshCw size={16} className="text-amber-500" />
                                                App Debug Mode
                                            </Label>
                                            <p className="text-sm text-muted-foreground pr-8">
                                                When enabled, detailed diagnostic errors will be shown. This should be disabled in live environments.
                                            </p>
                                        </div>
                                        <Switch
                                            checked={getSettingValue('app_debug')}
                                            onCheckedChange={(checked) => handleToggleSetting('app_debug', checked)}
                                            className="data-[state=checked]:bg-amber-500"
                                        />
                                    </div>
                                </CardContent>
                            </AccordionContent>
                        </Card>
                    </AccordionItem>

                    <AccordionItem value="media" className="border-none">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                            <AccordionTrigger className="px-6 py-4 hover:no-underline [&[data-state=open]]:bg-secondary/20 transition-colors border-b border-border/50">
                                <div className="flex items-center gap-2">
                                    <HardDrive className="text-primary h-5 w-5" />
                                    <div className="text-left">
                                        <CardTitle className="text-lg">Media & File Management</CardTitle>
                                        <CardDescription>Configure upload limits and allowed file specifications.</CardDescription>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-0">
                                <CardContent className="p-6 space-y-6">
                                    <div className="grid gap-6">
                                        {/* Storage Link Fix */}
                                        <div className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-background/50">
                                            <div className="space-y-1">
                                                <Label className="text-base font-semibold flex items-center gap-2">
                                                    <FileType size={16} className="text-blue-500" />
                                                    Broken Thumbnails (Live Site)
                                                </Label>
                                                <p className="text-sm text-muted-foreground pr-8">
                                                    If your image thumbnails are broken on the live site, this will re-connect the storage symbolic link.
                                                </p>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={async () => {
                                                    try {
                                                        const promise = axios.post('/admin/deploy/link-storage');
                                                        toast.promise(promise, {
                                                            loading: 'Restoring storage link...',
                                                            success: 'Storage link restored! Your images should now load.',
                                                            error: 'Failed to restore storage link'
                                                        });
                                                    } catch (e) {
                                                        console.error(e);
                                                    }
                                                }}
                                            >
                                                <RefreshCw className="mr-2 h-4 w-4" />
                                                Fix Images
                                            </Button>
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="max_file_size" className="flex items-center gap-2 text-base font-semibold">
                                                <HardDrive size={16} className="text-primary" />
                                                Maximum File Size (KB)
                                            </Label>
                                            <p className="text-sm text-muted-foreground">
                                                Set the global limit for any single file upload (e.g., 10240 for 10MB).
                                            </p>
                                            <Input
                                                id="max_file_size"
                                                type="number"
                                                value={settings.find(s => s.key === 'max_file_size')?.value || ""}
                                                onChange={(e) => handleUpdateSetting('max_file_size', e.target.value)}
                                                placeholder="10240"
                                                className="h-11 rounded-lg bg-background max-w-xs"
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="allowed_file_types" className="flex items-center gap-2 text-base font-semibold">
                                                <FileType size={16} className="text-primary" />
                                                Allowed File Types (MIME)
                                            </Label>
                                            <p className="text-sm text-muted-foreground">
                                                Comma-separated list of MIME types (e.g., <code className="bg-secondary/50 px-1 rounded">image/*, application/pdf</code>).
                                            </p>
                                            <Input
                                                id="allowed_file_types"
                                                value={settings.find(s => s.key === 'allowed_file_types')?.value || ""}
                                                onChange={(e) => handleUpdateSetting('allowed_file_types', e.target.value)}
                                                placeholder="image/*, application/pdf"
                                                className="h-11 rounded-lg bg-background"
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </AccordionContent>
                        </Card>
                    </AccordionItem>

                    <AccordionItem value="cache" className="border-none">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                            <AccordionTrigger className="px-6 py-4 hover:no-underline [&[data-state=open]]:bg-secondary/20 transition-colors border-b border-border/50">
                                <div className="flex items-center gap-2">
                                    <Database className="text-amber-500 h-5 w-5" />
                                    <div className="text-left">
                                        <CardTitle className="text-lg">Cache & Performance</CardTitle>
                                        <CardDescription>Manage application caching and automated cleanup.</CardDescription>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-0">
                                <CardContent className="p-6 space-y-6">

                                    {/* Manual Clear */}
                                    <div className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-background/50">
                                        <div className="space-y-1">
                                            <Label className="text-base font-semibold flex items-center gap-2">
                                                <Trash2 size={16} className="text-destructive" />
                                                Clear System Cache
                                            </Label>
                                            <p className="text-sm text-muted-foreground pr-8">
                                                Instantly clear all application caches (views, routes, config). Use this if changes aren't reflecting.
                                            </p>
                                        </div>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={async () => {
                                                try {
                                                    const promise = axios.post('/admin/cache/clear');
                                                    toast.promise(promise, {
                                                        loading: 'Clearing system cache...',
                                                        success: 'System cache cleared successfully',
                                                        error: 'Failed to clear cache'
                                                    });
                                                } catch (e) {
                                                    console.error(e);
                                                }
                                            }}
                                        >
                                            <RefreshCw className="mr-2 h-4 w-4" />
                                            Clear Now
                                        </Button>
                                    </div>

                                    {/* Auto Clear Frequency */}
                                    <div className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-background/50">
                                        <div className="space-y-1">
                                            <Label className="text-base font-semibold flex items-center gap-2">
                                                <RefreshCw size={16} className="text-primary" />
                                                Automated Cleanup
                                            </Label>
                                            <p className="text-sm text-muted-foreground pr-8">
                                                How often should the system automatically clear the cache?
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <select
                                                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 min-w-[150px]"
                                                value={settings.find(s => s.key === 'cache_auto_clear_frequency')?.value || 'never'}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setSettings(prev => {
                                                        const exists = prev.find(s => s.key === 'cache_auto_clear_frequency');
                                                        if (exists) {
                                                            return prev.map(s => s.key === 'cache_auto_clear_frequency' ? { ...s, value: val } : s);
                                                        } else {
                                                            return [...prev, { key: 'cache_auto_clear_frequency', value: val, label: 'Cache Frequency', description: '', group: 'system' }];
                                                        }
                                                    });
                                                }}
                                            >
                                                <option value="never">Never (Manual)</option>
                                                <option value="hourly">Every Hour</option>
                                                <option value="daily">Daily (Midnight)</option>
                                                <option value="weekly">Weekly</option>
                                            </select>
                                        </div>
                                    </div>

                                </CardContent>
                            </AccordionContent>
                        </Card>
                    </AccordionItem>
                </Accordion>

                <div className="flex justify-end pt-4">
                    <Button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="h-12 px-8 rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95"
                    >
                        {isSaving ? (
                            <div className="flex items-center gap-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                Saving Configurations...
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Save size={18} />
                                Update System State
                            </div>
                        )}
                    </Button>
                </div>
            </div>
        </AdminSettingsLayout>
    );
};

export default AdminSystemSettings;
