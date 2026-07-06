import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { MapPin, Clock, Building2, Bolt, Bookmark } from "lucide-react";
import { formatSalary, useJobs } from "@/hooks/useJobs";
import { Job } from "@/hooks/useJobs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { useState, useEffect } from "react";
import axios from "axios";
import { useToast } from "@/components/ui/use-toast";

interface JobCardProps {
    job: Job;
    layout?: 'grid' | 'list';
}

const JobCard = ({ job, layout = 'grid' }: JobCardProps) => {
    const { user, isLoading: authLoading } = useAuth();
    const { prefetchJobData } = useJobs();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(false);
    const isClosed = job.status === 'closed';

    useEffect(() => {
        if (user) {
            axios.get(`/jobs/${job.id}/check-saved`)
                .then(res => setSaved(res.data.saved))
                .catch(err => console.error(err));
        }
    }, [user, job.id]);

    const handlePrefetch = () => {
        prefetchJobData(job.slug || job.id);
    };

    // Determine image to show
    const imageUrl = job.featured_image_url
        ? job.featured_image_url
        : (job.employer?.avatar ? `/storage/${job.employer.avatar.replace(/^\/?storage\//, '')}` : null);

    const hasImage = !!imageUrl;

    const handleSave = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (authLoading) return; // Wait until auth is determined

        if (!user) {
            toast({
                title: "Login Required",
                description: "You must be logged in to save jobs.",
                action: (
                    <Button variant="outline" size="sm" onClick={() => navigate('/login')}>
                        Login
                    </Button>
                ),
            });
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(`/jobs/${job.id}/save`);
            setSaved(response.data.saved);
            toast({
                title: response.data.saved ? "Job Saved" : "Job Removed",
                description: response.data.message,
            });
        } catch (error: any) {
            console.error("Save error", error);
            // Check for 401 specifically
            if (error.response && error.response.status === 401) {
                toast({
                    title: "Session Expired",
                    description: "Please login again to save jobs.",
                    variant: "destructive",
                    action: (
                        <Button variant="outline" size="sm" onClick={() => navigate('/login')}>
                            Login
                        </Button>
                    ),
                });
            } else {
                toast({
                    title: "Error",
                    description: "Could not save job. Please try again.",
                    variant: "destructive",
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const isList = layout === 'list';

    // Helper for Meta Info (Location)
    const MetaInfo = ({ className = "" }: { className?: string }) => (
        <div className={`flex items-center gap-3 text-xs font-medium ${className}`}>
            <div className={`flex items-center gap-1 ${!isList ? 'bg-black/40 backdrop-blur-sm px-2 py-1 rounded-md border border-white/10 text-white/90' : 'text-muted-foreground'}`}>
                <MapPin size={isList ? 14 : 10} />
                <span className="truncate max-w-[150px]">{job.city}</span>
            </div>
        </div>
    );

    return (
        <Link 
            to={`/jobs/${job.slug || job.id}`} 
            className="block h-full"
            onMouseEnter={handlePrefetch}
        >
            <motion.div
                whileHover={isClosed ? {} : { y: isList ? -2 : -4 }}
                className={`group relative h-full bg-card border border-border/60 hover:border-primary/20 rounded-2xl overflow-hidden flex ${isList ? 'flex-row' : 'flex-col'} transition-all duration-300 ${isClosed ? 'opacity-65 grayscale-[20%]' : ''}`}
            >
                {/* 1. Image Area */}
                <div className={`relative overflow-hidden bg-secondary/30 ${isList ? 'w-28 md:w-56 h-auto shrink-0 min-h-[8rem]' : 'h-44 w-full'}`}>
                    {hasImage ? (
                        <div className="w-full h-full relative">
                            <img
                                src={imageUrl}
                                alt={job.title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className={`absolute inset-0 bg-gradient-to-t ${isList ? 'from-black/10' : 'from-black/80 via-black/20 to-black/30'} opacity-80`} />
                        </div>
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900 p-4 text-center">
                            <Building2 className={`text-white/20 mb-1 ${isList ? 'w-6 h-6 md:w-8 md:h-8' : 'w-10 h-10'}`} />
                        </div>
                    )}

                    {/* Meta Info Overlay - Only for Grid View */}
                    {!isList && (
                        <div className="absolute top-3 left-3 right-3 z-10 flex justify-between items-start">
                            <MetaInfo />
                            {!isClosed && job.is_featured && (
                                <Badge variant="secondary" className="h-6 bg-gold text-white border-0 font-bold text-[10px] px-2 flex items-center gap-1">
                                    <Bolt size={10} className="fill-current" /> Featured
                                </Badge>
                            )}
                        </div>
                    )}

                    {/* Job Type Badge - Bottom Left Image (Always shown on image for consistency, or move for list?) 
                        Let's keep it on image for list view too, but bottom left.
                    */}
                    <div className="absolute bottom-3 left-3 z-10">
                        <Badge className={`border-0 backdrop-blur-md ${job.job_type === 'full-time' ? 'bg-green-500/90' :
                            job.job_type === 'part-time' ? 'bg-blue-500/90' :
                                'bg-primary/90'
                            } text-white`}>
                            {job.job_type?.replace('-', ' ') || 'Unspecified'}
                        </Badge>
                    </div>

                    {/* Bookmark Wrapper - Grid: Top Right (or Bottom Right). List: Top Right of Card?
                         Let's keep it overlay for Grid, but for List maybe move it to content area top right?
                         For now, keep it simple on image for both to avoid layout complexity.
                     */}
                    <div className="absolute top-3 right-3 z-20">
                        <Button
                            size="icon"
                            variant="secondary"
                            className={`h-8 w-8 rounded-full border-0 ${saved ? 'bg-primary text-white hover:bg-primary/90' : 'bg-white/90 backdrop-blur hover:bg-white text-muted-foreground'}`}
                            onClick={handleSave}
                            disabled={loading || authLoading}
                        >
                            <Bookmark size={14} className={saved ? "fill-current" : ""} />
                        </Button>
                    </div>
                </div>

                {/* 2. Content Area */}
                <div className={`flex-1 flex flex-col justify-between bg-white dark:bg-card ${isList ? 'p-3 md:py-3 md:px-5' : 'p-4 gap-1'}`}>
                    <div>
                        {/* List View: Meta Row Top */}
                        {isList && (
                            <div className="flex justify-between items-start mb-1">
                                <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                    <MetaInfo />
                                    {job.is_featured && (
                                        <Badge variant="secondary" className="h-5 bg-gold text-white border-0 font-bold text-[10px] px-1.5 md:px-2 flex items-center gap-1">
                                            <Bolt size={10} className="fill-current" /> <span className="hidden md:inline">Featured</span>
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="flex justify-between items-start gap-2">
                            <h3 className={`font-bold group-hover:text-primary transition-colors line-clamp-2 ${isList ? 'text-base md:text-xl leading-tight' : 'text-base leading-tight'}`} title={job.title}>
                                {job.title}
                            </h3>
                        </div>

                        {/* Posted Time & Status */}
                        <div className="text-xs md:text-sm font-medium text-muted-foreground mt-1 flex items-center gap-2">
                            <Clock size={12} />
                            <span>
                                {job.created_at ? formatDistanceToNow(new Date(job.created_at), { addSuffix: true }).replace('about ', '') : 'New'}
                            </span>
                            {isClosed && (
                                <Badge variant="destructive" className="h-5 bg-red-600 hover:bg-red-600 text-white border-0 font-bold text-[10px] px-2 ml-1">
                                    Closed
                                </Badge>
                            )}
                        </div>

                        {(job.excerpt || job.description) && (
                            <p className={`text-xs text-muted-foreground mt-2 ${isList ? 'hidden md:line-clamp-2 md:block' : 'line-clamp-2'}`}>
                                {(job.excerpt || job.description || '').replace(/<[^>]*>/g, '')}
                            </p>
                        )}

                        {/* Job Benefits */}
                        {job.benefits && job.benefits.length > 0 && !isList && (
                            <div className="flex flex-wrap gap-1 mt-2">
                                {job.benefits.slice(0, 3).map(benefit => (
                                    <Badge key={benefit.id} variant="outline" className="text-[10px] px-1.5 py-0 h-5 border-primary/20 bg-primary/5 text-primary">
                                        {benefit.name}
                                    </Badge>
                                ))}
                                {job.benefits.length > 3 && (
                                    <span className="text-[10px] text-muted-foreground ml-1">+{job.benefits.length - 3}</span>
                                )}
                            </div>
                        )}
                    </div>

                    <div className={`mt-auto border-t border-border/40 flex items-center justify-between ${isList ? 'pt-2 md:pt-3 mt-2 md:mt-3' : 'pt-2 mt-2 ml-0'}`}>
                        <span className="text-primary font-bold text-xs md:text-sm bg-primary/5 px-2 py-1 rounded-md">
                            {formatSalary ? formatSalary(job.salary_min, job.salary_max) : 'Negotiable'}
                        </span>

                        {/* Company Logo - Hide in List view as we have name? Or keep tiny? Keep tiny. */}
                        {hasImage && job.employer?.avatar && !isList && (
                            <img src={`/storage/${job.employer.avatar.replace(/^\/?storage\//, '')}`} className="w-6 h-6 rounded-full object-cover border border-border" alt="" />
                        )}

                        {/* Application Status Badge - Grid View Footer */}
                        {job.current_application && !isList && (
                            <Badge variant={job.current_application.status === 'rejected' ? "destructive" : "secondary"} className="h-6 px-2 text-[10px] ml-auto">
                                {job.current_application.status === 'rejected' ? 'Rejected' : 'Applied'}
                            </Badge>
                        )}

                        {/* View Details / Status for List View */}
                        {isList && (
                            <div className="flex items-center gap-2">
                                {job.current_application && (
                                    <Badge variant={job.current_application.status === 'rejected' ? "destructive" : "secondary"} className="h-7 px-2 mr-2">
                                        {job.current_application.status === 'rejected' ? 'Rejected' : 'Applied'}
                                    </Badge>
                                )}

                                {hasImage && job.employer?.avatar && (
                                    <img src={`/storage/${job.employer.avatar.replace(/^\/?storage\//, '')}`} className="w-6 h-6 rounded-full object-cover border border-border mr-2 hidden md:block" alt="" />
                                )}
                                <Button size="sm" variant="ghost" className="text-xs h-7 md:h-8 px-2 md:px-3 hover:bg-primary hover:text-white group-hover:bg-primary/5">
                                    <span className="md:hidden">View</span>
                                    <span className="hidden md:inline">View Details</span>
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>
        </Link>
    );
};

export default JobCard;
