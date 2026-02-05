import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Link } from "react-router-dom";
import { Loader2, MessageSquare, Calendar, ChevronRight, Activity, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useProperties } from "@/hooks/useProperties";

const MyInquiries = () => {
    const { fetchMyInquiries, formatPrice } = useProperties();
    const [inquiries, setInquiries] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const data = await fetchMyInquiries();
            if (data) {
                setInquiries(data.data);
            }
            setLoading(false);
        };
        load();
    }, [fetchMyInquiries]);

    const getStatusBadge = (status: string) => {
        const variants: Record<string, { label: string; className: string }> = {
            'pending': { label: 'Pending', className: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20' },
            'responded': { label: 'Responded', className: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
            'scheduled': { label: 'Scheduled', className: 'bg-purple-500/10 text-purple-600 border-purple-500/20' },
            'closed': { label: 'Closed', className: 'bg-gray-500/10 text-gray-600 border-gray-500/20' }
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
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row md:items-end justify-between gap-4"
                >
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight">My Inquiries</h1>
                        <p className="text-muted-foreground mt-1">Track your property interests and conversations</p>
                    </div>
                </motion.div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 space-y-4">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                        >
                            <Loader2 className="h-10 w-10 text-primary/40" />
                        </motion.div>
                        <p className="text-sm font-medium text-muted-foreground animate-pulse">Retrieving your conversations...</p>
                    </div>
                ) : inquiries.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6">
                        <AnimatePresence>
                            {inquiries.map((inquiry, idx) => (
                                <motion.div
                                    key={inquiry.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                >
                                    <Card className="overflow-hidden border shadow-sm bg-card hover:shadow-md transition-shadow">
                                        <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x border-border/50">
                                            {/* Property Summary Section */}
                                            <div className="md:w-1/3 p-6 bg-muted/20">
                                                {inquiry.property ? (
                                                    <Link to={`/dashboard/real-estate/properties/${inquiry.property.id}`} className="group/item">
                                                        <div className="aspect-video relative rounded-2xl overflow-hidden mb-4 shadow-lg">
                                                            {inquiry.property.images?.[0] ? (
                                                                <img
                                                                    src={`/storage/${inquiry.property.images[0]}`}
                                                                    alt={inquiry.property.title}
                                                                    className="w-full h-full object-cover transition-transform duration-700 group-hover/item:scale-110"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center bg-muted">
                                                                    <MessageSquare size={32} className="text-muted-foreground/30" />
                                                                </div>
                                                            )}
                                                            <div className="absolute top-3 right-3">
                                                                {getStatusBadge(inquiry.status)}
                                                            </div>
                                                        </div>
                                                        <h3 className="font-bold text-lg leading-tight line-clamp-1 group-hover/item:text-primary transition-colors mb-1">
                                                            {inquiry.property.title}
                                                        </h3>
                                                        <div className="flex items-center gap-2 text-primary font-bold text-lg">
                                                            {formatPrice(inquiry.property.price, inquiry.property.listing_type)}
                                                        </div>
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground font-medium mt-2">
                                                            <MapPin size={12} className="text-primary/60" />
                                                            {inquiry.property.city}
                                                        </div>
                                                    </Link>
                                                ) : (
                                                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-8">
                                                        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                                            <Activity size={32} />
                                                        </div>
                                                        <div>
                                                            <Badge variant="outline" className="mb-2 bg-primary/5 text-primary border-primary/20">General Inquiry</Badge>
                                                            <h3 className="font-bold text-lg leading-tight">{inquiry.subject || 'Real Estate Interest'}</h3>
                                                            <p className="text-xs text-muted-foreground mt-1 italic">Not linked to a specific listing</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Conversation Section */}
                                            <div className="md:w-2/3 p-6 flex flex-col justify-between">
                                                <div className="space-y-6">
                                                    <div className="flex justify-between items-start">
                                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
                                                            <Calendar size={12} className="text-primary" />
                                                            Submitted {format(new Date(inquiry.created_at), 'PPP')}
                                                        </div>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" asChild>
                                                            <Link to={`/dashboard/real-estate/properties/${inquiry.property.id}`}>
                                                                <ChevronRight size={18} />
                                                            </Link>
                                                        </Button>
                                                    </div>

                                                    <div className="space-y-4">
                                                        {/* User Message */}
                                                        <div className="space-y-2">
                                                            <p className="text-[10px] font-bold uppercase tracking-widest text-primary/80">Your Message</p>
                                                            <div className="bg-muted/30 border border-border p-4 rounded-xl text-sm italic">
                                                                "{inquiry.message}"
                                                            </div>
                                                        </div>

                                                        {/* Agent Response */}
                                                        {inquiry.response ? (
                                                            <motion.div
                                                                initial={{ opacity: 0, y: 10 }}
                                                                animate={{ opacity: 1, y: 0 }}
                                                                className="space-y-2"
                                                            >
                                                                <p className="text-[10px] font-bold uppercase tracking-widest text-blue-500">Agent Response</p>
                                                                <div className="bg-blue-50/50 dark:bg-blue-500/5 border border-blue-200 dark:border-blue-500/20 p-4 rounded-xl text-sm">
                                                                    <div className="flex items-start gap-3">
                                                                        <div className="mt-0.5 text-blue-500">
                                                                            <MessageSquare size={16} />
                                                                        </div>
                                                                        <p className="font-medium">"{inquiry.response}"</p>
                                                                    </div>
                                                                    <div className="text-[9px] font-bold text-blue-500/60 mt-3 text-right uppercase tracking-tighter">
                                                                        {inquiry.responded_at ? format(new Date(inquiry.responded_at), 'PPP p') : 'Recently'}
                                                                    </div>
                                                                </div>
                                                            </motion.div>
                                                        ) : (
                                                            <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/30 border border-dashed border-border text-muted-foreground/60">
                                                                <Activity size={16} className="animate-pulse" />
                                                                <p className="text-xs font-medium italic">Awaiting response from agent...</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="pt-6 flex justify-end">
                                                    {inquiry.property ? (
                                                        <Button asChild size="sm" className="rounded-xl font-bold bg-primary group/btn shadow-lg shadow-primary/10 hover:shadow-primary/20 transition-all">
                                                            <Link to={`/dashboard/real-estate/properties/${inquiry.property.id}`}>
                                                                View Details
                                                                <ChevronRight size={16} className="ml-2 group-hover/btn:translate-x-1 transition-transform" />
                                                            </Link>
                                                        </Button>
                                                    ) : (
                                                        <div className="text-[10px] font-bold text-muted-foreground italic uppercase tracking-tighter opacity-50">
                                                            Reference: {inquiry.id}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-20 px-6 bg-card border-2 border-dashed border-border/50 rounded-[2.5rem] max-w-2xl mx-auto shadow-sm"
                    >
                        <div className="w-20 h-20 bg-secondary/50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-muted-foreground/30">
                            <MessageSquare size={40} />
                        </div>
                        <h3 className="text-2xl font-bold font-heading mb-2">No Conversations Yet</h3>
                        <p className="text-muted-foreground font-medium mb-8 max-w-sm mx-auto italic opacity-70">
                            Start exploring our curated list of properties and reach out to agents when you find something you love.
                        </p>
                        <Button asChild size="lg" className="rounded-xl px-8 font-bold">
                            <Link to="/real-estate/properties">Browse Properties</Link>
                        </Button>
                    </motion.div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default MyInquiries;

