import React, { useState, useEffect } from "react";
import { Mail, FileText, Save, Info, Send } from "lucide-react";
import AdminSettingsLayout from "@/components/admin/AdminSettingsLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardTitle, CardDescription, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import axios from "axios";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Eye, AlertCircle, CheckCircle, Clock, Search, ChevronLeft, ChevronRight } from 'lucide-react';

interface EmailTemplate {
    id: number;
    key: string;
    subject: string;
    body_html: string;
    variables: any; // JSON object description
    updated_at: string;
}

interface EmailLog {
    id: number;
    recipient: string;
    subject: string;
    template_name: string;
    status: 'queued' | 'sending' | 'sent' | 'failed';
    error_message: string | null;
    created_at: string;
    message_id: string | null;
}

import { useSearchParams } from "react-router-dom";

const AdminEmailSettings = () => {
    const [searchParams] = useSearchParams();
    const defaultTab = searchParams.get('tab') || 'config';

    // Config State
    const [settings, setSettings] = useState<any[]>([]);
    const [isSavingConfig, setIsSavingConfig] = useState(false);

    // Template State
    const [templates, setTemplates] = useState<EmailTemplate[]>([]);
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
    const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
    const [isSavingTemplate, setIsSavingTemplate] = useState(false);

    const [isLoading, setIsLoading] = useState(true);

    // Test Email State
    const [showTestModal, setShowTestModal] = useState(false);
    const [testEmail, setTestEmail] = useState('');
    const [sendingTest, setSendingTest] = useState(false);

    // Logs State
    const [logs, setLogs] = useState<EmailLog[]>([]);
    const [logsLoading, setLogsLoading] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [filterStatus, setFilterStatus] = useState('all');
    const [search, setSearch] = useState('');
    const [selectedLog, setSelectedLog] = useState<EmailLog | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (logsLoading || settings.length > 0) { // Optimization: only fetch if tab active? 
            // For simplicity, we can fetch when dependencies change if we want live updates, 
            // but might be better to trigger via a helper or separate effect.
            // We'll leave it manual call or linked to tab change later.
            // For now, let's just use a dedicated effect relying on deps.
            fetchLogs();
        }
    }, [page, filterStatus]);

    const fetchLogs = async () => {
        setLogsLoading(true);
        try {
            const response = await axios.get(`/admin/emails/logs`, {
                params: {
                    page,
                    status: filterStatus,
                    search
                }
            });
            setLogs(response.data.data);
            setTotalPages(response.data.last_page);
        } catch (error) {
            console.error('Failed to fetch logs', error);
            // toast.error('Failed to load email logs'); // Optional to reduce noise
        } finally {
            setLogsLoading(false);
        }
    };

    const handleSearchLogs = (e: React.FormEvent) => {
        e.preventDefault();
        setPage(1);
        fetchLogs();
    };

    const handleResetStuck = async () => {
        if (!confirm("Are you sure? This will mark all emails stuck in 'Sending' for more than 1 hour as 'Failed'.")) return;
        
        setIsResetting(true);
        try {
            const response = await axios.post('/admin/emails/logs/reset-stuck');
            toast.success(response.data.message);
            fetchLogs();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to reset logs");
        } finally {
            setIsResetting(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'sent':
                return <Badge className="bg-emerald-500 hover:bg-emerald-600"><CheckCircle className="w-3 h-3 mr-1" /> Sent</Badge>;
            case 'failed':
                return <Badge variant="destructive"><AlertCircle className="w-3 h-3 mr-1" /> Failed</Badge>;
            case 'sending':
                return <Badge variant="secondary" className="animate-pulse"><RefreshCw className="w-3 h-3 mr-1 animate-spin" /> Sending</Badge>;
            default:
                return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" /> Queued</Badge>;
        }
    };

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [settingsRes, templatesRes] = await Promise.all([
                axios.get("/admin/settings/all?group=email"),
                axios.get("/admin/email-templates")
            ]);

            setSettings(settingsRes.data.settings);
            setTemplates(templatesRes.data.templates);

            if (templatesRes.data.templates.length > 0) {
                const first = templatesRes.data.templates[0];
                setSelectedTemplateId(first.id.toString());
                setSelectedTemplate(first);
            }

        } catch (error) {
            toast.error("Failed to load email settings");
        } finally {
            setIsLoading(false);
        }
    };

    // Config Handlers
    const getSettingValue = (key: string) => settings.find(s => s.key === key)?.value || "";
    const handleUpdateSetting = (key: string, value: string) => {
        setSettings(prev => {
            const exists = prev.find(s => s.key === key);
            if (exists) {
                return prev.map(s => s.key === key ? { ...s, value } : s);
            }
            // Add if missing (e.g. newly added keys)
            return [...prev, { key, value, group: 'email' }];
        });
    };

    const handleSaveConfig = async () => {
        setIsSavingConfig(true);
        try {
            await axios.put("/admin/settings/all", {
                settings: settings.filter(s => s.group === 'email').map(s => ({ key: s.key, value: s.value }))
            });
            toast.success("Email configuration updated");
        } catch (error) {
            toast.error("Failed to save configuration");
        } finally {
            setIsSavingConfig(false);
        }
    };

    // Template Handlers
    const handleTemplateSelect = (id: string) => {
        setSelectedTemplateId(id);
        const t = templates.find(t => t.id.toString() === id);
        setSelectedTemplate(t || null);
    };

    const handleUpdateTemplate = (field: 'subject' | 'body_html', value: string) => {
        if (!selectedTemplate) return;
        setSelectedTemplate({ ...selectedTemplate, [field]: value });
    };

    const handleSaveTemplate = async () => {
        if (!selectedTemplate) return;
        setIsSavingTemplate(true);
        try {
            await axios.put(`/admin/email-templates/${selectedTemplate.id}`, {
                subject: selectedTemplate.subject,
                body_html: selectedTemplate.body_html
            });

            // Update local list
            setTemplates(prev => prev.map(t => t.id === selectedTemplate.id ? selectedTemplate : t));
            toast.success("Template updated successfully");
        } catch (error) {
            toast.error("Failed to save template");
        } finally {
            setIsSavingTemplate(false);
        }
    };

    // Test Email Handler
    const handleSendTest = async (e: React.FormEvent) => {
        e.preventDefault();
        setSendingTest(true);
        try {
            await axios.post('/admin/emails/send-test', { email: testEmail });
            toast.success('Test email sent successfully');
            setShowTestModal(false);
            setTestEmail('');
        } catch (error: any) {
            console.error(error);
            const msg = error.response?.data?.error || error.response?.data?.message || 'Failed to send test email';
            toast.error(msg);
        } finally {
            setSendingTest(false);
        }
    };

    if (isLoading) return (
        <AdminSettingsLayout title="Email Settings" description="Loading...">
            <div className="flex items-center justify-center p-20">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        </AdminSettingsLayout>
    );

    return (
        <AdminSettingsLayout
            title="Email Settings"
            description="Manage outbound email configuration and edit message templates."
        >
            <Tabs defaultValue={defaultTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-8">
                    <TabsTrigger value="config" className="gap-2"><Mail size={16} /> Configuration</TabsTrigger>
                    <TabsTrigger value="templates" className="gap-2"><FileText size={16} /> Templates</TabsTrigger>
                    <TabsTrigger value="logs" className="gap-2"><Clock size={16} /> Delivery Logs</TabsTrigger>
                </TabsList>

                {/* Configuration Tab */}
                <TabsContent value="config" className="space-y-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <div className="space-y-1">
                                <CardTitle>SMTP Configuration</CardTitle>
                                <CardDescription>Enter your mail provider details below.</CardDescription>
                            </div>
                            <Button variant="outline" onClick={() => setShowTestModal(true)} className="gap-2">
                                <Send size={14} /> Send Test Email
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="mail_driver">Mail Driver</Label>
                                    <Select value={getSettingValue('mail_driver')} onValueChange={(v) => handleUpdateSetting('mail_driver', v)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Driver" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="smtp">SMTP</SelectItem>
                                            <SelectItem value="log">Log (Local Dev)</SelectItem>
                                            <SelectItem value="resend">Resend</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="mail_host">SMTP Host</Label>
                                    <Input id="mail_host" value={getSettingValue('mail_host')} onChange={(e) => handleUpdateSetting('mail_host', e.target.value)} placeholder="smtp.example.com" />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="mail_port">SMTP Port</Label>
                                    <Input id="mail_port" value={getSettingValue('mail_port')} onChange={(e) => handleUpdateSetting('mail_port', e.target.value)} placeholder="587" />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="mail_encryption">Encryption</Label>
                                    <Input id="mail_encryption" value={getSettingValue('mail_encryption')} onChange={(e) => handleUpdateSetting('mail_encryption', e.target.value)} placeholder="tls" />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="mail_username">SMTP Username</Label>
                                    <Input id="mail_username" value={getSettingValue('mail_username')} onChange={(e) => handleUpdateSetting('mail_username', e.target.value)} placeholder="Username" />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="mail_password">SMTP Password</Label>
                                    <Input type="password" id="mail_password" value={getSettingValue('mail_password')} onChange={(e) => handleUpdateSetting('mail_password', e.target.value)} placeholder="Password" />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="mail_from_address">From Address</Label>
                                    <Input id="mail_from_address" value={getSettingValue('mail_from_address')} onChange={(e) => handleUpdateSetting('mail_from_address', e.target.value)} placeholder="hello@example.com" />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="mail_from_name">From Name</Label>
                                    <Input id="mail_from_name" value={getSettingValue('mail_from_name')} onChange={(e) => handleUpdateSetting('mail_from_name', e.target.value)} placeholder="Platform Name" />
                                </div>
                            </div>
                            <div className="flex justify-end pt-4">
                                <Button onClick={handleSaveConfig} disabled={isSavingConfig} className="gap-2">
                                    {isSavingConfig ? "Saving..." : <><Save size={16} /> Save Configuration</>}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Templates Tab */}
                <TabsContent value="templates" className="space-y-6">
                    <div className="grid md:grid-cols-12 gap-6 items-start">
                        {/* Sidebar */}
                        <Card className="md:col-span-4 lg:col-span-3">
                            <CardContent className="p-4 space-y-2">
                                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 block">Select Template</Label>
                                {templates.map(template => (
                                    <Button
                                        key={template.id}
                                        variant={selectedTemplateId === template.id.toString() ? "secondary" : "ghost"}
                                        className="w-full justify-start text-left font-normal"
                                        onClick={() => handleTemplateSelect(template.id.toString())}
                                    >
                                        <FileText className="mr-2 h-4 w-4" />
                                        <div className="truncate">{template.key}</div>
                                    </Button>
                                ))}
                            </CardContent>
                        </Card>

                        {/* Editor */}
                        <Card className="md:col-span-8 lg:col-span-9">
                            {selectedTemplate ? (
                                <CardContent className="p-6 space-y-6">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <CardTitle className="text-lg font-bold">{selectedTemplate.key}</CardTitle>
                                            <CardDescription>Last updated: {new Date(selectedTemplate.updated_at).toLocaleDateString()}</CardDescription>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="grid gap-2">
                                            <Label>Subject Line</Label>
                                            <Input
                                                value={selectedTemplate.subject}
                                                onChange={(e) => handleUpdateTemplate('subject', e.target.value)}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label className="flex justify-between">
                                                <span>HTML Content</span>
                                                <span className="text-xs text-muted-foreground">HTML is supported</span>
                                            </Label>
                                            <Textarea
                                                className="font-mono text-sm min-h-[300px]"
                                                value={selectedTemplate.body_html}
                                                onChange={(e) => handleUpdateTemplate('body_html', e.target.value)}
                                            />
                                        </div>

                                        {selectedTemplate.variables && (
                                            <div className="bg-muted/50 p-4 rounded-lg border text-sm">
                                                <div className="flex items-center gap-2 mb-2 font-medium">
                                                    <Info size={14} /> Available Variables
                                                </div>
                                                <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                                                    {Object.entries(JSON.parse(typeof selectedTemplate.variables === 'string' ? selectedTemplate.variables : JSON.stringify(selectedTemplate.variables))).map(([key, desc]) => (
                                                        <div key={key}><code className="text-primary">{`{{ ${key} }}`}</code> : {String(desc)}</div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-end pt-4 border-t">
                                        <Button onClick={handleSaveTemplate} disabled={isSavingTemplate} className="gap-2">
                                            {isSavingTemplate ? "Saving..." : <><Save size={16} /> Save Template</>}
                                        </Button>
                                    </div>
                                </CardContent>
                            ) : (
                                <div className="h-[400px] flex items-center justify-center text-muted-foreground italic">
                                    Select a template to start editing
                                </div>
                            )}
                        </Card>
                    </div>
                </TabsContent>

                {/* Logs Tab */}
                <TabsContent value="logs" className="space-y-6">
                    <Card>
                        <CardHeader className="pb-3">
                            <div className="flex flex-col md:flex-row gap-4 justify-between">
                                <form onSubmit={handleSearchLogs} className="relative flex-1 max-w-sm">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search recipient or subject..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="pl-8"
                                    />
                                </form>
                                <div className="flex items-center gap-2">
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        onClick={handleResetStuck}
                                        disabled={isResetting}
                                        className="gap-2 text-xs h-9 text-muted-foreground hover:text-amber-500"
                                    >
                                        <AlertCircle className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
                                        Reset Stuck
                                    </Button>
                                    <Button variant="outline" size="icon" onClick={fetchLogs} className="h-9 w-9">
                                        <RefreshCw className={`w-4 h-4 ${logsLoading ? 'animate-spin' : ''}`} />
                                    </Button>
                                    <div className="w-full md:w-[200px]">
                                        <Select value={filterStatus} onValueChange={(val) => { setFilterStatus(val); setPage(1); }}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Status</SelectItem>
                                                <SelectItem value="queued">Queued</SelectItem>
                                                <SelectItem value="sending">Sending</SelectItem>
                                                <SelectItem value="sent">Sent</SelectItem>
                                                <SelectItem value="failed">Failed</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Recipient</TableHead>
                                            <TableHead>Subject</TableHead>
                                            <TableHead>Timestamp</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {logsLoading && logs.length === 0 ? (
                                            [1, 2, 3].map(i => (
                                                <TableRow key={i}>
                                                    <TableCell colSpan={5}>
                                                        <div className="h-10 bg-muted/50 rounded animate-pulse" />
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : logs.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                                    No logs found.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            logs.map((log) => (
                                                <TableRow key={log.id}>
                                                    <TableCell>{getStatusBadge(log.status)}</TableCell>
                                                    <TableCell>{log.recipient}</TableCell>
                                                    <TableCell className="max-w-[200px] truncate" title={log.subject}>
                                                        {log.subject}
                                                    </TableCell>
                                                    <TableCell className="text-muted-foreground whitespace-nowrap">
                                                        {new Date(log.created_at).toLocaleString()}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button variant="ghost" size="icon" onClick={() => setSelectedLog(log)}>
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex items-center justify-end space-x-2 py-4">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                    >
                                        <ChevronLeft className="h-4 w-4 mr-1" />
                                        Previous
                                    </Button>
                                    <span className="text-sm text-muted-foreground px-2">
                                        Page {page} of {totalPages}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                        disabled={page === totalPages}
                                    >
                                        Next
                                        <ChevronRight className="h-4 w-4 ml-1" />
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Log Details Dialog */}
            <Dialog open={!!selectedLog} onOpenChange={(open) => !open && setSelectedLog(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Email Details</DialogTitle>
                        <DialogDescription>
                            Detailed information about the email delivery.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedLog && (
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Status</label>
                                    <div className="mt-1">{getStatusBadge(selectedLog.status)}</div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Sent At</label>
                                    <div className="mt-1 text-sm">{new Date(selectedLog.created_at).toLocaleString()}</div>
                                </div>
                                <div className="col-span-2">
                                    <label className="text-sm font-medium text-muted-foreground">Recipient</label>
                                    <div className="mt-1 p-2 bg-muted rounded font-mono text-sm">{selectedLog.recipient}</div>
                                </div>
                                <div className="col-span-2">
                                    <label className="text-sm font-medium text-muted-foreground">Subject</label>
                                    <div className="mt-1 font-medium">{selectedLog.subject}</div>
                                </div>
                                {selectedLog.error_message && (
                                    <div className="col-span-2">
                                        <label className="text-sm font-medium text-destructive">Error Message</label>
                                        <div className="mt-1 p-3 bg-destructive/10 text-destructive rounded text-sm font-mono whitespace-pre-wrap">
                                            {selectedLog.error_message}
                                        </div>
                                    </div>
                                )}
                                <div className="col-span-2">
                                    <label className="text-sm font-medium text-muted-foreground">Technical Details</label>
                                    <div className="mt-1 text-xs text-muted-foreground">
                                        <p>Message ID: {selectedLog.message_id || 'N/A'}</p>
                                        <p>Template: {selectedLog.template_name || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Test Email Modal */}
            <Dialog open={showTestModal} onOpenChange={setShowTestModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Send Test Email</DialogTitle>
                        <DialogDescription>
                            Send a test email to verify your SMTP configuration.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSendTest} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="test_email">Recipient Email</Label>
                            <Input
                                id="test_email"
                                type="email"
                                required
                                value={testEmail}
                                onChange={(e) => setTestEmail(e.target.value)}
                                placeholder="name@example.com"
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setShowTestModal(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={sendingTest}>
                                {sendingTest ? "Sending..." : "Send Test"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminSettingsLayout>
    );
};

export default AdminEmailSettings;
