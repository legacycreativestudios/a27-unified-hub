import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { User, Bell, Palette, Shield, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useUserSettings } from "@/hooks/useUserSettings";
import { useAuth } from "@/contexts/AuthContext";

const UserSettings = () => {
    const { user } = useAuth();
    const { settings, updateSettings, updatePassword, updateProfile } = useUserSettings();
    const [activeTab, setActiveTab] = useState("account");

    // Profile State
    const [profileData, setProfileData] = useState({
        name: user?.name || "",
        email: user?.email || "",
        current_password: ""
    });

    // Password State
    const [passwordData, setPasswordData] = useState({
        current_password: "",
        password: "",
        password_confirmation: ""
    });

    const handleProfileUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        updateProfile.mutate(profileData, {
            onSuccess: () => setProfileData(prev => ({ ...prev, current_password: "" }))
        });
    };

    const handlePasswordUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        updatePassword.mutate(passwordData, {
            onSuccess: () => setPasswordData({ current_password: "", password: "", password_confirmation: "" })
        });
    };

    const toggleNotification = (key: string, current: boolean) => {
        const newSettings = { ...settings.notifications, [key]: !current };
        updateSettings.mutate({ type: 'notifications', data: newSettings });
    };

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage your account settings, security preferences, and notifications.
                    </p>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                    <TabsList className="bg-background border p-1 h-auto grid grid-cols-2 md:grid-cols-4 lg:w-[600px]">
                        <TabsTrigger value="account" className="flex items-center gap-2 py-2">
                            <User size={16} /> Account
                        </TabsTrigger>
                        <TabsTrigger value="notifications" className="flex items-center gap-2 py-2">
                            <Bell size={16} /> Notifications
                        </TabsTrigger>
                        <TabsTrigger value="display" className="flex items-center gap-2 py-2">
                            <Palette size={16} /> Display
                        </TabsTrigger>
                        <TabsTrigger value="advanced" className="flex items-center gap-2 py-2">
                            <Shield size={16} /> Advanced
                        </TabsTrigger>
                    </TabsList>

                    {/* Account Settings */}
                    <TabsContent value="account" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Profile Information</CardTitle>
                                <CardDescription>Update your account details and email address.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <form onSubmit={handleProfileUpdate} className="space-y-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Full Name</Label>
                                        <Input
                                            id="name"
                                            value={profileData.name}
                                            onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">Email Address</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={profileData.email}
                                            onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                                        />
                                    </div>

                                    {profileData.email !== user?.email && (
                                        <div className="grid gap-2 p-3 bg-secondary/10 rounded-lg border border-dashed border-primary/20 animate-in fade-in slide-in-from-top-1">
                                            <Label htmlFor="current_password_confirm">Confirm with Current Password</Label>
                                            <Input
                                                id="current_password_confirm"
                                                type="password"
                                                placeholder="Enter password to authorize email change"
                                                value={profileData.current_password}
                                                onChange={(e) => setProfileData(prev => ({ ...prev, current_password: e.target.value }))}
                                            />
                                            <p className="text-[10px] text-muted-foreground italic">You are changing your primary email. For security, please verify your identity.</p>
                                        </div>
                                    )}

                                    <Button type="submit" disabled={updateProfile.isPending}>
                                        Save Changes
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Change Password</CardTitle>
                                <CardDescription>Ensure your account is using a long, random password to stay secure.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handlePasswordUpdate} className="space-y-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="current_password">Current Password</Label>
                                        <Input
                                            id="current_password"
                                            type="password"
                                            value={passwordData.current_password}
                                            onChange={(e) => setPasswordData(prev => ({ ...prev, current_password: e.target.value }))}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="password">New Password</Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={passwordData.password}
                                            onChange={(e) => setPasswordData(prev => ({ ...prev, password: e.target.value }))}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="password_confirmation">Confirm Password</Label>
                                        <Input
                                            id="password_confirmation"
                                            type="password"
                                            value={passwordData.password_confirmation}
                                            onChange={(e) => setPasswordData(prev => ({ ...prev, password_confirmation: e.target.value }))}
                                        />
                                    </div>
                                    <Button type="submit" variant="destructive" disabled={updatePassword.isPending}>
                                        Update Password
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Notifications */}
                    <TabsContent value="notifications">
                        <Card>
                            <CardHeader>
                                <CardTitle>Notification Preferences</CardTitle>
                                <CardDescription>Choose what updates you want to receive via email and dashboard.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label className="text-base">System Alerts</Label>
                                            <p className="text-sm text-muted-foreground">Receive updates about your activity and security.</p>
                                        </div>
                                        <Switch
                                            checked={!!settings?.notifications?.system}
                                            onCheckedChange={() => toggleNotification('system', !!settings?.notifications?.system)}
                                        />
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label className="text-base">Marketing Emails</Label>
                                            <p className="text-sm text-muted-foreground">News about products, features, and special offers.</p>
                                        </div>
                                        <Switch
                                            checked={!!settings?.notifications?.marketing}
                                            onCheckedChange={() => toggleNotification('marketing', !!settings?.notifications?.marketing)}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Display */}
                    <TabsContent value="display">
                        <Card>
                            <CardHeader>
                                <CardTitle>Display Settings</CardTitle>
                                <CardDescription>Customize how the platform looks on your device.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="p-4 bg-muted/50 rounded-lg text-center">
                                    <Palette className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                                    <p className="text-sm font-medium">Theme selection is managed via the navigation bar.</p>
                                    <p className="text-xs text-muted-foreground mt-1">Look for the sun/moon icon at the top right of your dashboard.</p>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Advanced */}
                    <TabsContent value="advanced">
                        <Card>
                            <CardHeader>
                                <CardTitle>Advanced Options</CardTitle>
                                <CardDescription>Sensitive account actions and data management.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="border rounded-lg p-4 bg-secondary/10 border-dashed">
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 bg-background rounded-full">
                                            <Download className="h-5 w-5 text-muted-foreground" />
                                        </div>
                                        <div>
                                            <h4 className="font-medium">Data Export</h4>
                                            <p className="text-xs text-muted-foreground">Download a copy of all your platform data.</p>
                                        </div>
                                        <Button size="sm" variant="outline" className="ml-auto" disabled>
                                            Coming Soon
                                        </Button>
                                    </div>
                                </div>
                                <div className="pt-4">
                                    <Button variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10 w-full justify-start gap-2">
                                        <Shield size={16} /> Delete Account
                                    </Button>
                                    <p className="text-[10px] text-muted-foreground mt-2 pl-2 italic">
                                        This action is permanent and cannot be undone.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </DashboardLayout>
    );
};

export default UserSettings;
