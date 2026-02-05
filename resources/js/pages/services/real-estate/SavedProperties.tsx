import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Link } from "react-router-dom";
import { useProperties } from "@/hooks/useProperties";
import { Loader2, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/real-estate/PropertyCard";
import { toast } from "sonner";

const SavedProperties = () => {
    const {
        toggleSave,
        fetchSavedProperties,
        formatPrice,
        getPropertyTypeLabel
    } = useProperties();
    const [properties, setProperties] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const data = await fetchSavedProperties();
            if (data) {
                setProperties(data.data);
            }
            setLoading(false);
        };
        load();
    }, [fetchSavedProperties]);

    const handleToggleSave = async (_e: React.MouseEvent, id: number) => {
        const result = await toggleSave(id);
        if (result.success) {
            if (!result.is_saved) {
                // If unsaved, remove from current list
                setProperties(prev => prev.filter(p => p.id !== id));
                toast.success("Removed from saved");
            } else {
                toast.success("Property saved");
            }
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Saved Properties</h1>
                        <p className="text-muted-foreground mt-1">Your personal watchlist</p>
                    </div>
                    <Button asChild variant="outline">
                        <Link to="/real-estate/properties">Browse More</Link>
                    </Button>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="text-sm font-medium text-muted-foreground">Loading your favorites...</p>
                    </div>
                ) : properties.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {properties.map((property) => (
                            <PropertyCard
                                key={property.id}
                                property={property}
                                linkPrefix="/real-estate/properties"
                                onToggleSave={handleToggleSave}
                                formatPrice={formatPrice}
                                getPropertyTypeLabel={getPropertyTypeLabel}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-card border-2 border-dashed border-border/50 rounded-3xl flex flex-col items-center gap-6">
                        <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center">
                            <Building2 className="w-10 h-10 text-muted-foreground/30" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-xl font-bold">No saved properties</h3>
                            <p className="text-muted-foreground text-sm max-w-xs mx-auto">Start browsing to find properties you love and save them for later.</p>
                        </div>
                        <Button asChild className="rounded-xl font-bold">
                            <Link to="/real-estate/properties">Browse Properties</Link>
                        </Button>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default SavedProperties;
