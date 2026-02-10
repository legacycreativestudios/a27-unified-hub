import { useState, useEffect } from "react";
import AdminSettingsLayout from "@/components/admin/AdminSettingsLayout";
import {
    Users,
    Shield,
    Briefcase,
    Lock,
    UserPlus,
    Search
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAdmin } from "@/hooks/useAdmin";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const AdminAccessControl = () => {
    const { fetchAccessStats, fetchAccessSettings, updateAccessSetting, inviteUser, isLoading } = useAdmin();
    const [stats, setStats] = useState<any>(null);
    const [settings, setSettings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Invite State
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [inviteEmail, setInviteEmail] = useState("");
    const [inviteName, setInviteName] = useState("");

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const statsRes = await fetchAccessStats();
        if (statsRes.success) setStats(statsRes.stats);

        const settingsRes = await fetchAccessSettings();
        if (settingsRes.success) setSettings(settingsRes.settings);

        setLoading(false);
    };

    const handleToggle = async (key: string, currentValue: boolean) => {
        // Optimistic update
        const newValue = !currentValue;
        setSettings(prev => prev.map(s => s.key === key ? { ...s, value: newValue } : s));

        const result = await updateAccessSetting(key, newValue);
        if (!result.success) {
            toast.error("Failed to update setting");
            // Revert
            setSettings(prev => prev.map(s => s.key === key ? { ...s, value: currentValue } : s));
        } else {
            toast.success("Setting updated");
        }
    };

    const handleInviteSubmit = async () => {
        if (!inviteEmail) return toast.error("Email required");

        const result = await inviteUser({
            email: inviteEmail,
            name: inviteName,
            role: 'staff',
            account_type: 'individual'
        });

        if (result.success) {
            toast.success("Staff member invited successfully");
            setIsInviteOpen(false);
            setInviteEmail("");
            setInviteName("");
        } else {
            toast.error(result.error || "Failed to invite staff");
        }
    };

    // Helper to finding setting value
    const getSetting = (key: string) => settings.find(s => s.key === key)?.value;

    // Helper to cast value to boolean
    const toBool = (val: any) => {
        if (val === '1' || val === 1 || val === true || val === 'true') return true;
        return false;
    };

    const roleCards = [
        { label: "Administrators", key: "admin", icon: Shield, color: "text-red-500", bg: "bg-red-500/10" },
        { label: "Staff Members", key: "staff", icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
        { label: "Employers", key: "employer", icon: Briefcase, color: "text-purple-500", bg: "bg-purple-500/10" },
        { label: "Candidates", key: "candidate", icon: Users, color: "text-green-500", bg: "bg-green-500/10" }
    ];

    const moduleSettings = settings.filter(s => s.group === 'access');
    const securitySettings = settings.filter(s => s.group === 'security');

    return (
        <AdminSettingsLayout
            title="Access Control"
            description="Manage user roles, staff permissions, and security policies."
        >
            <div className="space-y-8 max-w-5xl">

                {/* 1. Role Overview */}
                <section>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Users className="w-5 h-5 text-primary" />
                        Role Overview
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {roleCards.map((card, index) => {
                            const data = stats?.[card.key] || { total: 0, active: 0 };
                            return (
                                <Card key={index}>
                                    <CardContent className="p-4 flex flex-col justify-between h-full">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className={`p-2 rounded-lg ${card.bg} ${card.color}`}>
                                                <card.icon size={18} />
                                            </div>
                                            <Badge variant="outline" className="text-xs">
                                                {data.total} Total
                                            </Badge>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-bold">{data.active}</div>
                                            <div className="text-xs text-muted-foreground font-medium">Active {card.label}</div>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </section>

                <Separator />

                {/* 2. Staff Permission Matrix */}
                <section className="grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-1 space-y-4">
                        <div>
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                <Lock className="w-5 h-5 text-primary" />
                                Staff Permissions
                            </h3>
                            <p className="text-sm text-muted-foreground mt-2">
                                Global settings for what "Staff" role users can access.
                                Disabling a module here hides it from their dashboard entirely.
                            </p>
                        </div>

                        <Card>
                            <CardContent className="p-4 bg-secondary/20 space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Find Staff Member</label>
                                    <div className="relative">
                                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                        <Input placeholder="Search by name... (Coming Soon)" className="pl-9" disabled />
                                    </div>
                                </div>
                                <Button className="w-full gap-2" variant="outline" onClick={() => setIsInviteOpen(true)}>
                                    <UserPlus size={16} />
                                    Invite New Staff
                                </Button>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="md:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Module Access Control</CardTitle>
                                <CardDescription>Toggle visibility of core modules for all staff members.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {loading ? <div className="text-center py-4">Loading settings...</div> : moduleSettings.map((perm) => (
                                    <div key={perm.key} className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-sm">{perm.label}</span>
                                                {perm.key.includes('finance') && (
                                                    <Badge variant="secondary" className="text-amber-500 bg-amber-50 text-[10px] px-1 py-0 h-4">
                                                        High Risk
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-muted-foreground text-xs pr-8">
                                                {perm.description}
                                            </p>
                                        </div>
                                        <Switch
                                            checked={toBool(perm.value)}
                                            onCheckedChange={() => handleToggle(perm.key, toBool(perm.value))}
                                        />
                                    </div>
                                ))}
                                {!loading && moduleSettings.length === 0 && <div className="text-muted-foreground text-sm">No module settings found.</div>}
                            </CardContent>
                        </Card>
                    </div>
                </section>

                <Separator />

                {/* 3. Security Settings */}
                <section>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Shield className="w-5 h-5 text-primary" />
                        Security & Policies
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                        {loading ? <div>Loading...</div> : securitySettings.map((setting) => (
                            <Card key={setting.key}>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-sm font-medium">{setting.label}</CardTitle>
                                </CardHeader>
                                <CardContent className="flex items-center justify-between">
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted-foreground">{setting.description}</p>
                                    </div>
                                    <Switch
                                        checked={toBool(setting.value)}
                                        onCheckedChange={() => handleToggle(setting.key, toBool(setting.value))}
                                    />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>

            </div>

            {/* Invite Modal */}
            <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Invite New Staff Member</DialogTitle>
                        <DialogDescription>
                            Send an invitation email to a new staff member. They will set their password upon acceptance.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name (Optional)</Label>
                            <Input
                                id="name"
                                value={inviteName}
                                onChange={(e) => setInviteName(e.target.value)}
                                placeholder="John Doe"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                placeholder="staff@company.com"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsInviteOpen(false)} disabled={isLoading}>Cancel</Button>
                        <Button onClick={handleInviteSubmit} disabled={isLoading}>
                            {isLoading ? "Sending..." : "Send Invitation"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminSettingsLayout>
    );
};

export default AdminAccessControl;
