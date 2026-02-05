import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
    Loader2, Calendar, Clock, User as UserIcon,
    MessageSquare, ChevronLeft,
    ShieldCheck, AlertCircle, CheckCircle,
    UserPlus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format } from "date-fns";
import { useProperties } from "@/hooks/useProperties";
import { cn } from "@/lib/utils";
import axios from "axios";
import { toast } from "sonner";

const AdminViewingDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { formatPrice } = useProperties();
    const [viewing, setViewing] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Dialog States
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
    const [isAssignAgentOpen, setIsAssignAgentOpen] = useState(false);

    // Form Values
    const [newDate, setNewDate] = useState("");
    const [newTime, setNewTime] = useState("");
    const [notes, setNotes] = useState("");
    const [agents, setAgents] = useState<any[]>([]);

    const fetchViewingDetails = async () => {
        try {
            const { data } = await axios.get(`/admin/real-estate/viewings/${id}`);
            setViewing(data);
            setNewDate(data.confirmed_date || data.preferred_date);
            setNewTime(data.confirmed_time || data.preferred_time || "");
            setNotes(data.agent_notes || "");
        } catch (err) {
            console.error("Failed to load viewing details", err);
            toast.error("Failed to load appointment details");
        } finally {
            setLoading(false);
        }
    };

    const fetchAgents = async () => {
        try {
            const { data } = await axios.get("/admin/users", {
                params: { role: 'staff', per_page: 100 }
            });
            setAgents(data.data || []);
        } catch (error) {
            console.error("Failed to fetch agents:", error);
        }
    };

    useEffect(() => {
        fetchViewingDetails();
        fetchAgents();
    }, [id]);

    const handleConfirm = async () => {
        if (!newDate || !newTime) return;
        setIsSubmitting(true);
        try {
            await axios.put(`/admin/real-estate/viewings/${id}/confirm`, {
                confirmed_date: newDate,
                confirmed_time: newTime,
            });
            toast.success("Viewing confirmed successfully");
            setIsConfirmOpen(false);
            fetchViewingDetails();
        } catch (error) {
            toast.error("Failed to confirm viewing");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReschedule = async () => {
        if (!newDate || !newTime) return;
        setIsSubmitting(true);
        try {
            await axios.put(`/admin/real-estate/viewings/${id}/reschedule`, {
                date: newDate,
                time: newTime,
                notes: notes,
            });
            toast.success("Viewing rescheduled successfully");
            setIsRescheduleOpen(false);
            fetchViewingDetails();
        } catch (error) {
            toast.error("Failed to reschedule viewing");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAssignAgent = async (agentId: number) => {
        setIsSubmitting(true);
        try {
            await axios.put(`/admin/real-estate/viewings/${id}/assign-agent`, {
                agent_id: agentId,
            });
            toast.success("Agent assigned successfully");
            setIsAssignAgentOpen(false);
            fetchViewingDetails();
        } catch (error) {
            toast.error("Failed to assign agent");
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, { label: string; className: string; icon: any }> = {
            'requested': { label: 'Requested', className: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20', icon: AlertCircle },
            'confirmed': { label: 'Confirmed', className: 'bg-green-500/10 text-green-600 border-green-500/20', icon: ShieldCheck },
            'rescheduled': { label: 'Rescheduled', className: 'bg-blue-500/10 text-blue-600 border-blue-500/20', icon: Clock },
            'completed': { label: 'Completed', className: 'bg-gray-500/10 text-gray-600 border-gray-500/20', icon: ShieldCheck },
            'cancelled': { label: 'Cancelled', className: 'bg-red-500/10 text-red-600 border-red-500/20', icon: AlertCircle },
        };

        const config = variants[status] || { label: status, className: 'bg-secondary', icon: AlertCircle };
        const Icon = config.icon;

        return (
            <Badge variant="outline" className={cn("pl-2 pr-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5", config.className)}>
                <Icon size={12} />
                {config.label}
            </Badge>
        );
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex flex-col items-center justify-center py-32 space-y-4">
                    <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                    <p className="text-sm font-medium text-muted-foreground animate-pulse font-heading tracking-widest uppercase">Fetching booking records...</p>
                </div>
            </DashboardLayout>
        );
    }

    if (!viewing) {
        return (
            <DashboardLayout>
                <div className="max-w-3xl mx-auto py-20 text-center space-y-6">
                    <div className="w-20 h-20 bg-destructive/10 rounded-3xl flex items-center justify-center mx-auto text-destructive">
                        <AlertCircle size={40} />
                    </div>
                    <h2 className="text-2xl font-bold font-heading">Booking Record Not Found</h2>
                    <p className="text-muted-foreground">The requested appointment record does not exist or has been removed.</p>
                    <Button onClick={() => navigate(-1)} variant="outline" className="rounded-xl px-8">
                        Back to List
                    </Button>
                </div>
            </DashboardLayout>
        );
    }

    const { property, user, agent } = viewing;

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
                {/* Simplified Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card/40 p-4 rounded-3xl border border-border/40 backdrop-blur-md">
                    <div className="flex items-center gap-3">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate(-1)}
                            className="rounded-xl h-10 w-10 hover:bg-secondary"
                        >
                            <ChevronLeft size={20} />
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl font-black tracking-tight font-heading">Booking Record</h1>
                                {getStatusBadge(viewing.status)}
                            </div>
                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">ID: #{viewing.id.toString().padStart(5, '0')}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                        <Button onClick={() => setIsConfirmOpen(true)} size="sm" className="rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold h-9">
                            <CheckCircle size={14} className="mr-1.5" /> Confirm
                        </Button>
                        <Button onClick={() => setIsRescheduleOpen(true)} size="sm" variant="outline" className="rounded-lg font-bold h-9">
                            <Calendar size={14} className="mr-1.5" /> Reschedule
                        </Button>
                        <Button onClick={() => setIsAssignAgentOpen(true)} size="sm" variant="outline" className="rounded-lg font-bold h-9">
                            <UserPlus size={14} className="mr-1.5" /> Assign
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Key Info Card - Combined Vertical */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="border border-border/40 bg-card/30 backdrop-blur-sm rounded-[1.5rem] overflow-hidden shadow-none">
                            <CardContent className="p-0">
                                <div className="flex flex-col">
                                    {/* Property Quick View - Top Stack */}
                                    <div className="relative aspect-[21/9] w-full overflow-hidden border-b border-border/40 group">
                                        <img
                                            src={`/storage/${property?.featured_image || property?.images?.[0] || 'default.jpg'}`}
                                            alt={property?.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                                        <div className="absolute bottom-5 left-6 right-6 text-white flex items-end justify-between">
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Target Property</p>
                                                <h3 className="text-2xl font-black tracking-tight leading-tight line-clamp-1">{property?.title}</h3>
                                                <p className="font-bold text-xl text-primary/90">{formatPrice(property?.price, property?.listing_type)}</p>
                                            </div>
                                            <Button asChild size="sm" variant="secondary" className="h-9 rounded-xl font-bold text-[10px] uppercase tracking-wider backdrop-blur-md bg-white/10 hover:bg-white/20 text-white border-none mb-1">
                                                <Link to={`/dashboard/admin/real-estate/properties/${property?.id}/edit`}>Edit Listing</Link>
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Client & Schedule - Bottom Stack */}
                                    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                                        <div className="space-y-5">
                                            <div>
                                                <h3 className="text-[10px] font-black uppercase tracking-widest text-primary mb-3">Customer Information</h3>
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-black text-primary text-lg">
                                                        {user?.name?.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="text-lg font-black tracking-tight leading-none mb-1">{user?.name}</p>
                                                        <p className="text-xs text-muted-foreground font-medium">{user?.email}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-6 pt-1">
                                                <div className="space-y-1.5">
                                                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Phone Number</p>
                                                    <p className="text-sm font-bold tracking-tight">{user?.profile?.phone || 'Not provided'}</p>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Appointment</p>
                                                    <p className="text-sm font-bold tracking-tight">{format(new Date(viewing.confirmed_date || viewing.preferred_date), 'MMM dd')} @ {viewing.confirmed_time || viewing.preferred_time}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-3">
                                            <Button asChild variant="secondary" className="h-12 rounded-2xl font-black text-xs uppercase tracking-widest bg-secondary/80 hover:bg-secondary border border-border/40 shadow-none">
                                                <Link to={`/dashboard/admin/users/${user?.id}`}>View Full Profile</Link>
                                            </Button>
                                            <p className="text-[10px] text-center text-muted-foreground font-medium italic">Click to view customer history & inquiries</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Combined Correspondence - Lighter Design */}
                        <div className="bg-card/20 rounded-[1.5rem] border border-border/40 overflow-hidden divide-y divide-border/40">
                            <div className="p-5">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-3 flex items-center gap-2">
                                    <MessageSquare size={12} className="text-primary" />
                                    Client Message
                                </h3>
                                <p className="text-sm italic text-muted-foreground leading-relaxed">
                                    {viewing.user_notes ? `"${viewing.user_notes}"` : "No message provided."}
                                </p>
                            </div>
                            <div className="p-5 bg-primary/5">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-primary/60 mb-3 flex items-center gap-2">
                                    <ShieldCheck size={12} />
                                    Internal Admin Notes
                                </h3>
                                <p className="text-sm font-medium text-primary/80 leading-relaxed">
                                    {viewing.agent_notes || "No internal notes yet."}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar - Compact Agent & Helper */}
                    <div className="space-y-6">
                        {/* Agent Card - More Minimalist */}
                        <Card className="border border-border/40 bg-card/40 rounded-[1.5rem] overflow-hidden shadow-none">
                            <CardContent className="p-5">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-4">Assigned Personnel</h3>
                                {agent ? (
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-2xl bg-secondary border border-primary/20 overflow-hidden shadow-none">
                                            {agent.avatar ? (
                                                <img src={`/storage/${agent.avatar}`} alt={agent.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <UserIcon size={20} className="w-full h-full p-3 text-muted-foreground/40" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-black truncate">{agent.name}</p>
                                            <p className="text-[10px] font-bold text-primary uppercase tracking-tight italic">Relationship Manager</p>
                                        </div>
                                        <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg" onClick={() => setIsAssignAgentOpen(true)}>
                                            <ShieldCheck size={16} className="text-primary" />
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                                        <p className="text-[11px] font-bold text-amber-600/80">No agent assigned yet</p>
                                        <Button onClick={() => setIsAssignAgentOpen(true)} size="sm" className="h-7 rounded-lg text-[10px] px-2 font-black uppercase bg-amber-500 hover:bg-amber-600">Assign</Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Quick Tips / Notes */}
                        <div className="p-5 rounded-[1.5rem] bg-secondary/20 border border-dashed border-border/60">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-2">Management Note</h3>
                            <p className="text-[11px] text-muted-foreground/80 leading-relaxed font-medium">
                                Confirmations trigger an automated email to the client. Rescheduling requires manual review of available property slots.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Simplified Dialogs - Same as before but with better rounded corners */}
                <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
                    <DialogContent className="rounded-[2rem] overflow-hidden border border-border/40 bg-background shadow-none">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight">Confirm Viewing</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-1">Confirmed Date</label>
                                    <Input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} className="rounded-xl h-12 bg-secondary/50 border-border/60" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-1">Confirmed Time</label>
                                    <Input type="time" value={newTime} onChange={e => setNewTime(e.target.value)} className="rounded-xl h-12 bg-secondary/50 border-border/60" />
                                </div>
                            </div>
                            <Button className="w-full h-14 rounded-2xl font-black text-lg bg-green-600 hover:bg-green-700 text-white transition-all border-b-4 border-green-800 active:border-b-0 active:translate-y-1 shadow-none" onClick={handleConfirm} disabled={isSubmitting}>
                                {isSubmitting ? "Processing..." : "Confirm Appointment"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

                <Dialog open={isRescheduleOpen} onOpenChange={setIsRescheduleOpen}>
                    <DialogContent className="rounded-[2rem] overflow-hidden border border-border/40 bg-background shadow-none">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight text-blue-600">Reschedule Tour</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-1">New Proposed Date</label>
                                    <Input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} className="rounded-xl h-12 bg-secondary/50 border-border/60" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-1">New Proposed Time</label>
                                    <Input type="time" value={newTime} onChange={e => setNewTime(e.target.value)} className="rounded-xl h-12 bg-secondary/50 border-border/60" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-1">Message for Client</label>
                                <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Reason for rescheduling or instructions..." className="rounded-xl h-12 bg-secondary/50 border-border/60" />
                            </div>
                            <Button className="w-full h-14 rounded-2xl font-black text-lg bg-blue-600 hover:bg-blue-700 text-white transition-all border-b-4 border-blue-800 active:border-b-0 active:translate-y-1 shadow-none" onClick={handleReschedule} disabled={isSubmitting}>
                                {isSubmitting ? "Updating..." : "Send Reschedule Request"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

                <Dialog open={isAssignAgentOpen} onOpenChange={setIsAssignAgentOpen}>
                    <DialogContent className="rounded-[2.5rem] overflow-hidden border border-border/40 bg-background shadow-none">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-black font-heading tracking-tight">Assign Staff Member</DialogTitle>
                        </DialogHeader>
                        <div className="py-4">
                            <div className="grid gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {agents.length === 0 ? (
                                    <div className="py-12 text-center space-y-3">
                                        <UserIcon size={40} className="mx-auto text-muted-foreground/20" />
                                        <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest">No staff personnel found</p>
                                    </div>
                                ) : (
                                    agents.map(person => (
                                        <Button
                                            key={person.id}
                                            variant={viewing?.agent_id === person.id ? "default" : "secondary"}
                                            className={cn(
                                                "h-16 justify-start px-4 rounded-2xl border border-transparent hover:border-primary/20 transition-all shadow-none",
                                                viewing?.agent_id === person.id && "bg-primary text-primary-foreground"
                                            )}
                                            onClick={() => handleAssignAgent(person.id)}
                                            disabled={isSubmitting}
                                        >
                                            <div className="flex items-center gap-3 w-full">
                                                <div className={cn(
                                                    "w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs",
                                                    viewing?.agent_id === person.id ? "bg-white/20" : "bg-primary/10 text-primary"
                                                )}>
                                                    {person.name.charAt(0)}
                                                </div>
                                                <div className="flex flex-col items-start overflow-hidden">
                                                    <span className="text-sm font-black tracking-tight">{person.name}</span>
                                                    <span className={cn(
                                                        "text-[10px] font-medium truncate w-full opacity-60",
                                                        viewing?.agent_id === person.id ? "text-white/80" : "text-muted-foreground"
                                                    )}>{person.email}</span>
                                                </div>
                                                {viewing?.agent_id === person.id && <ShieldCheck size={18} className="ml-auto" />}
                                            </div>
                                        </Button>
                                    ))
                                )}
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </DashboardLayout>
    );
};

export default AdminViewingDetails;
