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

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { useJobs, JobInvitation } from "@/hooks/useJobs";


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
        
            <div className="max-w-6xl mx-auto space-y-8 p-6 pb-20 font-body">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-3">
                            Sent Invitations
                            <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold tracking-wide capitalize">Beta</span>
                        </h1>
                        <p className="text-muted-foreground mt-1 text-lg">Track and manage invitations sent to potential candidates</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                    <div className="relative flex-1 w-full group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50 h-4 w-4 group-focus-within:text-primary transition-colors" />
                        <Input
                            placeholder="Search by candidate or job title..."
                            className="pl-11 h-12 bg-muted/10 border-muted/20 rounded-full focus-visible:ring-1 focus-visible:ring-primary/20 transition-all font-medium text-sm placeholder:text-muted-foreground/40"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <Button variant="outline" className="h-12 px-6 gap-2 rounded-full bg-muted/10 border-muted/20 hover:bg-muted/20 transition-all font-bold text-[11px] uppercase tracking-wider text-muted-foreground hover:text-foreground">
                        <Filter size={14} /> Filters
                    </Button>
                </div>

                <div className="w-full">
                    <div className="p-0">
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
                                                        <div className="flex flex-col">
                                {filteredInvitations.map((invite) => (
                                                                        <div key={invite.id} className="group border-b border-border/40 hover:bg-muted/10 transition-all p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                                        <div className="flex items-start sm:items-center justify-between sm:justify-start gap-3 w-full sm:w-auto flex-1 min-w-0">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <Avatar className="h-10 w-10 border border-primary/10 group-hover:border-primary/30 transition-all shadow-sm shrink-0">
                                                    <AvatarImage src={invite.candidate?.avatar} />
                                                    <AvatarFallback className="bg-primary/5 text-primary text-[10px] font-black uppercase font-body">
                                                        {invite.candidate?.name?.substring(0, 2)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="min-w-0">
                                                    <p className="font-black text-[13px] tracking-tight font-heading truncate">{invite.candidate?.name}</p>
                                                    <div className="flex items-center gap-1.5 mt-0.5 opacity-80">
                                                        <Building2 size={10} className="shrink-0" />
                                                        <p className="font-bold text-[10px] uppercase tracking-wider leading-none text-foreground truncate">
                                                            {invite.job?.title}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            {/* Status Badge on right side for mobile */}
                                            <div className="sm:hidden shrink-0 mt-1">
                                                {getStatusBadge(invite.status)}
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 w-full sm:w-auto shrink-0 mt-1 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-0 border-border/20">
                                            {/* Date sent */}
                                            <div className="flex items-center gap-1.5 opacity-60">
                                                <Calendar size={12} className="sm:hidden shrink-0" />
                                                <span className="text-[10px] font-bold uppercase tracking-widest">
                                                    {format(new Date(invite.created_at), 'MMM d, yyyy')}
                                                </span>
                                            </div>

                                            {/* Status Badge for Desktop */}
                                            <div className="hidden sm:block">
                                                {getStatusBadge(invite.status)}
                                            </div>

                                            {/* Button */}
                                            <Button variant="outline" size="sm" asChild className="h-7 px-3 sm:h-8 sm:px-4 rounded-full text-[10px] font-black uppercase tracking-widest gap-1 border-border/50 group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-all">
                                                <Link to={`/dashboard/recruitment/employer/candidates/${invite.candidate_id}?job_id=${invite.job_id}`}>
                                                    <span className="hidden sm:inline">Audit Profile</span>
                                                    <span className="sm:hidden">Audit</span>
                                                    <ArrowUpRight size={12} />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        
    );
};

export default EmployerInvitations;

