import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import axios from "axios";
import { Loader2, Save, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface Setting {
    id: number;
    key: string;
    value: string;
    type: string;
    label: string;
    description: string;
    group: string;
}

const AdminVettingSettings = () => {
    const [settings, setSettings] = useState<Setting[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get('/admin/recruitment/settings');
            setSettings(response.data.settings);
        } catch (error) {
            console.error("Failed to load settings", error);
            toast.error("Failed to load settings");
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdate = (key: string, value: string) => {
        setSettings(prev => prev.map(s => s.key === key ? { ...s, value } : s));
    };

    const saveSettings = async () => {
        setIsSaving(true);
        try {
            // Prepare payload
            const payload = {
                settings: settings.map(s => ({ key: s.key, value: s.value }))
            };
            
            await axios.put('/admin/recruitment/settings', payload);
            toast.success("Settings updated successfully!");
        } catch (error) {
            console.error("Failed to save settings", error);
            toast.error("Failed to save settings");
        } finally {
            setIsSaving(false);
        }
    };

    // Calculate total weight
    const totalWeight = settings
        .filter(s => s.group === 'vetting' && s.key.includes('weight'))
        .reduce((sum, s) => sum + parseInt(s.value || '0'), 0);

    const getSetting = (key: string) => settings.find(s => s.key === key);

    if (isLoading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-[60vh]">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="max-w-[1000px] mx-auto p-4 lg:p-6 mb-24">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Vetting Configuration</h1>
                        <p className="text-muted-foreground">Adjust how the AI scores candidates and strictness levels.</p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={fetchSettings} disabled={isSaving}>
                            <RefreshCw className="w-4 h-4 mr-2" /> Reset
                        </Button>
                        <Button onClick={saveSettings} disabled={isSaving}>
                            {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                            Save Changes
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6">
                    {/* Weights Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Scoring Weights</CardTitle>
                            <CardDescription>
                                Determine the importance of each factor. Must sum to 100%.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between p-4 bg-muted/20 rounded-lg border">
                                <span className="font-medium">Total Weight Allocation</span>
                                <span className={`text-xl font-bold ${totalWeight === 100 ? 'text-green-600' : 'text-amber-600'}`}>
                                    {totalWeight}%
                                </span>
                            </div>

                            {settings.filter(s => s.group === 'vetting' && s.key.includes('weight')).map((setting) => (
                                <div key={setting.key} className="space-y-2">
                                    <div className="flex justify-between items-center">
                                        <Label className="text-base">{setting.label}</Label>
                                        <span className="font-mono text-sm bg-muted px-2 py-1 rounded w-12 text-center">
                                            {setting.value}%
                                        </span>
                                    </div>
                                    <Slider 
                                        value={[parseInt(setting.value || '0')]} 
                                        max={100} 
                                        step={5}
                                        onValueChange={(vals) => handleUpdate(setting.key, vals[0].toString())} 
                                    />
                                    <p className="text-xs text-muted-foreground">{setting.description}</p>
                                </div>
                            ))}
                        </CardContent>
                        <CardFooter className="bg-muted/10 border-t px-6 py-3">
                            {totalWeight !== 100 && (
                                <p className="text-sm text-amber-600 flex items-center font-medium">
                                    Note: Weights currently sum to {totalWeight}%. It is recommended to adjust them to exactly 100%.
                                </p>
                            )}
                        </CardFooter>
                    </Card>

                    {/* Strict Mode & Thresholds */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Thresholds & Strictness</CardTitle>
                            <CardDescription>Control automatic rejection and passing scores.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                             {/* Passing Threshold */}
                             {getSetting('vetting_score_threshold') && (
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <Label className="text-base font-semibold">Passing Score Threshold</Label>
                                            <p className="text-sm text-muted-foreground mt-1">Candidates below this score are flagged as "Poor Match" by default.</p>
                                        </div>
                                        <div className="w-24">
                                            <div className="relative">
                                                <Input 
                                                    type="number" 
                                                    value={getSetting('vetting_score_threshold')?.value} 
                                                    onChange={(e) => handleUpdate('vetting_score_threshold', e.target.value)}
                                                    className="pr-8"
                                                />
                                                <span className="absolute right-3 top-2.5 text-xs text-muted-foreground">%</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <Separator />

                            {/* Strict Skills Mode */}
                             {getSetting('vetting_skills_strict_mode') && (
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-base font-semibold">Strict Skills Mode</Label>
                                        <p className="text-sm text-muted-foreground">
                                            If enabled, candidates missing <strong>ANY</strong> "Must Have" skill will effectively fail the skill check (Score 0 on skills).
                                        </p>
                                    </div>
                                    <Switch 
                                        checked={getSetting('vetting_skills_strict_mode')?.value === '1'} 
                                        onCheckedChange={(checked) => handleUpdate('vetting_skills_strict_mode', checked ? '1' : '0')}
                                    />
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AdminVettingSettings;
