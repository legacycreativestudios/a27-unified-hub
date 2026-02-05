import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import JobCard from "@/components/jobs/JobCard";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Loader2, Bookmark, LayoutGrid, List } from "lucide-react";
import { useJobs } from "@/hooks/useJobs";
import { Button } from "@/components/ui/button";

const SavedJobs = () => {
    const { user } = useAuth();
    const { savedJobs, fetchSavedJobs, isLoading } = useJobs();
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    useEffect(() => {
        if (user) {
            fetchSavedJobs();
        }
    }, [user, fetchSavedJobs]);

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Saved Jobs</h1>
                        <p className="text-muted-foreground">Manage your bookmarked opportunities.</p>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="bg-secondary p-1 rounded-lg flex items-center gap-1">
                            <Button
                                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                                size="sm"
                                className={`h-8 w-8 p-0 ${viewMode === 'grid' ? 'bg-white text-primary' : 'text-muted-foreground'}`}
                                onClick={() => setViewMode('grid')}
                            >
                                <LayoutGrid size={16} />
                            </Button>
                            <Button
                                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                                size="sm"
                                className={`h-8 w-8 p-0 ${viewMode === 'list' ? 'bg-white text-primary' : 'text-muted-foreground'}`}
                                onClick={() => setViewMode('list')}
                            >
                                <List size={16} />
                            </Button>
                        </div>
                        <div className="bg-primary/10 p-2 rounded-full hidden md:block">
                            <Bookmark className="w-5 h-5 text-primary" />
                        </div>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                ) : savedJobs.length > 0 ? (
                    <div className={viewMode === 'grid'
                        ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                        : "flex flex-col gap-4"
                    }>
                        {savedJobs.map((job) => (
                            <JobCard key={job.id} job={job} layout={viewMode} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-border">
                        <div className="bg-secondary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Bookmark className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">No Saved Jobs Yet</h3>
                        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                            You haven't bookmarked any jobs. Browse our listings and save interesting roles to apply later.
                        </p>
                        <Link
                            to="/jobs"
                            className="inline-flex items-center justify-center rounded-xl text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8"
                        >
                            Browse Jobs
                        </Link>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default SavedJobs;
