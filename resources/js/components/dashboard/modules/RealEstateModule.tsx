import { Home, Search, Heart, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { RealEstateModuleData } from "@/hooks/useDashboardData";
import { Button } from "@/components/ui/button";

interface RealEstateModuleProps {
    data: RealEstateModuleData;
}

const RealEstateModule = ({ data }: RealEstateModuleProps) => {
    const isCommercial = data.type === 'commercial';
    const isAdmin = data.type === 'admin';

    return (
        <div className="bg-card border border-border rounded-2xl p-6 relative overflow-hidden group">
            {/* Header */}
            <div className="flex items-start justify-between mb-6 z-10 relative">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-indigo-500/10 text-indigo-500 rounded-xl">
                        <Home size={22} />
                    </div>
                    <div>
                        <h3 className="font-heading font-bold text-lg">Real Estate</h3>
                        <p className="text-sm text-muted-foreground">
                            {isAdmin ? 'Property Management' : (isCommercial ? 'Commercial Properties' : 'Residential')}
                        </p>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-6 z-10 relative">
                {isAdmin ? (
                    <>
                        <div className="bg-secondary/50 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-2 text-indigo-500">
                                <Home size={16} />
                                <span className="text-xs font-bold uppercase">Total Listings</span>
                            </div>
                            <div className="text-2xl font-bold">{data.stats.total_listings || 0}</div>
                        </div>
                        <div className="bg-orange-500/5 rounded-xl p-4 border border-orange-500/10">
                            <div className="flex items-center gap-2 mb-2 text-orange-500">
                                <Eye size={16} />
                                <span className="text-xs font-bold uppercase">Pending</span>
                            </div>
                            <div className="text-2xl font-bold">{data.stats.pending_approvals || 0}</div>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="bg-secondary/50 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-2 text-indigo-500">
                                <Heart size={16} />
                                <span className="text-xs font-bold uppercase">Saved</span>
                            </div>
                            <div className="text-2xl font-bold">{data.stats.saved || 0}</div>
                        </div>
                        <div className="bg-secondary/50 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-2 text-indigo-500">
                                <Eye size={16} />
                                <span className="text-xs font-bold uppercase">Viewings</span>
                            </div>
                            <div className="text-2xl font-bold">{data.stats.viewings || 0}</div>
                        </div>
                    </>
                )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 z-10 relative">
                {isAdmin ? (
                    <Button className="flex-1" variant="outline" asChild>
                        <Link to="/dashboard/admin/real-estate">
                            <Search size={16} className="mr-2" />
                            Manage
                        </Link>
                    </Button>
                ) : (
                    <>
                        <Button className="flex-1" variant="outline" asChild>
                            <Link to="/dashboard/properties">
                                <Search size={16} className="mr-2" />
                                Browse
                            </Link>
                        </Button>
                        <Button variant="ghost" className="flex-1" asChild>
                            <Link to="/dashboard/properties/inquiries">Inquiries</Link>
                        </Button>
                    </>
                )}
            </div>

            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        </div>
    );
};

export default RealEstateModule;
