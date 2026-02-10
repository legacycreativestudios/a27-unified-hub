import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
    Building2, MapPin, Calendar,
    Loader2, CheckCircle2,
    Clock, XCircle,
    Users, Search, Filter,
    Sparkles, ArrowUpRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useJobs, JobInvitation } from "@/hooks/useJobs";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

const EmployerInvitations = () => {
    const { fetchInvitations, isLoading } = useJobs();
    const [invitations, setInvitations] = React.useState<JobInvitation[]>([]);
    const [searchQuery, setSearchQuery] = React.useState("");

    const handleRefresh = async () => {
        const data = await fetchInvitations();
        if (data && data.data) {
            setInvitations(data.data);
        }
    };

    useEffect(() => {
        handleRefresh();
    }, [fetchInvitations]);

    const filteredInvitations = invitations.filter(invite =>
        invite.candidate?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        invite.job?.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getStatusBadge = (status: string) => {
        const configs: Record<string, any> = {
            'pending': { variant: 'outline', className: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Pending Response' },
            'accepted': { variant: 'outline', className: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Accepted' },
            'rejected': { variant: 'outline', className: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Declined' },
            'expired': { variant: 'outline', className: 'bg-gray-50 text-gray-700 border-gray-200', label: 'Expired' },
        };
        const config = configs[status] || { variant: 'outline', label: status };
        return (
            <Badge variant={config.variant} className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${config.className}`}>
                {config.label}
            </Badge>
        );
    };

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto space-y-8 p-6 pb-20 font-body">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight flex items-center gap-3 italic font-heading">
                            Sent Invitations
                            <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded-full font-black tracking-widest uppercase not-italic font-body">Beta</span>
                        </h1>
                        <p className="text-muted-foreground font-medium font-body">Track and manage invitations sent to potential candidates</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 bg-muted/30 p-4 rounded-2xl border border-border/50">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                            placeholder="Search by candidate or job title..."
                            className="pl-10 h-10 bg-background border-none shadow-sm rounded-xl focus-visible:ring-primary"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <Button variant="outline" className="h-10 gap-2 rounded-xl bg-background border-none shadow-sm">
                        <Filter size={16} /> Filters
                    </Button>
                </div>

                <Card className="border-none shadow-xl bg-card rounded-3xl overflow-hidden">
                    <CardContent className="p-0">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                <span className="text-sm font-bold text-muted-foreground tracking-widest uppercase animate-pulse">Synchronizing Invitations...</span>
                            </div>
                        ) : filteredInvitations.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-32 text-center px-6">
                                <div className="bg-primary/5 p-6 rounded-3xl mb-6">
                                    <Sparkles className="h-10 w-10 text-primary opacity-40" />
                                </div>
                                <h3 className="text-xl font-black mb-2 tracking-tight font-heading">No invitations found</h3>
                                <p className="text-muted-foreground max-w-sm mb-8 font-medium font-body">
                                    Try adjusting your search or send new invitations to candidates from the Talent Match tab.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader className="bg-muted/30">
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="font-black text-[10px] uppercase tracking-[0.2em] pl-8 py-5">Candidate</TableHead>
                                            <TableHead className="font-black text-[10px] uppercase tracking-[0.2em] py-5">Job Invited For</TableHead>
                                            <TableHead className="font-black text-[10px] uppercase tracking-[0.2em] py-5">Status</TableHead>
                                            <TableHead className="font-black text-[10px] uppercase tracking-[0.2em] py-5">Date Sent</TableHead>
                                            <TableHead className="text-right pr-8 py-5"></TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredInvitations.map((invite) => (
                                            <TableRow key={invite.id} className="group hover:bg-muted/20 transition-all border-b border-border/40">
                                                <TableCell className="pl-8 py-5">
                                                    <div className="flex items-center gap-4">
                                                        <Avatar className="h-10 w-10 border-2 border-primary/10 group-hover:border-primary/30 transition-all shadow-sm">
                                                            <AvatarImage src={invite.candidate?.avatar} />
                                                            <AvatarFallback className="bg-primary/5 text-primary text-[10px] font-black uppercase font-body">
                                                                {invite.candidate?.name.substring(0, 2)}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <p className="font-black text-sm tracking-tight font-heading">{invite.candidate?.name}</p>
                                                            <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest leading-none mt-1 font-body">
                                                                Candidate • Local
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="py-5 font-body">
                                                    <div>
                                                        <p className="font-bold text-sm leading-tight text-foreground/90 group-hover:text-primary transition-colors font-heading">
                                                            {invite.job?.title}
                                                        </p>
                                                        <div className="flex items-center gap-2 mt-1.5 opacity-60">
                                                            <Building2 size={10} />
                                                            <span className="text-[10px] font-black uppercase tracking-widest">{invite.job?.job_type}</span>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="py-5">
                                                    {getStatusBadge(invite.status)}
                                                </TableCell>
                                                <TableCell className="py-5">
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] font-black tracking-widest uppercase opacity-70">
                                                            {format(new Date(invite.created_at), 'MMM d, yyyy')}
                                                        </span>
                                                        <span className="text-[9px] font-bold opacity-40 uppercase tracking-tighter mt-0.5">
                                                            {format(new Date(invite.created_at), 'hh:mm a')}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right pr-8 py-5">
                                                    <Button variant="ghost" size="sm" asChild className="opacity-0 group-hover:opacity-100 transition-all rounded-full h-9 gap-2 font-black text-[9px] uppercase tracking-widest">
                                                        <Link to={`/dashboard/recruitment/employer/candidates/${invite.candidate_id}?job_id=${invite.job_id}`}>
                                                            Audit Profile <ArrowUpRight size={14} />
                                                        </Link>
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
};

export default EmployerInvitations;
