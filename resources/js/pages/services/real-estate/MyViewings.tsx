import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Link } from "react-router-dom";
import { Loader2, Calendar, MapPin, Clock, User as UserIcon, MessageSquare, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { useProperties } from "@/hooks/useProperties";
import { cn } from "@/lib/utils";

const MyViewings = () => {
    const { fetchMyViewings, formatPrice } = useProperties();
    const [viewings, setViewings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const data = await fetchMyViewings();
            if (data) {
                setViewings(data.data);
            }
            setLoading(false);
        };
        load();
    }, [fetchMyViewings]);

    const getStatusBadge = (status: string) => {
        const variants: Record<string, { label: string; className: string }> = {
            'requested': { label: 'Requested', className: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20' },
            'confirmed': { label: 'Confirmed', className: 'bg-green-500/10 text-green-600 border-green-500/20' },
            'rescheduled': { label: 'Rescheduled', className: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
            'completed': { label: 'Completed', className: 'bg-gray-500/10 text-gray-600 border-gray-500/20' },
            'cancelled': { label: 'Cancelled', className: 'bg-red-500/10 text-red-600 border-red-500/20' },
            'no_show': { label: 'No Show', className: 'bg-orange-500/10 text-orange-600 border-orange-500/20' },
        };

        const config = variants[status] || { label: status, className: 'bg-secondary' };

        return (
            <Badge variant="outline" className={cn("px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", config.className)}>
                {config.label}
            </Badge>
        );
    };

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight">Viewing Appointments</h1>
                        <p className="text-muted-foreground mt-1">Manage and track your property tours</p>
                    </div>
                    <Button asChild variant="outline">
                        <Link to="/real-estate/properties">Discover More Properties</Link>
                    </Button>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 space-y-4">
                        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                        <p className="text-sm font-medium text-muted-foreground animate-pulse">Loading appointments...</p>
                    </div>
                ) : viewings.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                        {viewings.map((viewing) => (
                            <Card key={viewing.id} className="overflow-hidden border shadow-sm bg-card hover:shadow-md transition-shadow group rounded-2xl">
                                <div className="relative aspect-[16/10] overflow-hidden">
                                    <img
                                        src={`/storage/${viewing.property.images?.[0] || 'default.jpg'}`}
                                        alt={viewing.property.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                    <div className="absolute top-2 right-2 scale-90 origin-top-right">
                                        {getStatusBadge(viewing.status)}
                                    </div>
                                    <div className="absolute bottom-2 left-3 right-3 text-white">
                                        <p className="text-sm font-bold line-clamp-1 leading-tight">{viewing.property.title}</p>
                                        <div className="flex items-center text-white/70 text-[9px]">
                                            <MapPin size={9} className="mr-1" />
                                            {viewing.property.city}
                                        </div>
                                    </div>
                                </div>
                                <CardContent className="p-3 space-y-3">
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 flex items-center gap-2 p-1.5 rounded-lg bg-muted/40 border border-border/50">
                                            <Calendar size={10} className="text-primary shrink-0" />
                                            <p className="text-[10px] font-bold truncate">
                                                {format(new Date(viewing.confirmed_date || viewing.preferred_date), 'MMM dd')}
                                            </p>
                                        </div>
                                        <div className="flex-1 flex items-center gap-2 p-1.5 rounded-lg bg-muted/40 border border-border/50">
                                            <Clock size={10} className="text-primary shrink-0" />
                                            <p className="text-[10px] font-bold uppercase truncate">
                                                {viewing.confirmed_time || viewing.preferred_time}
                                            </p>
                                        </div>
                                    </div>

                                    {viewing.agent && (
                                        <div className="flex items-center justify-between p-2 rounded-xl bg-primary/5 border border-primary/10">
                                            <div className="flex items-center gap-2 overflow-hidden">
                                                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden shrink-0">
                                                    {viewing.agent.avatar ? (
                                                        <img src={`/storage/${viewing.agent.avatar}`} alt={viewing.agent.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <UserIcon size={12} className="text-primary" />
                                                    )}
                                                </div>
                                                <div className="overflow-hidden">
                                                    <p className="text-[10px] font-bold leading-none truncate">{viewing.agent.name}</p>
                                                </div>
                                            </div>
                                            <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full hover:bg-primary/20 text-primary shrink-0">
                                                <MessageSquare size={12} />
                                            </Button>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between pt-1">
                                        <div className="text-sm font-black text-primary tracking-tight">
                                            {formatPrice(viewing.property.price, viewing.property.listing_type)}
                                        </div>
                                        <Button asChild variant="ghost" className="h-7 px-2 text-[10px] font-bold hover:text-primary rounded-lg group/btn">
                                            <Link to={`/dashboard/real-estate/viewings/${viewing.id}`}>
                                                Booking Details
                                                <ChevronRight size={12} className="ml-1 group-hover/btn:translate-x-0.5 transition-transform" />
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 px-6 bg-card border-2 border-dashed border-border/50 rounded-[2.5rem] max-w-2xl mx-auto shadow-sm">
                        <div className="w-20 h-20 bg-secondary/50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-muted-foreground/30">
                            <Calendar size={40} />
                        </div>
                        <h3 className="text-2xl font-bold font-heading mb-2">No Appointments Yet</h3>
                        <p className="text-muted-foreground font-medium mb-8 max-w-sm mx-auto italic opacity-70">Experience luxury firsthand by scheduling a private tour of any of our exclusive properties.</p>
                        <Button asChild size="lg" className="rounded-xl px-8 font-bold">
                            <Link to="/real-estate/properties">Browse Properties</Link>
                        </Button>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default MyViewings;
