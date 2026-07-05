import { useEffect, useRef } from "react";
import { ArrowRight, Briefcase, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import JobCard from "@/components/jobs/JobCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useJobs, Job } from "@/hooks/useJobs";
const DiscoveryFeed = () => {
    const { 
        jobs, 
        fetchJobs, 
        categories,
        isLoading: jobsLoading 
    } = useJobs({ 
        enabled: true,
        categoriesEnabled: true
    });
    
    const categoriesSliderRef = useRef<HTMLDivElement>(null);

    const scrollSliderLeft = () => {
        if (categoriesSliderRef.current) {
            categoriesSliderRef.current.scrollBy({ left: -300, behavior: 'smooth' });
        }
    };

    const scrollSliderRight = () => {
        if (categoriesSliderRef.current) {
            categoriesSliderRef.current.scrollBy({ left: 300, behavior: 'smooth' });
        }
    };

    useEffect(() => {
        fetchJobs({ sort: 'latest', per_page: 30 }, 1);
    }, []);

    // Group jobs by category
    const jobsByCategory: { [categoryName: string]: { category: any, jobs: Job[] } } = {};
    jobs.forEach((job: Job) => {
        if (job.categories && job.categories.length > 0) {
            job.categories.forEach((cat) => {
                if (!jobsByCategory[cat.name]) {
                    jobsByCategory[cat.name] = { category: cat, jobs: [] };
                }
                if (!jobsByCategory[cat.name].jobs.some(j => j.id === job.id)) {
                    jobsByCategory[cat.name].jobs.push(job);
                }
            });
        }
    });

    return (
        <section id="services" className="pt-0 pb-24 bg-background relative overflow-hidden">
            <div className="container mx-auto px-4 md:px-16 relative z-10">

                <div className="space-y-24">
                    {/* Jobs Section */}
                    <div>
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-plum/10 text-plum shadow-inner">
                                    <Briefcase className="w-6 h-6" />
                                </div>
                                <h3 className="text-2xl md:text-3xl font-heading font-medium tracking-tight">Latest Job Posts</h3>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="ghost" className="text-muted-foreground hover:text-plum text-xs sm:text-sm px-2 sm:px-4" asChild>
                                    <Link to="/jobs">
                                        View All Jobs <ArrowRight className="ml-1 sm:ml-2 w-3 h-3 sm:w-4 h-4" />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                            {jobsLoading ? (
                                [1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-40 w-full rounded-2xl" />)
                            ) : jobs.length > 0 ? (
                                jobs.slice(0, 5).map((job: Job) => (
                                    <div key={job.id}>
                                        <JobCard job={job} layout="grid" />
                                    </div>
                                ))
                            ) : (
                                <div className="col-span-full p-12 text-center rounded-3xl border border-dashed border-border bg-secondary/10 backdrop-blur-sm">
                                    <p className="text-lg text-muted-foreground">No active job listings at the moment.</p>
                                    <Button variant="link" asChild className="mt-4 text-plum font-semibold text-lg">
                                        <Link to="/jobs">Visit Job Board</Link>
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Job Categories Section */}
                <div className="mt-24">
                    <div className="flex flex-row items-center justify-between gap-4 mb-8">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-plum/10 text-plum shadow-inner">
                                <Sparkles className="w-6 h-6" />
                            </div>
                            <h3 className="text-[17px] xs:text-lg sm:text-xl md:text-3xl font-heading font-medium tracking-tight">Explore by Category</h3>
                        </div>

                        {categories && categories.length > 0 && (
                            <div className="flex items-center gap-2">
                                <Button 
                                    variant="outline" 
                                    size="icon" 
                                    onClick={scrollSliderLeft} 
                                    className="rounded-full h-9 w-9 border-border/60 hover:bg-accent"
                                    title="Scroll Left"
                                >
                                    <ChevronLeft size={16} />
                                </Button>
                                <Button 
                                    variant="outline" 
                                    size="icon" 
                                    onClick={scrollSliderRight} 
                                    className="rounded-full h-9 w-9 border-border/60 hover:bg-accent"
                                    title="Scroll Right"
                                >
                                    <ChevronRight size={16} />
                                </Button>
                            </div>
                        )}
                    </div>

                    <div 
                        ref={categoriesSliderRef}
                        className="flex overflow-x-auto scrollbar-none scroll-smooth gap-4 pb-4 -mx-4 px-4 md:mx-0 md:px-0"
                    >
                        {categories && categories.length > 0 ? (
                            categories.map((category: any) => (
                                <Link 
                                    key={category.id} 
                                    to={`/jobs?category=${category.slug}`} 
                                    className="flex-shrink-0 w-[240px] group block p-6 rounded-2xl bg-card border border-border/50 hover:border-plum/30 hover:shadow-md hover:bg-plum/[0.02] transition-all duration-300"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-secondary text-plum mb-4 flex items-center justify-center group-hover:scale-110 group-hover:bg-plum group-hover:text-white transition-all duration-300">
                                        <Briefcase className="w-5 h-5" />
                                    </div>
                                    <h4 className="font-heading font-medium text-foreground text-sm group-hover:text-plum transition-colors duration-300 truncate" title={category.name}>{category.name}</h4>
                                    <p className="text-xs text-muted-foreground mt-1.5 font-medium">
                                        {category.jobs_count || 0} active {category.jobs_count === 1 ? 'role' : 'roles'}
                                    </p>
                                </Link>
                            ))
                        ) : (
                            <div className="w-full py-8 text-center text-muted-foreground text-sm">
                                Loading categories...
                            </div>
                        )}
                    </div>
                </div>

                {/* Categorized Jobs Sections */}
                {Object.values(jobsByCategory).slice(0, 3).map(({ category, jobs: catJobs }) => (
                    <div key={category.id} className="mt-20">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-plum/10 text-plum shadow-inner">
                                    <Briefcase className="w-5 h-5" />
                                </div>
                                <h3 className="text-[17px] xs:text-lg sm:text-xl md:text-3xl font-heading font-medium tracking-tight">
                                    {category.name} Roles
                                </h3>
                            </div>
                            <Button variant="link" asChild className="text-plum font-semibold">
                                <Link to={`/jobs?category=${category.slug}`}>Explore All</Link>
                            </Button>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                            {catJobs.slice(0, 4).map((job: Job) => (
                                <JobCard key={job.id} job={job} layout="grid" />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default DiscoveryFeed;
