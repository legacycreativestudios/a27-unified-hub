import { Button } from "@/components/ui/button";
import { CleaningModuleData } from "@/hooks/useDashboardData";
import { Sparkles, Calendar, Clock, Plus, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

interface Props {
    data: CleaningModuleData;
}

const CleaningModule = ({ data }: Props) => {
    const isAdmin = data.type === 'admin';
    const isCorporate = data.type === 'corporate';

    return (
        <div className="p-6 rounded-2xl border border-border bg-card relative overflow-hidden group">
            <div className="flex items-center justify-between mb-6 z-10 relative">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-500">
                        <Sparkles size={20} />
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg">Cleaning</h3>
                        <p className="text-sm text-muted-foreground">
                            {isAdmin ? 'Service Overview' : 'Bookings & Contracts'}
                        </p>
                    </div>
                </div>
                {!isAdmin && (
                    <Button variant="outline" size="sm" asChild>
                        <Link to="/dashboard/cleaning" className="flex items-center gap-2">
                            <Plus size={16} />
                            Book Now
                        </Link>
                    </Button>
                )}
                {isAdmin && (
                    <Button variant="outline" size="sm" asChild>
                        <Link to="/dashboard/admin/cleaning" className="flex items-center gap-2">
                            <ShieldCheck size={16} />
                            Start Review
                        </Link>
                    </Button>
                )}
            </div>

            {isAdmin ? (
                <div className="grid grid-cols-2 gap-4 mb-6 z-10 relative">
                    <div className="p-4 rounded-xl bg-secondary border border-border">
                        <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                            <Calendar size={16} />
                            <span className="text-sm font-medium">Active Bookings</span>
                        </div>
                        <div className="text-xl font-bold text-foreground">
                            {data.stats?.active_bookings || 0}
                        </div>
                    </div>
                    <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10">
                        <div className="flex items-center gap-2 mb-2 text-orange-600">
                            <Clock size={16} />
                            <span className="text-sm font-medium">Pending</span>
                        </div>
                        <div className="text-xl font-bold">
                            {data.stats?.pending_requests || 0}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-4 mb-6 z-10 relative">
                    {data.upcoming ? (
                        <div className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 border border-border">
                            <div className="p-3 rounded-lg bg-background border border-border text-center min-w-[60px]">
                                <div className="text-xs text-muted-foreground font-medium uppercase">
                                    {data.upcoming.date.split(' ')[0]}
                                </div>
                                <div className="text-lg font-bold">
                                    {data.upcoming.date.split(' ')[1].replace(',', '')}
                                </div>
                            </div>
                            <div>
                                <div className="font-medium text-foreground">Upcoming Session</div>
                                <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                    <Clock size={14} />
                                    {data.upcoming.time} • {isCorporate ? 'Office' : 'Home'}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="p-8 text-center rounded-xl bg-secondary/20 border border-dashed border-border">
                            <p className="text-muted-foreground text-sm">No upcoming bookings</p>
                        </div>
                    )}
                </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 z-10 relative">
                {!isAdmin && (
                    <>
                        <Button className="flex-1" variant="outline" asChild>
                            <Link to="/dashboard/cleaning">
                                <Plus size={16} className="mr-2" />
                                Book New
                            </Link>
                        </Button>
                        {data.upcoming && (
                            <Button variant="ghost" className="flex-1" asChild>
                                <Link to="/dashboard/cleaning/bookings">View Details</Link>
                            </Button>
                        )}
                    </>
                )}
                {isAdmin && (
                    <Button className="flex-1" variant="outline" asChild>
                        <Link to="/dashboard/admin/cleaning">
                            <Calendar size={16} className="mr-2" />
                            Manage Calendar
                        </Link>
                    </Button>
                )}
            </div>

            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        </div>
    );
};

export default CleaningModule;
