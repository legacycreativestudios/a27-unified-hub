import { useState, useEffect } from "react";
import { Save, LayoutGrid, CheckCircle2, XCircle } from "lucide-react";
import AdminSettingsLayout from "@/components/admin/AdminSettingsLayout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import axios from "axios";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

interface Setting {
    key: string;
    value: string;
    label: string;
    description: string;
    group: string;
}

import { useSettings } from "@/hooks/useSettings";

const AdminFeatureSettings = () => {
    const { invalidateSettings } = useSettings();
    const [settings, setSettings] = useState<Setting[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await axios.get("/admin/settings/all?group=features");
            setSettings(response.data.settings);
        } catch (error) {
            toast.error("Failed to load feature flags");
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateSetting = (key: string, checked: boolean) => {
        const value = checked ? "1" : "0";
        setSettings(prev => {
            const exists = prev.find(s => s.key === key);
            if (exists) {
                return prev.map(s => s.key === key ? { ...s, value } : s);
            }
            return [...prev, { key, value, group: 'features', label: key, description: '' }];
        });
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await axios.put("/admin/settings/all", {
                settings: settings.map(s => ({ key: s.key, value: s.value }))
            });
            invalidateSettings();
            toast.success("Feature flags updated successfully");
        } catch (error) {
            toast.error("Failed to update features");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return (
        <AdminSettingsLayout title="Feature Management" description="Loading platform modules...">
            <div className="flex items-center justify-center p-20">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        </AdminSettingsLayout>
    );

    return (
        <AdminSettingsLayout
            title="Feature Management"
            description="Enable or disable specific platform modules. Disabled modules will be hidden from the navigation and public access."
        >
            <div className="space-y-6">
                <Accordion type="multiple" className="space-y-4">
                    <AccordionItem value="modules" className="border-none">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                            <AccordionTrigger className="px-6 py-4 hover:no-underline [&[data-state=open]]:bg-secondary/20 transition-colors border-b border-border/50">
                                <div className="flex items-center gap-2">
                                    <LayoutGrid className="text-primary h-5 w-5" />
                                    <div className="text-left">
                                        <CardTitle className="text-lg">Platform Modules</CardTitle>
                                        <CardDescription>Toggle visibility for core business modules.</CardDescription>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-0">
                                <CardContent className="p-0 divide-y divide-border/50">
                                    {settings
                                        .filter(s => s.key !== 'enable_finance')
                                        .map((setting) => (
                                        <div
                                            key={setting.key}
                                            className="flex items-center justify-between p-6 hover:bg-secondary/10 transition-colors"
                                        >
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <Label className="text-base font-semibold cursor-pointer" htmlFor={setting.key}>
                                                        {setting.label}
                                                    </Label>
                                                    {setting.value === "1" ? (
                                                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-green-500 bg-green-500/10 px-1.5 py-0.5 rounded">
                                                            <CheckCircle2 size={10} /> Active
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted/20 px-1.5 py-0.5 rounded">
                                                            <XCircle size={10} /> Disabled
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-muted-foreground max-w-md">
                                                    {setting.description}
                                                </p>
                                            </div>
                                            <Switch
                                                id={setting.key}
                                                checked={setting.value === "1"}
                                                onCheckedChange={(checked) => handleUpdateSetting(setting.key, checked)}
                                                className="data-[state=checked]:bg-green-500"
                                            />
                                        </div>
                                    ))}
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
                                Saving Modules...
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Save size={18} />
                                Update Module Status
                            </div>
                        )}
                    </Button>
                </div>
            </div>
        </AdminSettingsLayout>
    );
};

export default AdminFeatureSettings;
