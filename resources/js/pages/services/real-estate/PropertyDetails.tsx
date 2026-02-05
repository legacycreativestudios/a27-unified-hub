import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useParams, Link } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import {
    MapPin, Bed, Bath, Square, Heart, Share2,
    Calendar, Mail, CheckCircle, ArrowLeft
} from "lucide-react";
import { useProperties, Property } from "@/hooks/useProperties";


const PropertyDetails = () => {
    const { identifier } = useParams();
    const navigate = useNavigate();
    const { isAdmin } = useAuth();
    const { toast } = useToast();
    const { getProperty, toggleSave: apiToggleSave, formatPrice, sendInquiry, scheduleViewing } = useProperties();

    const [property, setProperty] = useState<Property | null>(null);
    const [loading, setLoading] = useState(true);
    const [imageIndex, setImageIndex] = useState(0);

    // Form States
    const [viewingDate, setViewingDate] = useState("");
    const [viewingTime, setViewingTime] = useState("");
    const [inquiryMessage, setInquiryMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const fetchProperty = async () => {
            if (!identifier) return;
            setLoading(true);
            const data = await getProperty(identifier);
            if (data) {
                setProperty(data.property);
                setSaved(data.property.is_saved || false);
            }
            setLoading(false);
        };

        fetchProperty();
    }, [identifier, getProperty]);

    const handleScheduleViewing = async () => {
        if (!viewingDate || !viewingTime) {
            toast({ variant: "destructive", title: "Required", description: "Please select date and time." });
            return;
        }
        setSubmitting(true);
        const result = await scheduleViewing(property?.id as number, viewingDate, viewingTime);
        if (result.success) {
            toast({ title: "Success", description: "Viewing request sent successfully!" });
        } else {
            toast({
                variant: "destructive",
                title: "Error",
                description: result.error || "Failed to schedule viewing."
            });
            if (result.action === 'complete_profile') {
                setTimeout(() => navigate("/dashboard/profile"), 2000);
            }
        }
        setSubmitting(false);
    };

    const handleInquire = async () => {
        setSubmitting(true);
        const result = await sendInquiry(
            property?.id as number,
            inquiryMessage || "I am interested in this property."
        );

        if (result.success) {
            toast({ title: "Success", description: "Inquiry sent to agent." });
            setInquiryMessage("");
        } else {
            toast({
                variant: "destructive",
                title: "Error",
                description: result.error || "Failed to send inquiry."
            });
            if (result.action === 'complete_profile') {
                setTimeout(() => navigate("/dashboard/profile"), 2000);
            }
        }
        setSubmitting(false);
    };

    const toggleSave = async () => {
        if (!property) return;
        const result = await apiToggleSave(property.id);
        if (result.success) {
            setSaved(result.is_saved || false);
            toast({
                title: result.is_saved ? "Saved" : "Removed",
                description: result.is_saved ? "Property saved to wishlist." : "Property removed from saved."
            });
        }
    };

    if (loading) return (
        <DashboardLayout>
            <div className="p-6 space-y-4">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-96 w-full rounded-xl" />
                <div className="grid grid-cols-3 gap-4">
                    <Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" />
                </div>
            </div>
        </DashboardLayout>
    );

    if (!property) return <DashboardLayout><div className="p-6">Property not found</div></DashboardLayout>;

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">

                {/* Back Link */}
                <Link to={isAdmin ? "/dashboard/admin/real-estate/properties" : "/dashboard/real-estate/browse"} className="flex items-center text-muted-foreground hover:text-primary transition-colors">
                    <ArrowLeft size={16} className="mr-2" /> Back to listings
                </Link>

                {/* Title Section */}
                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Badge variant={property.listing_type === 'sale' ? 'default' : 'secondary'}>
                                {property.listing_type === 'sale' ? 'For Sale' : 'For Rent'}
                            </Badge>
                            {property.status === 'sold' && <Badge variant="destructive">Sold</Badge>}
                        </div>
                        <h1 className="text-3xl font-bold">{property.title}</h1>
                        <div className="flex items-center text-muted-foreground mt-1 gap-1">
                            <MapPin size={16} />
                            {property.address}, {property.city}, {property.state}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-3xl font-bold text-primary">
                            {formatPrice(Number(property.price), property.listing_type)}
                        </div>
                        <div className="flex gap-2 mt-4 justify-end">
                            <Button variant="outline" size="sm" onClick={toggleSave}>
                                <Heart className={`mr-2 h-4 w-4 ${saved ? "fill-current text-red-500" : ""}`} />
                                {saved ? "Saved" : "Save"}
                            </Button>
                            <Button variant="outline" size="sm">
                                <Share2 className="mr-2 h-4 w-4" /> Share
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Image Gallery */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[400px] md:h-[500px]">
                    <div className="h-full rounded-xl overflow-hidden border border-border bg-secondary">
                        {property.images && property.images.length > 0 ? (
                            <img
                                src={`/storage/${property.images[imageIndex]}`}
                                alt={property.title}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Images</div>
                        )}
                    </div>
                    <div className="hidden md:grid grid-cols-2 gap-4 h-full">
                        {property.images && property.images.slice(1, 5).map((img, idx) => (
                            <div key={idx} className="rounded-xl overflow-hidden border border-border bg-secondary cursor-pointer" onClick={() => setImageIndex(idx + 1)}>
                                <img src={`/storage/${img}`} alt={`View ${idx}`} className="w-full h-full object-cover hover:scale-110 transition-transform" />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Highlights */}
                        <div className="flex justify-between p-6 bg-card border border-border rounded-xl">
                            <div className="text-center">
                                <div className="text-2xl font-bold flex justify-center items-center gap-2">
                                    <Bed className="text-muted-foreground" /> {property.bedrooms}
                                </div>
                                <div className="text-xs uppercase text-muted-foreground mt-1">Bedrooms</div>
                            </div>
                            <div className="text-center border-l border-border pl-8">
                                <div className="text-2xl font-bold flex justify-center items-center gap-2">
                                    <Bath className="text-muted-foreground" /> {property.bathrooms}
                                </div>
                                <div className="text-xs uppercase text-muted-foreground mt-1">Bathrooms</div>
                            </div>
                            <div className="text-center border-l border-border pl-8">
                                <div className="text-2xl font-bold flex justify-center items-center gap-2">
                                    <Square className="text-muted-foreground" /> {property.area_sqm || '-'}
                                </div>
                                <div className="text-xs uppercase text-muted-foreground mt-1">Square Meters</div>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <h2 className="text-xl font-bold mb-4">About this property</h2>
                            <div
                                className="prose dark:prose-invert max-w-none text-muted-foreground"
                                dangerouslySetInnerHTML={{ __html: property.description }}
                            />
                        </div>

                        {/* Features */}
                        <div>
                            <h2 className="text-xl font-bold mb-4">Features & Amenities</h2>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {property.features && property.features.map((feature, idx) => (
                                    <div key={idx} className="flex items-center gap-2 text-sm text-foreground/80">
                                        <CheckCircle size={16} className="text-green-500" />
                                        {feature}
                                    </div>
                                ))}
                                {property.is_furnished && (
                                    <div className="flex items-center gap-2 text-sm text-foreground/80">
                                        <CheckCircle size={16} className="text-green-500" /> Furnished
                                    </div>
                                )}
                                {property.is_serviced && (
                                    <div className="flex items-center gap-2 text-sm text-foreground/80">
                                        <CheckCircle size={16} className="text-green-500" /> Serviced
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar / Interaction */}
                    <div className="space-y-6">
                        <div className="p-6 bg-card border border-border rounded-xl space-y-6 sticky top-6">
                            <h3 className="font-semibold text-lg">Interested?</h3>

                            {/* Agent Info */}
                            {property.agent && (
                                <div className="flex items-center gap-3 pb-4 border-b border-border">
                                    <div className="h-12 w-12 rounded-full overflow-hidden bg-secondary">
                                        <img src={property.agent.avatar || `https://ui-avatars.com/api/?name=${property.agent.name}`} alt={property.agent.name} />
                                    </div>
                                    <div>
                                        <div className="font-medium">{property.agent.name}</div>
                                        <div className="text-sm text-muted-foreground">Listing Agent</div>
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="space-y-3">
                                <Dialog>
                                    <DialogTrigger asChild>
                                        <Button className="w-full h-12 text-base" size="lg">
                                            <Calendar className="mr-2 h-4 w-4" /> Schedule a Viewing
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Schedule Viewing</DialogTitle>
                                        </DialogHeader>
                                        <div className="space-y-4 py-4">
                                            <div style={{ display: 'none' }}>
                                                <input type="text" name="_hp_name" autoComplete="off" tabIndex={-1} />
                                            </div>
                                            <div className="grid grid-cols-1 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Preferred Date</label>
                                                    <Input type="date" value={viewingDate} onChange={e => setViewingDate(e.target.value)} />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Preferred Time</label>
                                                    <Input type="time" value={viewingTime} onChange={e => setViewingTime(e.target.value)} />
                                                </div>
                                            </div>
                                            <Button className="w-full" onClick={handleScheduleViewing} disabled={submitting}>
                                                {submitting ? "Scheduling..." : "Confirm Schedule"}
                                            </Button>
                                        </div>
                                    </DialogContent>
                                </Dialog>

                                <div className="relative text-center py-2">
                                    <span className="bg-card px-2 text-muted-foreground text-xs uppercase">Or send a message</span>
                                    <div className="absolute top-1/2 left-0 w-full h-px bg-border -z-10"></div>
                                </div>

                                <div className="space-y-3">
                                    <Textarea
                                        placeholder="Hello, I am interested in [Property Title]..."
                                        value={inquiryMessage}
                                        onChange={e => setInquiryMessage(e.target.value)}
                                        className="resize-none"
                                        rows={3}
                                    />
                                    <Button variant="secondary" className="w-full" onClick={handleInquire} disabled={submitting}>
                                        <Mail className="mr-2 h-4 w-4" /> Send Inquiry
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </DashboardLayout>
    );
};

export default PropertyDetails;
