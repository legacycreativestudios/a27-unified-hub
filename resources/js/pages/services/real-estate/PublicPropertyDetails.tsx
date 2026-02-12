import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
    MapPin, Bed, Bath, Square, Heart, Share2,
    Calendar, Mail, CheckCircle, ArrowLeft,
    ChevronLeft, ChevronRight, Home, Info
} from "lucide-react";
import { useProperties, Property } from "@/hooks/useProperties";
import { useAuth } from "@/contexts/AuthContext";
import { useSEO, structuredData } from "@/hooks/useSEO";

const PublicPropertyDetails = () => {
    const { identifier } = useParams();
    const navigate = useNavigate();
    const { toast } = useToast();
    const { user } = useAuth();
    const { getProperty, formatPrice, getPropertyTypeLabel, sendInquiry, scheduleViewing, toggleSave } = useProperties();

    const [property, setProperty] = useState<Property | null>(null);
    const [similarProperties, setSimilarProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);
    const [imageIndex, setImageIndex] = useState(0);

    // Dynamic SEO based on loaded property
    useSEO({
        title: property ? `${property.title} — ${getPropertyTypeLabel(property.property_type)}` : 'Property Details',
        description: property
            ? `${property.title} in ${property.city}. ${getPropertyTypeLabel(property.property_type)} ${property.listing_type === 'sale' ? 'for sale' : property.listing_type === 'short_let' ? 'for short let' : 'for rent'}. ${property.bedrooms} beds, ${property.bathrooms} baths.`
            : 'View property details on A27 Global Services.',
        canonicalPath: identifier ? `/real-estate/properties/${identifier}` : undefined,
        ogImage: property?.featured_image ? `/storage/${property.featured_image}` : undefined,
        keywords: property ? [property.property_type, property.city, property.listing_type, 'property', 'real estate'] : undefined,
        structuredData: property ? structuredData.realEstateListing({
            name: property.title,
            description: property.description?.replace(/<[^>]+>/g, '').substring(0, 200) || '',
            price: property.price,
            priceCurrency: 'NGN',
            address: `${property.address}, ${property.city}`,
            image: property.featured_image ? `/storage/${property.featured_image}` : undefined,
        }) : undefined,
    });

    // Form States
    const [viewingDate, setViewingDate] = useState("");
    const [viewingTime, setViewingTime] = useState("");
    const [inquiryMessage, setInquiryMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const fetch = async () => {
            if (!identifier) return;
            setLoading(true);
            const data = await getProperty(identifier);
            if (data) {
                setProperty(data.property);
                setSimilarProperties(data.similar);
                setSaved(data.property.is_saved || false);
            }
            setLoading(false);
        };
        fetch();
    }, [identifier, getProperty]);

    const handleSchedule = async () => {
        if (!user) {
            toast({ title: "Login Required", description: "Please login to schedule a viewing." });
            return;
        }
        if (!viewingDate || !viewingTime) {
            toast({ variant: "destructive", title: "Required", description: "Please select date and time." });
            return;
        }
        setSubmitting(true);
        const res = await scheduleViewing(property!.id, viewingDate, viewingTime);
        if (res.success) {
            toast({ title: "Success", description: "Viewing request sent successfully!" });
        } else {
            toast({ variant: "destructive", title: "Error", description: res.error || "Failed to schedule viewing." });
        }
        setSubmitting(false);
    };

    const handleInquire = async () => {
        if (!user) {
            toast({ title: "Login Required", description: "Please login to inquire about this property." });
            return;
        }
        setSubmitting(true);
        const res = await sendInquiry(property!.id, inquiryMessage || "I am interested in this property.");
        if (res.success) {
            toast({ title: "Success", description: "Inquiry sent to agent." });
            setInquiryMessage("");
        } else {
            toast({
                variant: "destructive",
                title: "Error",
                description: res.error || "Failed to send inquiry."
            });
        }
        setSubmitting(false);
    };

    if (loading) return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />
            <div className="flex-1 pt-32 pb-16 px-4 md:px-8 max-w-7xl mx-auto w-full space-y-8">
                <div className="flex justify-between items-end">
                    <div className="space-y-4 w-1/2">
                        <Skeleton className="h-10 w-3/4" />
                        <Skeleton className="h-6 w-1/2" />
                    </div>
                    <Skeleton className="h-12 w-32" />
                </div>
                <Skeleton className="h-[500px] w-full rounded-2xl" />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        <Skeleton className="h-32 w-full" />
                        <Skeleton className="h-64 w-full" />
                    </div>
                    <Skeleton className="h-96 w-full" />
                </div>
            </div>
            <Footer />
        </div>
    );

    if (!property) return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />
            <div className="flex-1 pt-32 pb-16 px-4 flex items-center justify-center">
                <div className="text-center max-w-md">
                    <div className="bg-secondary p-6 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                        <Home className="w-10 h-10 text-muted-foreground" />
                    </div>
                    <h2 className="text-3xl font-bold mb-4 font-heading">Property Not Found</h2>
                    <p className="text-muted-foreground mb-8">The property you are looking for does not exist or has been removed from our listings.</p>
                    <Button asChild size="lg" className="w-full">
                        <Link to="/real-estate/properties">Browse Available Properties</Link>
                    </Button>
                </div>
            </div>
            <Footer />
        </div>
    );

    const allImages = property.featured_image
        ? [property.featured_image, ...(property.images || [])]
        : (property.images || []);

    return (
        <div className="min-h-screen bg-background flex flex-col selection:bg-primary/20">
            <Navbar />

            <main className="flex-1 pt-28 pb-32 md:pb-16 text-foreground">
                <div className="max-w-7xl mx-auto px-4 md:px-8">

                    {/* Header Controls */}
                    <div className="flex justify-between items-center mb-8">
                        <Link to="/real-estate/properties" className="group flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                            <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                            Back to Explorer
                        </Link>
                        <div className="flex gap-3">
                            <Button variant="outline" size="icon" className="rounded-full">
                                <Share2 size={18} />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className={`rounded-full transition-all ${saved ? "text-red-500 border-red-200 bg-red-50" : ""}`}
                                onClick={async () => {
                                    if (!property) return;
                                    const res = await toggleSave(property.id);
                                    if (res.success) {
                                        setSaved(res.is_saved || false);
                                        toast({
                                            title: res.is_saved ? "Saved" : "Removed",
                                            description: res.is_saved ? "Property added to wishlist" : "Property removed from wishlist"
                                        });
                                    }
                                }}
                            >
                                <Heart size={18} className={saved ? "fill-current" : ""} />
                            </Button>
                        </div>
                    </div>

                    {/* Hero Title Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10"
                    >
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <Badge variant="secondary" className="px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-primary/10 text-primary border-primary/20">
                                    {getPropertyTypeLabel(property.property_type)}
                                </Badge>
                                <Badge variant={property.listing_type === 'sale' ? 'default' : 'secondary'} className="px-3 py-1 text-xs font-semibold uppercase tracking-wider">
                                    {property.listing_type === 'sale' ? 'For Sale' : property.listing_type === 'short_let' ? 'Short Let' : 'For Rent'}
                                </Badge>
                                {property.status !== 'available' && (
                                    <Badge variant="destructive" className="px-3 py-1 text-xs font-semibold uppercase tracking-wider">
                                        {property.status}
                                    </Badge>
                                )}
                            </div>
                            <h1 className="text-4xl md:text-5xl font-bold font-heading tracking-tight leading-tight">
                                {property.title}
                            </h1>
                            <div className="flex items-center text-muted-foreground text-lg">
                                <MapPin size={20} className="mr-2 text-primary/60" />
                                {property.address}, {property.city}
                            </div>
                        </div>
                        <div className="text-left md:text-right space-y-1">
                            <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Listing Price</p>
                            <div className="text-4xl md:text-5xl font-bold text-primary tracking-tighter">
                                {formatPrice(property.price, property.listing_type)}
                            </div>
                        </div>
                    </motion.div>

                    {/* Premium Image Gallery */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="space-y-4 mb-12"
                    >
                        <div className="relative aspect-[16/9] md:aspect-[21/9] rounded-3xl overflow-hidden bg-secondary border border-border">
                            <AnimatePresence mode="wait">
                                <motion.img
                                    key={imageIndex}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.5 }}
                                    src={`/storage/${allImages[imageIndex]}`}
                                    alt={property.title}
                                    className="w-full h-full object-cover"
                                />
                            </AnimatePresence>

                            {/* Navigation Arrows */}
                            {allImages.length > 1 && (
                                <>
                                    <button
                                        onClick={() => setImageIndex(prev => (prev > 0 ? prev - 1 : allImages.length - 1))}
                                        className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/20 hover:bg-black/40 backdrop-blur-md text-white flex items-center justify-center transition-all border border-white/20"
                                    >
                                        <ChevronLeft size={24} />
                                    </button>
                                    <button
                                        onClick={() => setImageIndex(prev => (prev < allImages.length - 1 ? prev + 1 : 0))}
                                        className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/20 hover:bg-black/40 backdrop-blur-md text-white flex items-center justify-center transition-all border border-white/20"
                                    >
                                        <ChevronRight size={24} />
                                    </button>
                                </>
                            )}

                            {/* Image Counter Badge */}
                            <div className="absolute bottom-6 right-6 bg-black/40 backdrop-blur-md text-white px-4 py-2 rounded-full text-xs font-medium border border-white/20">
                                {imageIndex + 1} / {allImages.length} Photos
                            </div>
                        </div>

                        {/* Thumbnails */}
                        {allImages.length > 1 && (
                            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
                                {allImages.map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setImageIndex(idx)}
                                        className={`relative flex-shrink-0 w-32 md:w-44 aspect-[4/3] rounded-2xl overflow-hidden border-2 transition-all ${imageIndex === idx ? "border-primary scale-95" : "border-transparent opacity-60 hover:opacity-100"}`}
                                    >
                                        <img src={`/storage/${img}`} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                        {/* Left Column: Details */}
                        <div className="lg:col-span-8 space-y-12">

                            {/* Key Features Grid */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-8 bg-card border border-border rounded-[2rem] relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl opacity-50" />
                                <div className="space-y-1 relative z-10">
                                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                        <Bed size={18} className="text-primary/60" />
                                        <span className="text-xs font-bold uppercase tracking-widest">Beds</span>
                                    </div>
                                    <p className="text-2xl font-bold font-mono">{property.bedrooms}</p>
                                </div>
                                <div className="space-y-1 relative z-10 border-l border-border pl-6">
                                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                        <Bath size={18} className="text-primary/60" />
                                        <span className="text-xs font-bold uppercase tracking-widest">Baths</span>
                                    </div>
                                    <p className="text-2xl font-bold font-mono">{property.bathrooms}</p>
                                </div>
                                <div className="space-y-1 relative z-10 border-l border-border pl-6">
                                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                        <Square size={18} className="text-primary/60" />
                                        <span className="text-xs font-bold uppercase tracking-widest">Size</span>
                                    </div>
                                    <p className="text-2xl font-bold font-mono">{property.area_sqm || '-'}<span className="text-sm ml-1 opacity-50">m²</span></p>
                                </div>
                                <div className="space-y-1 relative z-10 border-l border-border pl-6">
                                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                        <Info size={18} className="text-primary/60" />
                                        <span className="text-xs font-bold uppercase tracking-widest">Status</span>
                                    </div>
                                    <p className="text-xl font-bold capitalize">{property.status}</p>
                                </div>
                            </div>

                            {/* Description Section */}
                            <section className="space-y-6">
                                <div className="flex items-center gap-4">
                                    <h2 className="text-2xl font-bold font-heading">Luxury Overview</h2>
                                    <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
                                </div>
                                <div className="p-8 bg-card/40 border border-border/50 rounded-[2rem] backdrop-blur-sm">
                                    <div
                                        className="prose dark:prose-invert max-w-none text-lg leading-relaxed text-muted-foreground font-medium opacity-90"
                                        dangerouslySetInnerHTML={{ __html: property.description }}
                                    />
                                </div>
                            </section>

                            {/* Amenities / Features Section */}
                            <section className="space-y-6">
                                <div className="flex items-center gap-4">
                                    <h2 className="text-2xl font-bold font-heading">Refined Amenities</h2>
                                    <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {property.features && property.features.map((feature, idx) => (
                                        <div key={idx} className="flex items-center gap-3 p-4 bg-secondary/20 hover:bg-secondary/40 border border-border/40 rounded-2xl transition-colors group">
                                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all text-primary">
                                                <CheckCircle size={16} />
                                            </div>
                                            <span className="text-sm font-semibold capitalize tracking-wide">{feature.replace(/_/g, ' ')}</span>
                                        </div>
                                    ))}
                                    {property.is_furnished && (
                                        <div className="flex items-center gap-3 p-4 bg-secondary/20 hover:bg-secondary/40 border border-border/40 rounded-2xl transition-colors group">
                                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all text-primary">
                                                <CheckCircle size={16} />
                                            </div>
                                            <span className="text-sm font-semibold tracking-wide">Fully Furnished</span>
                                        </div>
                                    )}
                                    {property.is_serviced && (
                                        <div className="flex items-center gap-3 p-4 bg-secondary/20 hover:bg-secondary/40 border border-border/40 rounded-2xl transition-colors group">
                                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all text-primary">
                                                <CheckCircle size={16} />
                                            </div>
                                            <span className="text-sm font-semibold tracking-wide">Serviced Luxury</span>
                                        </div>
                                    )}
                                </div>
                            </section>
                        </div>

                        {/* Right Column: Interaction Card */}
                        <div className="lg:col-span-4">
                            <div className="sticky top-32 space-y-6">

                                {/* Real Estate Expert Card */}
                                <div id="contact-agent" className="p-8 bg-card border border-border rounded-[2.5rem] relative overflow-hidden group">
                                    {/* Glassmorphism Background Accent */}
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-primary/20 transition-all duration-700" />

                                    <div className="text-center space-y-6 relative z-10">
                                        <div className="bg-primary/10 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4 text-primary group-hover:scale-110 transition-transform duration-500">
                                            <Mail size={40} />
                                        </div>

                                        <div>
                                            <h3 className="text-2xl font-bold font-heading">Direct Inquiry</h3>
                                            <p className="text-sm text-muted-foreground font-medium italic opacity-70">Secured interaction directly with our team</p>
                                        </div>

                                        <div className="space-y-6 pt-6 border-t border-border mt-6">
                                            <div className="grid grid-cols-1 gap-3">
                                                <Dialog>
                                                    <DialogTrigger asChild>
                                                        <Button className="w-full rounded-2xl h-14 text-base font-bold transition-all">
                                                            <Calendar className="mr-3 h-5 w-5" /> Reserve Viewing
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent className="rounded-[2.5rem] p-10 border border-white/10 overflow-hidden bg-card/95 backdrop-blur-xl selection:bg-primary/30">
                                                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -mr-32 -mt-32 blur-3xl" />
                                                        <DialogHeader className="relative z-10">
                                                            <DialogTitle className="text-3xl font-bold font-heading mb-2">Exclusive Viewing</DialogTitle>
                                                            <p className="text-muted-foreground font-medium italic">Select your preferred window for a guided private tour.</p>
                                                        </DialogHeader>
                                                        <div className="space-y-6 py-8 relative z-10">
                                                            {!user ? (
                                                                <div className="space-y-6 text-center py-4">
                                                                    <div className="bg-primary/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto text-primary">
                                                                        <Info size={32} />
                                                                    </div>
                                                                    <p className="text-muted-foreground font-medium">Please sign in to your account to schedule a private tour of this luxury property.</p>
                                                                    <Button className="w-full rounded-2xl h-14 text-base font-bold transition-all" onClick={() => navigate('/login')}>
                                                                        Sign In to Booking
                                                                    </Button>
                                                                </div>
                                                            ) : (
                                                                <>
                                                                    <div className="grid grid-cols-1 gap-6">
                                                                        <div className="space-y-3">
                                                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/70 ml-1">Preferred Date</label>
                                                                            <Input type="date" value={viewingDate} onChange={e => setViewingDate(e.target.value)} className="h-14 rounded-2xl bg-muted/30 border border-white/5 focus:border-primary/50 focus:bg-muted/50 transition-all text-foreground [color-scheme:dark]" />
                                                                        </div>
                                                                        <div className="space-y-3">
                                                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/70 ml-1">Preferred Time</label>
                                                                            <Input type="time" value={viewingTime} onChange={e => setViewingTime(e.target.value)} className="h-14 rounded-2xl bg-muted/30 border border-white/5 focus:border-primary/50 focus:bg-muted/50 transition-all text-foreground [color-scheme:dark]" />
                                                                        </div>
                                                                    </div>
                                                                    <Button className="w-full rounded-2xl h-16 text-lg font-bold transition-all hover:scale-[1.02] active:scale-95" onClick={handleSchedule} disabled={submitting}>
                                                                        {submitting ? "Processing..." : "Secure My Appointment"}
                                                                    </Button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </DialogContent>
                                                </Dialog>

                                                <Textarea
                                                    placeholder="Share your specific interests with the agent..."
                                                    value={inquiryMessage}
                                                    onChange={e => setInquiryMessage(e.target.value)}
                                                    className="resize-none rounded-2xl bg-secondary/30 border-0 p-4 min-h-[120px] focus-visible:ring-primary/40 font-medium"
                                                />

                                                <Button variant="outline" className="w-full rounded-2xl h-14 text-base font-bold border-2 hover:bg-secondary transition-all" onClick={handleInquire} disabled={submitting}>
                                                    <Mail className="mr-3 h-5 w-5" /> Send Priority Inquiry
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Trust Banner */}
                                <div className="p-6 bg-primary/5 border border-primary/20 rounded-3xl flex items-center gap-4 group">
                                    <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center shrink-0">
                                        <CheckCircle size={24} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm tracking-tight group-hover:text-primary transition-colors">Verified for Authenticity</p>
                                        <p className="text-xs text-muted-foreground font-medium">This property has passed our rigorous quality & ownership vetting.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Similar Properties Section */}
                    {similarProperties.length > 0 && (
                        <div className="mt-28 space-y-10">
                            <div className="flex items-end justify-between">
                                <div className="space-y-2">
                                    <h2 className="text-3xl font-bold font-heading tracking-tight">Curation of Excellence</h2>
                                    <p className="text-muted-foreground text-lg">Individually selected for their matching prestige and location.</p>
                                </div>
                                <Button variant="ghost" className="text-primary font-bold hover:bg-primary/5 rounded-xl px-6" asChild>
                                    <Link to="/real-estate/properties">View Full Collection <ChevronRight size={18} className="ml-2" /></Link>
                                </Button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {similarProperties.map((sim) => (
                                    <Link key={sim.id} to={`/real-estate/properties/${sim.slug}`} className="group block">
                                        <motion.div
                                            whileHover={{ y: -10 }}
                                            className="bg-card border border-border rounded-[2.5rem] overflow-hidden transition-all hover:border-primary/50"
                                        >
                                            <div className="relative aspect-[4/3] overflow-hidden">
                                                <img
                                                    src={`/storage/${sim.featured_image || (sim.images && sim.images[0])}`}
                                                    alt={sim.title}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                                                <div className="absolute bottom-6 left-6 right-6 text-white">
                                                    <p className="text-xl font-bold tracking-tight mb-1">{formatPrice(sim.price, sim.listing_type)}</p>
                                                    <p className="text-xs font-bold uppercase tracking-widest opacity-80 line-clamp-1">{sim.title}</p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sticky Mobile Action Bar */}
                <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden p-4 bg-background/80 backdrop-blur-xl border-t border-border flex items-center gap-3 animate-in slide-in-from-bottom duration-500">
                    <div className="flex-1">
                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-0.5">Luxury Living</p>
                        <p className="text-lg font-bold text-primary leading-none">
                            {formatPrice(property.price, property.listing_type)}
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button size="lg" className="rounded-2xl px-6 h-12 font-bold">
                                    Book Now
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-[2rem] p-8 border border-white/10 bg-card/95 backdrop-blur-xl">
                                <DialogHeader>
                                    <DialogTitle className="text-2xl font-bold font-heading">Private Viewing</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    {!user ? (
                                        <div className="space-y-4 text-center">
                                            <p className="text-sm text-muted-foreground font-medium">Schedule a private tour by signing into your account.</p>
                                            <Button className="w-full h-14 rounded-xl text-lg font-bold" onClick={() => navigate('/login')}>
                                                Sign In to Book
                                            </Button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/70 ml-1">Select Date</label>
                                                <Input type="date" value={viewingDate} onChange={e => setViewingDate(e.target.value)} className="h-12 rounded-xl bg-muted/30 border border-white/5 text-foreground [color-scheme:dark]" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/70 ml-1">Select Time</label>
                                                <Input type="time" value={viewingTime} onChange={e => setViewingTime(e.target.value)} className="h-12 rounded-xl bg-muted/30 border border-white/5 text-foreground [color-scheme:dark]" />
                                            </div>
                                            <Button className="w-full h-14 rounded-xl text-lg font-bold mt-4" onClick={handleSchedule} disabled={submitting}>
                                                {submitting ? "Booking..." : "Schedule Tour"}
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </DialogContent>
                        </Dialog>

                        <Button variant="outline" size="icon" className="rounded-2xl w-12 h-12 border-2" onClick={() => {
                            const contactSection = document.getElementById('contact-agent');
                            contactSection?.scrollIntoView({ behavior: 'smooth' });
                        }}>
                            <Mail size={20} />
                        </Button>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default PublicPropertyDetails;
