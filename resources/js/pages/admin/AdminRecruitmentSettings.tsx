import { useState, useEffect } from "react";
import { Save, Target, Search } from "lucide-react";
import AdminSettingsLayout from "@/components/admin/AdminSettingsLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

const AdminRecruitmentSettings = () => {
    const { invalidateSettings } = useSettings();
    const [settings, setSettings] = useState<Setting[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            // Fetch both vetting and discovery groups
            const [vettingRes, discoveryRes] = await Promise.all([
                axios.get("/admin/settings/all?group=vetting"),
                axios.get("/admin/settings/all?group=discovery")
            ]);
            setSettings([...vettingRes.data.settings, ...discoveryRes.data.settings]);
        } catch (error) {
            toast.error("Failed to load recruitment settings");
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateSetting = (key: string, value: string | boolean) => {
        const stringValue = typeof value === 'boolean' ? (value ? "1" : "0") : value;
        setSettings(prev => {
            const exists = prev.find(s => s.key === key);
            if (exists) {
                return prev.map(s => s.key === key ? { ...s, value: stringValue } : s);
            }
            // Add if missing
            return [...prev, { key, value: stringValue, group: key.includes('weight') ? 'vetting' : 'discovery', label: key, description: '' }];
        });
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await axios.put("/admin/settings/all", {
                settings: settings.map(s => ({ key: s.key, value: s.value }))
            });
            invalidateSettings();
            toast.success("Recruitment settings updated successfully");
        } catch (error) {
            toast.error("Failed to save settings");
        } finally {
            setIsSaving(false);
        }
    };


    const renderSettingInput = (setting: Setting) => {
        if (setting.key.includes('strict_mode') || setting.key.includes('enable')) {
            return (
                <div className="flex items-center justify-between py-2 border-b border-border/50 last:border-0" key={setting.key}>
                    <div className="space-y-0.5 max-w-[80%]">
                        <Label className="text-sm font-medium">{setting.label}</Label>
                        <p className="text-xs text-muted-foreground">{setting.description}</p>
                    </div>
                    <Switch
                        checked={setting.value === "1"}
                        onCheckedChange={(checked) => handleUpdateSetting(setting.key, checked)}
                    />
                </div>
            );
        }

        return (
            <div className="space-y-2 py-4 border-b border-border/50 last:border-0" key={setting.key}>
                <div className="flex justify-between items-center">
                    <Label className="text-sm font-medium">{setting.label}</Label>
                    <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-0.5 rounded italic">{setting.key}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-2">{setting.description}</p>
                <div className="flex items-center gap-4">
                    <Input
                        type="number"
                        value={setting.value}
                        onChange={(e) => handleUpdateSetting(setting.key, e.target.value)}
                        className="max-w-[120px] h-10"
                    />
                    {setting.key.includes('weight') && <span className="text-sm text-muted-foreground">%</span>}
                </div>
            </div>
        );
    };

    if (isLoading) return (
        <AdminSettingsLayout title="Recruitment Settings" description="Loading algorithm weights...">
            <div className="flex items-center justify-center p-20">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        </AdminSettingsLayout>
    );

    return (
        <AdminSettingsLayout
            title="Recruitment Settings"
            description="Fine-tune the matching algorithm, vetting weights, and discovery pool sizes."
        >
            <div className="space-y-6">
                <Accordion type="multiple" className="space-y-4">
                    <AccordionItem value="vetting" className="border-none">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                            <AccordionTrigger className="px-6 py-4 hover:no-underline [&[data-state=open]]:bg-secondary/20 transition-colors border-b border-border/50">
                                <div className="flex items-center gap-2">
                                    <Target className="text-primary h-5 w-5" />
                                    <div className="text-left">
                                        <CardTitle className="text-lg">Vetting Weights</CardTitle>
                                        <CardDescription>Adjust criteria importance for matching scores.</CardDescription>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-0">
                                <CardContent className="p-6 divide-y divide-border/30">
                                    {settings.filter(s => s.group === 'vetting').sort((a, b) => b.key.length - a.key.length).map(renderSettingInput)}
                                </CardContent>
                            </AccordionContent>
                        </Card>
                    </AccordionItem>

                    <AccordionItem value="discovery" className="border-none">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                            <AccordionTrigger className="px-6 py-4 hover:no-underline [&[data-state=open]]:bg-secondary/20 transition-colors border-b border-border/50">
                                <div className="flex items-center gap-2">
                                    <Search className="text-blue-500 h-5 w-5" />
                                    <div className="text-left">
                                        <CardTitle className="text-lg">Discovery & Search</CardTitle>
                                        <CardDescription>Configure candidate and job recommendation behavior.</CardDescription>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-0">
                                <CardContent className="p-6 space-y-0">
                                    {settings.filter(s => s.group === 'discovery').map(renderSettingInput)}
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
                                Saving Algorithm...
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Save size={18} />
                                Update Recruitment Logic
                            </div>
                        )}
                    </Button>
                </div>
            </div>
        </AdminSettingsLayout>
    );
};

export default AdminRecruitmentSettings;
