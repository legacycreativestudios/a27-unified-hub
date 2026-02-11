import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, Loader2, Building2, ChevronLeft, ChevronRight, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useProperties, Property } from "@/hooks/useProperties";
import { toast } from "sonner";
import { PropertyCard } from "./PropertyCard";
import { cn } from "@/lib/utils";

interface PropertyBrowserProps {
    linkPrefix?: string; // e.g. "/dashboard/real-estate/properties" or "/properties"
}

const PropertyBrowser = ({ linkPrefix = "/properties" }: PropertyBrowserProps) => {
    const {
        properties,
        propertyTypes,
        listingTypes,
        isLoading,
        fetchProperties,
        fetchTypes,
        toggleSave,
        formatPrice,
        getPropertyTypeLabel
    } = useProperties();

    const [searchParams, setSearchParams] = useSearchParams();

    const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
    const [listingType, setListingType] = useState<string>(searchParams.get("listing_type") || "");
    const [propertyType, setPropertyType] = useState<string>(searchParams.get("property_type") || "");
    const [minPrice, setMinPrice] = useState<string>(searchParams.get("min_price") || "");
    const [bedrooms, setBedrooms] = useState<string>(searchParams.get("bedrooms") || "");
    const [page, setPage] = useState(parseInt(searchParams.get("page") || "1"));
    const [totalPages, setTotalPages] = useState(1);
    const [layout, setLayout] = useState<'grid' | 'list'>('grid');

    useEffect(() => {
        fetchTypes();
    }, [fetchTypes]);

    // Consolidate filter parameters for use in effects / handlers
    const getFilterParams = () => ({
        search: searchTerm || undefined,
        listing_type: listingType && listingType !== "all" ? listingType : undefined,
        property_type: propertyType && propertyType !== "all" ? propertyType : undefined,
        min_price: minPrice ? parseInt(minPrice) : undefined,
        bedrooms: bedrooms && bedrooms !== "all" ? parseInt(bedrooms) : undefined,
    });

    // Auto-fetch when filters OR page change
    useEffect(() => {
        const fetch = async () => {
            const data = await fetchProperties(getFilterParams(), page);
            if (data) setTotalPages(data.last_page);

            // Update URL
            const params: any = {};
            if (page > 1) params.page = String(page);
            if (searchTerm) params.search = searchTerm;
            if (listingType && listingType !== 'all') params.listing_type = listingType;
            if (propertyType && propertyType !== 'all') params.property_type = propertyType;
            if (bedrooms && bedrooms !== 'all') params.bedrooms = bedrooms;
            if (minPrice) params.min_price = minPrice;
            setSearchParams(params, { replace: true });
        };
        fetch();
    }, [page, listingType, propertyType, bedrooms, searchTerm.length === 0, minPrice, setSearchParams]);

    const handleSearch = () => {
        if (page === 1) {
            const fetch = async () => {
                const data = await fetchProperties(getFilterParams(), 1);
                if (data) setTotalPages(data.last_page);
            };
            fetch();
        } else {
            setPage(1);
        }
    };

    const handleClearFilters = () => {
        setSearchTerm("");
        setListingType("all");
        setPropertyType("all");
        setMinPrice("");
        setBedrooms("");
        if (page === 1) {
            fetchProperties({}, 1);
        } else {
            setPage(1);
        }
    };

    const handleToggleSave = async (_e: React.MouseEvent, id: number) => {
        _e.preventDefault();
        _e.stopPropagation();
        const result = await toggleSave(id);
        if (result.success) {
            toast.success(result.is_saved ? "Property saved" : "Property removed from saved");
        } else {
            toast.error(result.error);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
        >
            {/* Header & Layout Toggle */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="font-heading text-3xl font-bold tracking-tight">Discover Properties</h1>
                    <p className="text-muted-foreground text-base">Find your next perfect space from our curated listings</p>
                </div>

                <div className="flex items-center gap-2 bg-secondary/30 p-1.5 rounded-xl border border-border/50">
                    <Button
                        variant={layout === 'grid' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setLayout('grid')}
                        className={cn(
                            "h-9 px-3 rounded-lg transition-all",
                            layout === 'grid' ? "shadow-md" : "hover:bg-primary/5"
                        )}
                    >
                        <LayoutGrid size={18} className="mr-2" />
                        <span className="text-xs font-bold uppercase tracking-wider">Grid</span>
                    </Button>
                    <Button
                        variant={layout === 'list' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setLayout('list')}
                        className={cn(
                            "h-9 px-3 rounded-lg transition-all",
                            layout === 'list' ? "shadow-md" : "hover:bg-primary/5"
                        )}
                    >
                        <List size={18} className="mr-2" />
                        <span className="text-xs font-bold uppercase tracking-wider">List</span>
                    </Button>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="bg-card border border-border/60 rounded-2xl p-5">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/60" size={20} />
                        <Input
                            placeholder="Search by location, title, or keywords..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            className="pl-11 bg-secondary/40 border-border/40 focus:border-primary/30 h-12 text-base rounded-xl"
                        />
                    </div>

                    <div className="flex flex-wrap md:flex-nowrap gap-3">
                        <Select value={listingType} onValueChange={setListingType}>
                            <SelectTrigger className="w-[140px] bg-secondary/40 border-border/40 h-12 rounded-xl font-medium">
                                <SelectValue placeholder="Listing Type" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-border/60">
                                <SelectItem value="all">All Types</SelectItem>
                                {Object.entries(listingTypes as Record<string, string>).map(([key, label]) => (
                                    <SelectItem key={key} value={key}>{label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={propertyType} onValueChange={setPropertyType}>
                            <SelectTrigger className="w-[180px] bg-secondary/40 border-border/40 h-12 rounded-xl font-medium">
                                <SelectValue placeholder="Property Type" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-border/60">
                                <SelectItem value="all">All Properties</SelectItem>
                                {Object.entries(propertyTypes as Record<string, string>).map(([key, label]) => (
                                    <SelectItem key={key} value={key}>{label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={bedrooms} onValueChange={setBedrooms}>
                            <SelectTrigger className="w-[120px] bg-secondary/40 border-border/40 h-12 rounded-xl font-medium">
                                <SelectValue placeholder="Beds" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-border/60">
                                <SelectItem value="all">Any Beds</SelectItem>
                                {[1, 2, 3, 4, 5, 6].map((num) => (
                                    <SelectItem key={num} value={num.toString()}>{num}+ Beds</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Button onClick={handleSearch} variant="default" className="h-12 px-8 font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all">
                            <Filter size={18} className="mr-2" />
                            Filter Results
                        </Button>
                    </div>
                </div>

                {(listingType && listingType !== 'all' || propertyType && propertyType !== 'all' || bedrooms && bedrooms !== 'all') && (
                    <div className="mt-4 flex items-center gap-3">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                        <span className="text-xs text-muted-foreground font-black uppercase tracking-widest">Active Filters</span>
                        <Button variant="ghost" size="sm" onClick={handleClearFilters} className="h-7 text-xs font-bold hover:bg-destructive/10 hover:text-destructive rounded-lg px-3">
                            Reset Filters
                        </Button>
                    </div>
                )}
            </div>

            {/* Properties List/Grid */}
            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-32 space-y-4">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    >
                        <Loader2 className="w-12 h-12 text-primary" strokeWidth={3} />
                    </motion.div>
                    <p className="text-muted-foreground font-medium animate-pulse">Loading amazing properties...</p>
                </div>
            ) : properties.length > 0 ? (
                <div className={cn(
                    "grid gap-6 md:gap-8",
                    layout === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
                )}>
                    <AnimatePresence mode="popLayout">
                        {properties.map((property: Property) => (
                            <motion.div
                                key={property.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.2 }}
                            >
                                <PropertyCard
                                    property={property}
                                    layout={layout}
                                    linkPrefix={linkPrefix}
                                    onToggleSave={handleToggleSave}
                                    formatPrice={formatPrice}
                                    getPropertyTypeLabel={getPropertyTypeLabel}
                                />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

            ) : (
                <div className="text-center py-20 bg-card border border-border/60 rounded-3xl shadow-sm">
                    <div className="w-20 h-20 bg-secondary/50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Building2 className="w-10 h-10 text-muted-foreground/40" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">No properties matched your search</h3>
                    <p className="text-muted-foreground max-w-xs mx-auto">Try broadening your filters or searching for a different location.</p>
                    <Button variant="outline" className="mt-8 rounded-xl font-bold" onClick={handleClearFilters}>
                        Clear search filters
                    </Button>
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center space-x-3 py-12">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                        disabled={page === 1}
                        className="h-11 w-11 rounded-xl"
                    >
                        <ChevronLeft size={20} />
                    </Button>
                    <div className="flex items-center gap-2 px-4 py-2 bg-secondary/30 rounded-xl border border-border/40">
                        <span className="text-sm font-bold text-primary">{page}</span>
                        <span className="text-sm text-muted-foreground font-medium">of</span>
                        <span className="text-sm font-bold">{totalPages}</span>
                    </div>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={page === totalPages}
                        className="h-11 w-11 rounded-xl"
                    >
                        <ChevronRight size={20} />
                    </Button>
                </div>
            )}
        </motion.div>
    );
};

export default PropertyBrowser;
