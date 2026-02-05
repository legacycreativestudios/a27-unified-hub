import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, Eye, ChevronRight, MapPin, Bed, Bath, Square, Home, Clock, Bolt } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Property } from "@/hooks/useProperties";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface PropertyCardProps {
    property: Property;
    linkPrefix: string;
    layout?: 'grid' | 'list';
    onToggleSave?: (e: React.MouseEvent, id: number) => void;
    formatPrice: (price: number, type: string) => string;
    getPropertyTypeLabel: (type: string) => string;
}

export const PropertyCard = ({
    property,
    linkPrefix,
    layout = 'grid',
    onToggleSave,
    formatPrice,
    getPropertyTypeLabel
}: PropertyCardProps) => {
    const isList = layout === 'list';

    // Helper for Meta Info (Location, Time)
    const MetaInfo = ({ className = "" }: { className?: string }) => (
        <div className={cn(
            "flex items-center gap-2 sm:gap-3 text-[10px] sm:text-xs font-medium",
            className
        )}>
            <div className={cn(
                "flex items-center gap-1",
                !isList ? 'bg-black/40 backdrop-blur-sm px-2 py-1 rounded-md border border-white/10 text-white/90' : 'text-muted-foreground font-bold uppercase tracking-wider opacity-80'
            )}>
                <MapPin size={isList ? 12 : 10} className={isList ? "text-primary/60" : ""} />
                <span className="truncate max-w-[80px] sm:max-w-[150px]">{property.city}</span>
            </div>
            <div className={cn(
                "flex items-center gap-1",
                !isList ? 'bg-black/40 backdrop-blur-sm px-2 py-1 rounded-md border border-white/10 text-white/90' : 'text-muted-foreground font-bold uppercase tracking-wider opacity-80 uppercase'
            )}>
                <Clock size={isList ? 12 : 10} />
                <span className="whitespace-nowrap">
                    {property.created_at ? formatDistanceToNow(new Date(property.created_at), { addSuffix: true }).replace('about ', '') : 'New'}
                </span>
            </div>
        </div>
    );

    return (
        <Link to={`${linkPrefix}/${property.slug}`} className="block h-full">
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: isList ? -1 : -4 }}
                className={cn(
                    "group relative h-full bg-card border border-border/60 hover:border-primary/20 rounded-2xl overflow-hidden flex transition-all duration-300",
                    isList ? "flex-row" : "flex-col"
                )}
            >
                {/* 1. Image Area */}
                <div className={cn(
                    "relative overflow-hidden bg-secondary/30",
                    isList ? "w-24 h-24 sm:w-32 sm:h-auto md:w-56 shrink-0" : "aspect-video w-full"
                )}>
                    {(property.featured_image || (property.images && property.images.length > 0)) ? (
                        <div className="w-full h-full relative">
                            <img
                                src={`/storage/${property.featured_image || property.images?.[0]}`}
                                alt={property.title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className={cn(
                                "absolute inset-0 bg-gradient-to-t opacity-80",
                                isList ? "from-black/20" : "from-black/80 via-black/20 to-black/30"
                            )} />
                        </div>
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900 p-4 text-center">
                            <Home className={cn("text-white/20 mb-1", isList ? "w-8 h-8 md:w-10 md:h-10" : "w-12 h-12")} />
                        </div>
                    )}

                    {/* Meta Info Overlay - Only for Grid View */}
                    {!isList && (
                        <div className="absolute top-3 left-3 right-3 z-10 flex justify-between items-start">
                            <MetaInfo />
                            {property.is_featured && (
                                <Badge className="h-6 bg-amber-500 text-white border-0 font-black text-[10px] px-2 flex items-center gap-1 uppercase tracking-wider shadow-lg shadow-amber-500/20">
                                    <Bolt size={10} className="fill-current" /> Featured
                                </Badge>
                            )}
                        </div>
                    )}

                    {/* Listing Type Badge - Bottom Left Image */}
                    <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 z-10">
                        <Badge className={cn(
                            "border-0 backdrop-blur-md text-white font-black uppercase tracking-wider text-[8px] sm:text-[10px] px-2 sm:px-3 h-4 sm:h-5",
                            property.listing_type === 'sale' ? 'bg-green-500/90 shadow-lg shadow-green-500/20' :
                                property.listing_type === 'short_let' ? 'bg-purple-500/90 shadow-lg shadow-purple-500/20' :
                                    'bg-blue-500/90 shadow-lg shadow-blue-500/20'
                        )}>
                            {property.listing_type === 'sale' ? 'Sale' : property.listing_type === 'short_let' ? 'Short Let' : 'Rent'}
                        </Badge>
                    </div>

                    {/* Save Button Overlay - Only for Grid View */}
                    {!isList && onToggleSave && (
                        <div className="absolute top-3 right-3 z-20">
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onToggleSave(e, property.id);
                                }}
                                className={cn(
                                    "w-9 h-9 rounded-full backdrop-blur-sm flex items-center justify-center transition-all transform hover:scale-110 active:scale-95 border-0",
                                    property.is_saved
                                        ? "bg-primary text-white"
                                        : "bg-white/90 hover:bg-white text-muted-foreground hover:text-pink-500"
                                )}
                            >
                                <Heart size={18} fill={property.is_saved ? "currentColor" : "none"} strokeWidth={property.is_saved ? 0 : 2} />
                            </button>
                        </div>
                    )}

                    {/* Views Count Overlay - Bottom Right */}
                    <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 flex items-center gap-1 text-[8px] sm:text-[10px] font-black bg-black/60 backdrop-blur-md text-white px-2 py-0.5 rounded-full">
                        <Eye size={isList ? 10 : 12} strokeWidth={3} />
                        {property.views_count}
                    </div>
                </div>

                {/* 2. Content Area */}
                <div className={cn(
                    "flex-1 flex flex-col bg-white dark:bg-card",
                    isList ? "p-2 sm:p-3 md:py-3 md:px-5" : "p-4 gap-3"
                )}>
                    <div className="flex-1">
                        {/* List View: Meta Row Top */}
                        {isList && (
                            <div className="flex justify-between items-start mb-0.5 sm:mb-1">
                                <div className="flex flex-wrap items-center gap-2 md:gap-4">
                                    <MetaInfo />
                                    {property.is_featured && (
                                        <Badge className="h-4 sm:h-5 bg-amber-500 text-white border-0 font-black text-[8px] sm:text-[10px] px-1.5 sm:px-2 flex items-center gap-1 uppercase tracking-wider">
                                            <Bolt size={8} className="fill-current" /> <span className="hidden md:inline">Featured</span>
                                        </Badge>
                                    )}
                                </div>
                                {onToggleSave && (
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            onToggleSave(e, property.id);
                                        }}
                                        className={cn(
                                            "w-7 h-7 sm:hidden flex items-center justify-center transition-all transition-colors transform hover:scale-110 active:scale-95",
                                            property.is_saved ? "text-primary" : "text-muted-foreground"
                                        )}
                                    >
                                        <Heart size={16} fill={property.is_saved ? "currentColor" : "none"} strokeWidth={property.is_saved ? 0 : 2} />
                                    </button>
                                )}
                            </div>
                        )}

                        <div className="flex justify-between items-start gap-2 sm:gap-4">
                            <h3 className={cn(
                                "font-bold group-hover:text-primary transition-colors line-clamp-1 sm:line-clamp-2 leading-tight",
                                isList ? "text-[13px] sm:text-base md:text-xl" : "text-base"
                            )}>
                                {property.title}
                            </h3>
                            {isList && (
                                <div className="p-1 sm:p-1.5 rounded-full bg-primary/5 group-hover:bg-primary/10 transition-colors shrink-0 hidden sm:flex">
                                    <ChevronRight className="text-primary" size={isList ? 16 : 18} strokeWidth={3} />
                                </div>
                            )}
                        </div>

                        {/* Price Row */}
                        <p className={cn(
                            "font-black text-primary tracking-tight",
                            isList ? "text-sm sm:text-xl md:text-2xl" : "text-xl"
                        )}>
                            {formatPrice(property.price, property.listing_type)}
                        </p>

                        {/* Description / Excerpt for List View */}
                        {isList && property.description && (
                            <p className="text-sm text-muted-foreground mt-3 hidden md:block leading-relaxed">
                                {(() => {
                                    const plainText = property.description.replace(/<[^>]*>/g, '');
                                    const words = plainText.split(/\s+/);
                                    if (words.length <= 20) return plainText;
                                    return words.slice(0, 20).join(' ') + '...';
                                })()}
                            </p>
                        )}

                        {/* Facilities */}
                        <div className={cn(
                            "flex items-center gap-4 py-3 border-y border-border/40 mt-3",
                            isList ? "md:gap-8" : "justify-between",
                            isList && "border-0 py-0 mt-1 sm:border-y sm:py-3 sm:mt-3"
                        )}>
                            <div className="flex items-center gap-1.5 text-xs font-bold leading-none">
                                <Bed size={isList ? 16 : 14} className="text-primary/70 shrink-0" />
                                <span>{property.bedrooms} <span className="hidden md:inline text-muted-foreground font-medium">Beds</span></span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs font-bold leading-none">
                                <Bath size={isList ? 16 : 14} className="text-primary/70 shrink-0" />
                                <span>{property.bathrooms} <span className="hidden md:inline text-muted-foreground font-medium">Baths</span></span>
                            </div>
                            {property.area_sqm && (
                                <div className="flex items-center gap-1.5 text-xs font-bold leading-none">
                                    <Square size={isList ? 16 : 14} className="text-primary/70 shrink-0" />
                                    <span>{Math.round(property.area_sqm)} <span className="text-muted-foreground font-medium">m²</span></span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer Row */}
                    <div className="flex items-center justify-between pt-3 mt-auto">
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary/80 bg-primary/5 px-2.5 py-1 rounded">
                            {getPropertyTypeLabel(property.property_type)}
                        </span>

                        <div className="flex gap-2">
                            {property.is_furnished && (
                                <span className="text-[9px] font-black uppercase tracking-tighter bg-green-500/5 text-green-600 px-2 py-1 rounded border border-green-500/10">Furnished</span>
                            )}
                            {property.is_serviced && (
                                <span className="text-[9px] font-black uppercase tracking-tighter bg-blue-500/5 text-blue-600 px-2 py-1 rounded border border-blue-500/10">Serviced</span>
                            )}
                            {isList && (
                                <Button size="sm" variant="ghost" className="h-8 md:h-9 px-3 md:px-5 font-bold hover:bg-primary hover:text-white rounded-full transition-all">
                                    View Details
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>
        </Link>
    );
};
