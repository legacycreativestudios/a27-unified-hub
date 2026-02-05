import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Link, useNavigate } from "react-router-dom";
import {
    Search, MoreHorizontal,
    Eye, Trash2, Loader2, Calendar, CheckCircle, Clock, UserPlus, Building2
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import axios from "axios";
import { toast } from "sonner";
import { format } from "date-fns";
import { useConfirm } from "@/hooks/useConfirm";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const AdminViewings = () => {
    const navigate = useNavigate();
    const [viewings, setViewings] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const { confirm } = useConfirm();

    // Confirm/Reschedule States
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
    const [selectedViewing, setSelectedViewing] = useState<any>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form values
    const [newDate, setNewDate] = useState("");
    const [newTime, setNewTime] = useState("");
    const [notes, setNotes] = useState("");
    const [agents, setAgents] = useState<any[]>([]);
    const [isAssignAgentOpen, setIsAssignAgentOpen] = useState(false);

    const fetchViewings = async () => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`/admin/real-estate/viewings`, {
                params: {
                    page: currentPage,
                    search: searchTerm
                }
            });
            setViewings(data.data || []);
            setTotalPages(data.last_page || 1);
        } catch (error) {
            console.error("Failed to fetch viewings:", error);
            toast.error("Failed to load viewings");
        } finally {
            setIsLoading(false);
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
        fetchAgents();
    }, []);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchViewings();
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [currentPage, searchTerm]);

    const handleDelete = async (id: number) => {
        const confirmed = await confirm({
            title: "Cancel Viewing",
            description: "Are you sure you want to cancel this viewing?",
            confirmText: "Cancel Viewing",
            variant: "destructive",
        });
        if (!confirmed) return;
        try {
            await axios.delete(`/admin/real-estate/viewings/${id}`);
            toast.success("Viewing cancelled successfully");
            fetchViewings();
        } catch (error) {
            toast.error("Failed to cancel viewing");
        }
    };

    const handleConfirmViewing = async () => {
        if (!selectedViewing || !newDate || !newTime) return;
        setIsSubmitting(true);
        try {
            await axios.put(`/admin/real-estate/viewings/${selectedViewing.id}/confirm`, {
                confirmed_date: newDate,
                confirmed_time: newTime,
            });
            toast.success("Viewing confirmed");
            setIsConfirmOpen(false);
            fetchViewings();
        } catch (error) {
            toast.error("Failed to confirm viewing");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRescheduleViewing = async () => {
        if (!selectedViewing || !newDate || !newTime) return;
        setIsSubmitting(true);
        try {
            await axios.put(`/admin/real-estate/viewings/${selectedViewing.id}/reschedule`, {
                date: newDate,
                time: newTime,
                notes: notes,
            });
            toast.success("Viewing rescheduled");
            setIsRescheduleOpen(false);
            fetchViewings();
        } catch (error) {
            toast.error("Failed to reschedule viewing");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAssignAgent = async (agentId: number) => {
        if (!selectedViewing) return;
        setIsSubmitting(true);
        try {
            await axios.put(`/admin/real-estate/viewings/${selectedViewing.id}/assign-agent`, {
                agent_id: agentId,
            });
            toast.success("Agent assigned successfully");
            setIsAssignAgentOpen(false);
            fetchViewings();
        } catch (error) {
            toast.error("Failed to assign agent");
        } finally {
            setIsSubmitting(false);
        }
    };

    const openConfirmDialog = (viewing: any) => {
        setSelectedViewing(viewing);
        setNewDate(viewing.preferred_date);
        setNewTime(viewing.preferred_time || "");
        setIsConfirmOpen(true);
    };

    const openRescheduleDialog = (viewing: any) => {
        setSelectedViewing(viewing);
        setNewDate(viewing.preferred_date);
        setNewTime(viewing.preferred_time || "");
        setNotes(viewing.agent_notes || "");
        setIsRescheduleOpen(true);
    };

    const openAssignAgentDialog = (viewing: any) => {
        setSelectedViewing(viewing);
        setIsAssignAgentOpen(true);
    };

    return (
        <DashboardLayout>
            <div className="p-6 space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">Upcoming Viewings</h1>
                    <p className="text-muted-foreground">Schedule and manage property viewings</p>
                </div>

                <div className="flex items-center gap-4 bg-card p-4 rounded-lg border shadow-none">
                    <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search viewings..."
                            className="pl-8 bg-background"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Desktop Table View */}
                <div className="bg-card rounded-md border hidden md:block">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Property</TableHead>
                                <TableHead>Client</TableHead>
                                <TableHead>Date & Time</TableHead>
                                <TableHead>Agent</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                                    </TableCell>
                                </TableRow>
                            ) : viewings.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                        No upcoming viewings found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                viewings.map((viewing) => (
                                    <TableRow
                                        key={viewing.id}
                                        className="cursor-pointer hover:bg-muted/50 transition-colors"
                                        onClick={() => navigate(`/dashboard/admin/real-estate/viewings/${viewing.id}`)}
                                    >
                                        <TableCell>
                                            <div className="font-medium">{viewing.property?.title || 'Unknown Property'}</div>
                                            <div className="text-xs text-muted-foreground">{viewing.property?.city}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{viewing.user?.name || 'Guest'}</div>
                                            <div className="text-xs text-muted-foreground">{viewing.user?.profile?.phone}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-0.5">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                                                    <span>{format(new Date(viewing.confirmed_date || viewing.preferred_date), 'MMM d, yyyy')}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground ml-5">
                                                    <Clock className="h-3 w-3" />
                                                    <span>{viewing.confirmed_time || viewing.preferred_time}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                {viewing.agent ? (
                                                    <span className="font-medium text-blue-600">{viewing.agent.name}</span>
                                                ) : (
                                                    <span className="text-muted-foreground italic">Unassigned</span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={viewing.status === 'confirmed' ? 'default' : 'secondary'} className="capitalize">
                                                {viewing.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                        <span className="sr-only">Open menu</span>
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    <DropdownMenuItem onClick={() => openConfirmDialog(viewing)}>
                                                        <CheckCircle className="mr-2 h-4 w-4" /> Confirm
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => openRescheduleDialog(viewing)}>
                                                        <Calendar className="mr-2 h-4 w-4" /> Reschedule
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => openAssignAgentDialog(viewing)}>
                                                        <UserPlus className="mr-2 h-4 w-4" /> Assign Agent
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => navigate(`/dashboard/admin/real-estate/viewings/${viewing.id}`)}>
                                                        <Eye className="mr-2 h-4 w-4" /> View Details
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <Link to={`/dashboard/admin/real-estate/properties/${viewing.property_id}/edit`}>
                                                            <Building2 className="mr-2 h-4 w-4" /> Manage Property
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        className="text-red-600 focus:text-red-600 focus:bg-red-50"
                                                        onClick={() => handleDelete(viewing.id)}
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" /> Cancel
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                    {isLoading ? (
                        <div className="text-center py-8">
                            <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : viewings.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            No upcoming viewings found.
                        </div>
                    ) : (
                        viewings.map((viewing) => (
                            <div key={viewing.id} className="bg-card border rounded-lg p-4 flex flex-col gap-3">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-semibold text-sm line-clamp-1">{viewing.property?.title || 'Unknown Property'}</h4>
                                        <div className="text-xs text-muted-foreground mt-0.5">
                                            Client: <span className="font-medium text-foreground">{viewing.user?.name || 'Guest'}</span>
                                        </div>
                                    </div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-2">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem onClick={() => openConfirmDialog(viewing)}>
                                                <CheckCircle className="mr-2 h-4 w-4" /> Confirm
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => openRescheduleDialog(viewing)}>
                                                <Calendar className="mr-2 h-4 w-4" /> Reschedule
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => openAssignAgentDialog(viewing)}>
                                                <Clock className="mr-2 h-4 w-4" /> Assign Agent
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => navigate(`/dashboard/admin/real-estate/viewings/${viewing.id}`)}>
                                                <Eye className="mr-2 h-4 w-4" /> View Details
                                            </DropdownMenuItem>
                                            <DropdownMenuItem asChild>
                                                <Link to={`/dashboard/admin/real-estate/properties/${viewing.property_id}/edit`}>
                                                    <Building2 className="mr-2 h-4 w-4" /> Manage Property
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                className="text-red-600 focus:text-red-600 focus:bg-red-50"
                                                onClick={() => handleDelete(viewing.id)}
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" /> Cancel
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>

                                <div className="flex flex-col gap-1.5 text-sm">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span>{format(new Date(viewing.confirmed_date || viewing.preferred_date), 'PPP')}</span>
                                    </div>
                                    <div className="flex items-center gap-2 ml-6 text-xs text-muted-foreground bg-secondary/30 w-fit px-2 py-0.5 rounded-md border border-border/40">
                                        <Clock className="h-3 w-3" />
                                        <span>{viewing.confirmed_time || viewing.preferred_time}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 justify-between border-t pt-2 mt-1">
                                    <Badge variant={viewing.status === 'confirmed' ? 'default' : 'secondary'} className="capitalize px-2 py-0.5 text-[10px]">
                                        {viewing.status}
                                    </Badge>
                                    <div className="text-xs text-muted-foreground">
                                        {viewing.property?.city || 'Location N/A'}
                                    </div>
                                </div>

                                {viewing.agent && (
                                    <div className="flex items-center gap-2 text-xs border-t pt-2 mt-1">
                                        <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">
                                            Agent: {viewing.agent.name}
                                        </Badge>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {totalPages > 1 && (
                    <div className="flex justify-center gap-2 mt-4">
                        <Button
                            variant="outline"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        >
                            Next
                        </Button>
                    </div>
                )}

                {/* Confirm Viewing Dialog */}
                <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Confirm Viewing</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Confirmed Date</label>
                                    <Input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Confirmed Time</label>
                                    <Input type="time" value={newTime} onChange={e => setNewTime(e.target.value)} />
                                </div>
                            </div>
                            <Button className="w-full" onClick={handleConfirmViewing} disabled={isSubmitting}>
                                {isSubmitting ? "Confirming..." : "Confirm Viewing"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Reschedule Viewing Dialog */}
                <Dialog open={isRescheduleOpen} onOpenChange={setIsRescheduleOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Reschedule Viewing</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">New Date</label>
                                    <Input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">New Time</label>
                                    <Input type="time" value={newTime} onChange={e => setNewTime(e.target.value)} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Notes for Client</label>
                                <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g. Agent change, specific instructions..." />
                            </div>
                            <Button className="w-full" onClick={handleRescheduleViewing} disabled={isSubmitting}>
                                {isSubmitting ? "Updating..." : "Reschedule Viewing"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Assign Agent Dialog */}
                <Dialog open={isAssignAgentOpen} onOpenChange={setIsAssignAgentOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Assign Agent</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Select Staff Member</label>
                                <div className="grid gap-2 max-h-[300px] overflow-y-auto pr-2">
                                    {agents.length === 0 ? (
                                        <p className="text-sm text-muted-foreground text-center py-4">No staff members found.</p>
                                    ) : (
                                        agents.map(agent => (
                                            <Button
                                                key={agent.id}
                                                variant={selectedViewing?.agent_id === agent.id ? "default" : "outline"}
                                                className="justify-start w-full"
                                                onClick={() => handleAssignAgent(agent.id)}
                                                disabled={isSubmitting}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                                                        {agent.name.charAt(0)}
                                                    </div>
                                                    <div className="flex flex-col items-start">
                                                        <span className="text-sm font-medium">{agent.name}</span>
                                                        <span className="text-xs text-muted-foreground">{agent.email}</span>
                                                    </div>
                                                </div>
                                            </Button>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </DashboardLayout>
    );
};

export default AdminViewings;
