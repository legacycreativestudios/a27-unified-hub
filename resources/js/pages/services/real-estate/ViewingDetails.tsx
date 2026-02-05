import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
    Loader2, Calendar, MapPin, Clock, User as UserIcon,
    MessageSquare, ChevronLeft, Phone, Mail,
    ShieldCheck, AlertCircle, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { useProperties } from "@/hooks/useProperties";
import { cn } from "@/lib/utils";
import axios from "axios";

const ViewingDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { formatPrice } = useProperties();
    const [viewing, setViewing] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await axios.get(`/properties/viewings/${id}`);
                setViewing(data);
            } catch (err) {
                console.error("Failed to load viewing details", err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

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
                    <p className="text-sm font-medium text-muted-foreground animate-pulse font-heading tracking-widest uppercase">Loading appointment details...</p>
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
                    <h2 className="text-2xl font-bold">Appointment Not Found</h2>
                    <p className="text-muted-foreground">We couldn't find the viewing appointment you're looking for.</p>
                    <Button onClick={() => navigate(-1)} variant="outline" className="rounded-xl px-8">
                        Go Back
                    </Button>
                </div>
            </DashboardLayout>
        );
    }

    const { property, agent } = viewing;

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
                {/* Compact Header */}
                <div className="flex items-center justify-between bg-card/40 p-4 rounded-3xl border border-border/40 backdrop-blur-md">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(-1)}
                        className="rounded-xl h-9 hover:bg-secondary group"
                    >
                        <ChevronLeft size={18} className="mr-1 group-hover:-translate-x-0.5 transition-transform" />
                        Back
                    </Button>
                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 hidden sm:inline">Appointment Status</span>
                        {getStatusBadge(viewing.status)}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content Area */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Property & Key Info Card - Stacked Vertical */}
                        <Card className="overflow-hidden border-border/40 bg-card/30 backdrop-blur-sm shadow-xl rounded-[1.5rem]">
                            <div className="flex flex-col">
                                <div className="relative aspect-[21/9] w-full overflow-hidden border-b border-border/40 group">
                                    <img
                                        src={`/storage/${property.featured_image || property.images?.[0] || 'default.jpg'}`}
                                        alt={property.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                                    <div className="absolute bottom-5 left-6 right-6 text-white flex items-end justify-between gap-4">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Target Property</p>
                                            <h3 className="text-2xl font-black tracking-tight leading-tight line-clamp-1">{property.title}</h3>
                                            <p className="font-bold text-xl text-primary/90">{formatPrice(property.price, property.listing_type)}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-8 space-y-8">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border/40">
                                        <div className="space-y-1">
                                            <div className="flex items-center text-muted-foreground text-xs font-bold uppercase tracking-wider">
                                                <MapPin size={14} className="mr-1.5 text-primary" />
                                                {property.city}, {property.address || 'Location Details'}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-8">
                                            <div className="text-center">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-1">Beds</p>
                                                <p className="text-lg font-black">{property.bedrooms}</p>
                                            </div>
                                            <div className="w-px h-8 bg-border/40" />
                                            <div className="text-center">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-1">Baths</p>
                                                <p className="text-lg font-black">{property.bathrooms}</p>
                                            </div>
                                            <div className="w-px h-8 bg-border/40" />
                                            <div className="text-center">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-1">Area</p>
                                                <p className="text-sm font-black">{property.sqft || 'N/A'} SQFT</p>
                                            </div>
                                        </div>
                                    </div>

                                    <Button asChild className="w-full h-14 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all">
                                        <Link to={`/dashboard/real-estate/properties/${property.id}`}>
                                            Explore Full Property Details
                                            <ArrowRight size={18} className="ml-2" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </Card>

                        {/* Combined Notes Area */}
                        {(viewing.user_notes || viewing.agent_notes) && (
                            <div className="bg-card/20 rounded-[1.5rem] border border-border/40 overflow-hidden divide-y divide-border/40 shadow-sm">
                                {viewing.user_notes && (
                                    <div className="p-5">
                                        <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-2 flex items-center gap-2">
                                            <MessageSquare size={12} className="text-primary" />
                                            Your Request Message
                                        </h3>
                                        <p className="text-sm italic text-muted-foreground leading-relaxed">
                                            "{viewing.user_notes}"
                                        </p>
                                    </div>
                                )}
                                {viewing.agent_notes && (
                                    <div className="p-5 bg-primary/5">
                                        <h3 className="text-[10px] font-black uppercase tracking-widest text-primary/60 mb-2 flex items-center gap-2">
                                            <ShieldCheck size={12} />
                                            Agent Follow-up
                                        </h3>
                                        <p className="text-sm font-medium text-primary/80 leading-relaxed">
                                            {viewing.agent_notes}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Compact Sidebar */}
                    <div className="space-y-6">
                        {/* Schedule Badge Card */}
                        <div className="bg-card/40 p-5 rounded-[1.5rem] border border-border/40 shadow-md space-y-4">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Viewing Schedule</h3>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                        <Calendar size={18} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black tracking-tight">
                                            {format(new Date(viewing.confirmed_date || viewing.preferred_date), 'MMM dd, yyyy')}
                                        </p>
                                        <p className="text-[9px] text-muted-foreground font-bold uppercase">{format(new Date(viewing.confirmed_date || viewing.preferred_date), 'EEEE')}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                        <Clock size={18} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black tracking-tight italic uppercase">
                                            {viewing.confirmed_time || viewing.preferred_time}
                                        </p>
                                        <p className="text-[9px] text-muted-foreground font-bold uppercase">Local Time</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Agent Quick View */}
                        {agent && (
                            <div className="bg-card/40 p-5 rounded-[1.5rem] border border-border/40 shadow-md">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-4">Assigned Agent</h3>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 rounded-xl bg-secondary border border-primary/20 overflow-hidden">
                                        {agent.avatar ? (
                                            <img src={`/storage/${agent.avatar}`} alt={agent.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <UserIcon size={16} className="w-full h-full p-2.5 text-muted-foreground/40" />
                                        )}
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <p className="text-sm font-black truncate">{agent.name}</p>
                                        <p className="text-[9px] text-primary font-bold uppercase">Staff Personnel</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <Button size="sm" variant="outline" className="h-8 rounded-lg text-[10px] font-bold" asChild>
                                        <Link to={`mailto:${agent.email}`}><Mail size={12} className="mr-1.5" /> Email</Link>
                                    </Button>
                                    <Button size="sm" variant="outline" className="h-8 rounded-lg text-[10px] font-bold" asChild>
                                        <Link to={`tel:${agent.profile?.phone}`}><Phone size={12} className="mr-1.5" /> Call</Link>
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* Helper Tip */}
                        <div className="p-4 rounded-xl bg-amber-500/5 border border-dashed border-amber-500/20 text-center">
                            <p className="text-[10px] text-amber-600/70 font-medium leading-relaxed">
                                Please arrive 10 minutes early. Contact your agent for any rescheduling.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default ViewingDetails;
