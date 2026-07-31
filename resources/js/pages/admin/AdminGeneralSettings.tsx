import { useState, useEffect } from "react";
import { Save, Info, ImageIcon, Mail, Globe, Image as ImageIconLucide } from "lucide-react";
import AdminSettingsLayout from "@/components/admin/AdminSettingsLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import axios from "axios";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import MediaManager from "@/components/media/MediaManager";
import { MediaItem } from "@/types/media";
import { useSettings } from "@/hooks/useSettings";

interface Setting {
    key: string;
    value: string;
    label: string;
    description: string;
    group: string;
}

const AdminGeneralSettings = () => {
    const { settings: initialSettings, invalidateSettings } = useSettings();
    const [settings, setSettings] = useState<Setting[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Media Picker State
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [pickerTarget, setPickerTarget] = useState<'site_logo_light' | 'site_logo_dark' | 'site_favicon' | null>(null);

    useEffect(() => {
        // Sync local state with global settings when they load
        if (initialSettings.length > 0) {
            setSettings(initialSettings as Setting[]); // Cast since interface might differ slightly in strictness
            setIsLoading(false);
        } else {
            // Fallback fetch if hook hasn't loaded yet or returns empty
            const fetchSettings = async () => {
                try {
                    const response = await axios.get("/admin/settings/all");
                    setSettings(response.data.settings);
                } catch (error) {
                    toast.error("Failed to load settings");
                } finally {
                    setIsLoading(false);
                }
            };
            fetchSettings();
        }
    }, [initialSettings]);

    const handleUpdateSetting = (key: string, value: string) => {
        setSettings(prev => {
            const exists = prev.find(s => s.key === key);
            if (exists) {
                return prev.map(s => s.key === key ? { ...s, value } : s);
            }
            // Add if missing (this allows editing fields that were missing in DB)
            return [...prev, { key, value, group: 'general', label: key, description: '' }];
        });
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await axios.put("/admin/settings/all", {
                settings: settings.map(s => ({ key: s.key, value: s.value }))
            });

            // Critical: Invalidate cache so all components update immediately
            invalidateSettings();

            toast.success("General settings updated successfully");
        } catch (error) {
            toast.error("Failed to save settings");
        } finally {
            setIsSaving(false);
        }
    };

    const openPicker = (target: 'site_logo_light' | 'site_logo_dark' | 'site_favicon') => {
        setPickerTarget(target);
        setIsPickerOpen(true);
    };

    const handleMediaSelect = (media: MediaItem) => {
        if (pickerTarget) {
            handleUpdateSetting(pickerTarget, media.url);
            toast.success("Image selected");
            setIsPickerOpen(false);
            setPickerTarget(null);
        }
    };

    const getSettingValue = (key: string) => settings.find(s => s.key === key)?.value || "";

    if (isLoading) return (
        <AdminSettingsLayout title="General Branding" description="Loading branding preferences...">
            <div className="flex items-center justify-center p-20">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        </AdminSettingsLayout>
    );

    return (
        <AdminSettingsLayout
            title="General Branding"
            description="Manage your platform's core identity, branding, and contact information for both Light and Dark themes."
        >
            <div className="space-y-6">
                <Accordion type="multiple" className="space-y-4" defaultValue={['branding', 'identity']}>
                    <AccordionItem value="branding" className="border-none">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                            <AccordionTrigger className="px-6 py-4 hover:no-underline [&[data-state=open]]:bg-secondary/20 transition-colors border-b border-border/50">
                                <div className="flex items-center gap-2">
                                    <ImageIcon className="text-primary h-5 w-5" />
                                    <div className="text-left">
                                        <CardTitle className="text-lg">Branding & Assets</CardTitle>
                                        <CardDescription>Select logos optimized for different platform themes.</CardDescription>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-0">
                                <CardContent className="p-6 space-y-8">
                                    {/* Light Mode Logo */}
                                    <div className="grid md:grid-cols-2 gap-8 items-center border-b border-border/50 pb-8">
                                        <div className="space-y-2">
                                            <Label className="text-base text-foreground/90 font-medium">Light Mode Logo</Label>
                                            <p className="text-sm text-muted-foreground">Shown on dark backgrounds (Active in Dark Mode).</p>
                                            <div className="pt-2">
                                                <Button variant="outline" onClick={() => openPicker('site_logo_light')} className="gap-2 h-10 px-4 rounded-lg">
                                                    <ImageIconLucide size={16} /> Select from Library
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="h-24 flex items-center justify-center bg-slate-900 rounded-xl border border-dashed border-border overflow-hidden p-4 relative group">
                                            {getSettingValue('site_logo_light') ? (
                                                <img src={getSettingValue('site_logo_light')} alt="Light Mode Logo" className="max-h-full max-w-full object-contain" />
                                            ) : (
                                                <span className="text-slate-500 italic text-sm text-center">Dark background preview<br />(Light logo here)</span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Dark Mode Logo */}
                                    <div className="grid md:grid-cols-2 gap-8 items-center border-b border-border/50 pb-8">
                                        <div className="space-y-2">
                                            <Label className="text-base text-foreground/90 font-medium">Dark Mode Logo</Label>
                                            <p className="text-sm text-muted-foreground">Shown on light backgrounds (Active in Light Mode).</p>
                                            <div className="pt-2">
                                                <Button variant="outline" onClick={() => openPicker('site_logo_dark')} className="gap-2 h-10 px-4 rounded-lg">
                                                    <ImageIconLucide size={16} /> Select from Library
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="h-24 flex items-center justify-center bg-white rounded-xl border border-dashed border-slate-200 overflow-hidden p-4 relative group">
                                            {getSettingValue('site_logo_dark') ? (
                                                <img src={getSettingValue('site_logo_dark')} alt="Dark Mode Logo" className="max-h-full max-w-full object-contain" />
                                            ) : (
                                                <span className="text-slate-400 italic text-sm text-center">Light background preview<br />(Dark logo here)</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-8 items-center pt-2">
                                        <div className="space-y-2">
                                            <Label className="text-base text-foreground/90 font-medium">Site Favicon</Label>
                                            <p className="text-sm text-muted-foreground">The icon displayed in the browser tab.</p>
                                            <div className="pt-2">
                                                <Button variant="outline" onClick={() => openPicker('site_favicon')} className="gap-2 h-10 px-4 rounded-lg">
                                                    <ImageIconLucide size={16} /> Select from Library
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="h-16 w-16 md:ml-auto flex items-center justify-center bg-secondary/30 rounded-xl border border-dashed border-border overflow-hidden">
                                            {getSettingValue('site_favicon') ? (
                                                <img src={getSettingValue('site_favicon')} alt="Favicon" className="h-8 w-8 object-contain" />
                                            ) : (
                                                <span className="text-muted-foreground text-xs italic">N/A</span>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </AccordionContent>
                        </Card>
                    </AccordionItem>

                    <AccordionItem value="identity" className="border-none">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                            <AccordionTrigger className="px-6 py-4 hover:no-underline [&[data-state=open]]:bg-secondary/20 transition-colors border-b border-border/50">
                                <div className="flex items-center gap-2">
                                    <Info className="text-primary h-5 w-5" />
                                    <div className="text-left">
                                        <CardTitle className="text-lg">Global Identity</CardTitle>
                                        <CardDescription>Basic information that identifies the platform.</CardDescription>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-0">
                                <CardContent className="p-6 space-y-6">
                                    <div className="grid gap-6">
                                        <div className="grid gap-2">
                                            <Label htmlFor="site_name" className="flex items-center gap-2">
                                                <Globe size={14} className="text-muted-foreground" /> Platform Name
                                            </Label>
                                            <Input id="site_name" value={getSettingValue('site_name')} onChange={(e) => handleUpdateSetting('site_name', e.target.value)} placeholder="Enter your platform brand name" className="h-11 rounded-lg bg-background" />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="support_email" className="flex items-center gap-2">
                                                <Mail size={14} className="text-muted-foreground" /> Support Email
                                            </Label>
                                            <Input id="support_email" value={getSettingValue('support_email')} onChange={(e) => handleUpdateSetting('support_email', e.target.value)} placeholder="e.g. support@example.com" className="h-11 rounded-lg bg-background" />
                                        </div>
                                    </div>
                                </CardContent>
                            </AccordionContent>
                        </Card>
                    </AccordionItem>
                </Accordion>

                <div className="flex justify-end pt-4">
                    <Button onClick={handleSave} disabled={isSaving} className="h-12 px-8 rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95">
                        {isSaving ? <div className="flex items-center gap-2"><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> Saving...</div> : <div className="flex items-center gap-2"><Save size={18} /> Save Branding</div>}
                    </Button>
                </div>
            </div>

            {/* Media Picker Dialog */}
            <Dialog open={isPickerOpen} onOpenChange={setIsPickerOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0">
                    <DialogHeader className="px-6 py-4 border-b border-border/50 shrink-0">
                        <DialogTitle>Select Image</DialogTitle>
                    </DialogHeader>
                    <div className="flex-1 overflow-hidden p-6 bg-secondary/10">
                        {/* Pass key prop to force re-mount if needed, or handle initialSelection inside MediaManager */}
                        <div className="h-full bg-background border border-border/50 rounded-xl overflow-hidden flex flex-col">
                            <MediaManager
                                selectionMode={true}
                                onSelect={handleMediaSelect}
                            />
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </AdminSettingsLayout>
    );
};

export default AdminGeneralSettings;
