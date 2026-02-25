import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    Search, Loader2, Briefcase, ChevronLeft, ChevronRight, LayoutGrid, List, MapPin, ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useJobs, Job, JobCategory } from "@/hooks/useJobs";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import BoxedLayout from "@/components/layout/BoxedLayout";
import JobsHeaderSlider from "@/components/jobs/JobsHeaderSlider";
import RecommendedJobs from "@/components/jobs/RecommendedJobs";
import JobCard from "@/components/jobs/JobCard";
import { useSearchParams } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { useAuth } from "@/contexts/AuthContext";

const Jobs = () => {
    useSEO({
        title: 'Browse Jobs',
        description: 'Find your next career opportunity. Browse the latest job openings across industries — full-time, part-time, contract, and remote positions on A27 Global Services.',
        canonicalPath: '/jobs',
        keywords: 'jobs, careers, recruitment, job openings, employment, A27 Global Services',
    });
    const {
        jobs,
        featuredJobs,
        recommendedJobs,
        categories,
        isLoading,
        pagination,
        fetchJobs,
        fetchFeaturedJobs,
        fetchRecommendedJobs,
        fetchCategories
    } = useJobs();

    const { isAuthenticated } = useAuth();

    const [locationParams, setLocationParams] = useSearchParams();

    // Parse initial params
    const initialPage = parseInt(locationParams.get("page") || "1");
    const initialSearch = locationParams.get("search") || "";
    const initialLocation = locationParams.get("location") || "";

    const [searchTerm, setSearchTerm] = useState(initialSearch);
    const [locationTerm, setLocationTerm] = useState(initialLocation);
    const [selectedCategory, setSelectedCategory] = useState<string>(locationParams.get("category") || "");
    const [selectedType, setSelectedType] = useState<string>(locationParams.get("job_type") || "");
    const [selectedLevel, setSelectedLevel] = useState<string>(locationParams.get("experience_level") || "");
    const [currentPage, setCurrentPage] = useState(initialPage);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    useEffect(() => {
        fetchCategories();
        fetchFeaturedJobs();
        fetchRecommendedJobs();
    }, [fetchCategories, fetchFeaturedJobs, fetchRecommendedJobs]);

    // Fetch jobs whenever filters or page changes
    useEffect(() => {
        fetchJobs({
            search: searchTerm,
            location: locationTerm,
            category: selectedCategory,
            job_type: selectedType,
            experience_level: selectedLevel,
        }, currentPage);

        // Update URL
        const params: any = {};
        if (currentPage > 1) params.page = String(currentPage);
        if (searchTerm) params.search = searchTerm;
        if (locationTerm) params.location = locationTerm;
        if (selectedCategory) params.category = selectedCategory;
        if (selectedType) params.job_type = selectedType;
        if (selectedLevel) params.experience_level = selectedLevel;

        setLocationParams(params, { replace: true });

    }, [fetchJobs, currentPage, selectedCategory, selectedType, selectedLevel]); // triggering fetch on filter change. Search/Location are manual via button/enter.

    // Manual search trigger
    const handleSearch = () => {
        setCurrentPage(1);
        fetchJobs({
            search: searchTerm,
            location: locationTerm,
            category: selectedCategory,
            job_type: selectedType,
            experience_level: selectedLevel,
        }, 1);

        // Update URL immediately on manual search push
        const params: any = {};
        if (searchTerm) params.search = searchTerm;
        if (locationTerm) params.location = locationTerm;
        if (selectedCategory) params.category = selectedCategory;
        if (selectedType) params.job_type = selectedType;
        if (selectedLevel) params.experience_level = selectedLevel;
        setLocationParams(params, { replace: true });
    };

    const handleClearFilters = () => {
        setSearchTerm("");
        setLocationTerm("");
        setSelectedCategory("");
        setSelectedType("");
        setSelectedLevel("");
        setCurrentPage(1);
        // fetchJobs triggered by effect dependency changes or we call it manually? 
        // Effect depends on categories/types. clearing them triggers effect.
        // But search/location aren't in dependency array (to avoid debounce complexity). 
        // So we might need to manually trigger if effect doesn't catch it.
        // Actually, let's keep it simple: Just calling fetchJobs here guarantees it runs.
        fetchJobs({}, 1);
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const jobTypes = [
        { value: "full-time", label: "Full Time" },
        { value: "part-time", label: "Part Time" },
        { value: "contract", label: "Contract" },
        { value: "internship", label: "Internship" },
        { value: "remote", label: "Remote" },
    ];

    const experienceLevels = [
        { value: "entry", label: "Entry Level" },
        { value: "mid", label: "Mid Level" },
        { value: "senior", label: "Senior Level" },
        { value: "executive", label: "Executive" },
    ];

    return (
        <BoxedLayout alignPadding>
            <Navbar />
            <div className="py-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8"
                >
                    {/* Header Slider (Dynamic Featured Jobs) */}
                    <div className="mb-8">
                        <JobsHeaderSlider jobs={featuredJobs} />
                    </div>

                    {/* Single Row Search & Filters Bar */}
                    <div id="search" className="mb-10">
                        {/* Mobile View */}
                        <div className="lg:hidden bg-background border border-border rounded-[2rem] p-6 space-y-6">
                            <div className="space-y-4">
                                {/* Industry (Category) */}
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3 px-1">
                                        <Briefcase className="w-5 h-5 text-gold" />
                                        <Select value={selectedCategory} onValueChange={(val) => { setSelectedCategory(val); setCurrentPage(1); }}>
                                            <SelectTrigger className="border-0 bg-transparent shadow-none focus:ring-0 h-auto p-0 text-base font-medium text-muted-foreground w-full justify-between">
                                                <SelectValue placeholder="Industry" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {categories.map((cat: JobCategory) => (
                                                    <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="h-px bg-gold/10" />
                                </div>

                                {/* Location */}
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3 px-1">
                                        <MapPin className="w-5 h-5 text-gold" />
                                        <div className="flex-1 flex items-center justify-between">
                                            <Input
                                                placeholder="Location"
                                                value={locationTerm}
                                                onChange={(e) => setLocationTerm(e.target.value)}
                                                className="border-0 bg-transparent shadow-none focus-visible:ring-0 h-auto p-0 text-base font-medium text-muted-foreground w-full"
                                            />
                                            <ChevronDown className="w-4 h-4 text-muted-foreground" />
                                        </div>
                                    </div>
                                    <div className="h-px bg-gold/10" />
                                </div>

                                {/* Keyword */}
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3 px-1">
                                        <LayoutGrid className="w-5 h-5 text-gold" />
                                        <Input
                                            placeholder="Your keyword..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="border-0 bg-transparent shadow-none focus-visible:ring-0 h-auto p-0 text-base font-medium text-muted-foreground w-full"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <Button
                                    onClick={handleSearch}
                                    className="flex-1 h-14 bg-gold hover:bg-gold/90 text-black rounded-2xl font-bold flex items-center justify-center gap-2"
                                >
                                    <Search size={20} />
                                    <span>Search</span>
                                </Button>
                                <Button
                                    variant="lux"
                                    onClick={() => setShowMobileFilters(!showMobileFilters)}
                                    className="flex-1 h-14 rounded-2xl"
                                >
                                    Advanced Filter
                                </Button>
                            </div>

                            {/* Mobile Additional Filters (Expandable) */}
                            {showMobileFilters && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="pt-4 space-y-4 border-t border-border/50"
                                >
                                    <Select value={selectedType} onValueChange={(val) => { setSelectedType(val); setCurrentPage(1); }}>
                                        <SelectTrigger className="w-full bg-secondary/30 border-0 h-12 rounded-xl text-sm px-4">
                                            <SelectValue placeholder="Job Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {jobTypes.map((type) => (
                                                <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select value={selectedLevel} onValueChange={(val) => { setSelectedLevel(val); setCurrentPage(1); }}>
                                        <SelectTrigger className="w-full bg-secondary/30 border-0 h-12 rounded-xl text-sm px-4">
                                            <SelectValue placeholder="Experience" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {experienceLevels.map((level) => (
                                                <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    {(selectedCategory || selectedType || selectedLevel || searchTerm || locationTerm) && (
                                        <Button
                                            variant="ghost"
                                            className="w-full text-muted-foreground hover:text-primary"
                                            onClick={handleClearFilters}
                                        >
                                            Clear All Filters
                                        </Button>
                                    )}
                                </motion.div>
                            )}
                        </div>

                        {/* Desktop View */}
                        <div className="hidden lg:block bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-2">
                            <div className="flex items-center gap-2">
                                {/* Search & Location Group */}
                                <div className="flex-1 flex items-center gap-2">
                                    {/* Search Input */}
                                    <div className="flex-1 flex items-center px-4 h-12 bg-secondary/40 rounded-xl group focus-within:bg-secondary/60 transition-colors">
                                        <Search className="w-5 h-5 text-muted-foreground mr-3 flex-shrink-0" />
                                        <Input
                                            placeholder="Search jobs by title..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                            className="border-0 bg-transparent shadow-none focus-visible:ring-0 h-full text-base p-0 w-full"
                                        />
                                    </div>

                                    <div className="w-px h-8 bg-border/50 mx-1" />

                                    {/* Location Input */}
                                    <div className="flex-1 flex items-center px-4 h-12 bg-secondary/40 rounded-xl group focus-within:bg-secondary/60 transition-colors">
                                        <MapPin className="w-5 h-5 text-muted-foreground mr-3 flex-shrink-0" />
                                        <Input
                                            placeholder="Location..."
                                            value={locationTerm}
                                            onChange={(e) => setLocationTerm(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                            className="border-0 bg-transparent shadow-none focus-visible:ring-0 h-full text-base p-0 w-full"
                                        />
                                    </div>
                                </div>

                                <div className="w-px h-8 bg-border/50 mx-1" />

                                {/* Filters Section */}
                                <div className="flex items-center gap-2">
                                    <Select value={selectedCategory} onValueChange={(val) => { setSelectedCategory(val); setCurrentPage(1); }}>
                                        <SelectTrigger className="min-w-[130px] bg-secondary/30 border-0 h-12 rounded-xl text-sm px-4">
                                            <SelectValue placeholder="Category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map((cat: JobCategory) => (
                                                <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select value={selectedType} onValueChange={(val) => { setSelectedType(val); setCurrentPage(1); }}>
                                        <SelectTrigger className="min-w-[120px] bg-secondary/30 border-0 h-12 rounded-xl text-sm px-4">
                                            <SelectValue placeholder="Job Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {jobTypes.map((type) => (
                                                <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select value={selectedLevel} onValueChange={(val) => { setSelectedLevel(val); setCurrentPage(1); }}>
                                        <SelectTrigger className="min-w-[130px] bg-secondary/30 border-0 h-12 rounded-xl text-sm px-4">
                                            <SelectValue placeholder="Experience" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {experienceLevels.map((level) => (
                                                <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Button onClick={handleSearch} className="h-12 px-8 rounded-xl font-bold bg-gold hover:bg-gold/90 text-black transition-all hover:scale-[1.02] active:scale-[0.98]">
                                        <Search size={18} className="mr-2" />
                                        <span>Search</span>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recommended Jobs (Personalized) */}
                    <div className="mb-8">
                        <RecommendedJobs
                            jobs={recommendedJobs}
                            isAuthenticated={isAuthenticated}
                            isLoading={isLoading}
                        />
                    </div>


                    {/* All Jobs Section */}
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                    <Briefcase className="h-5 w-5" />
                                </div>
                                <h2 className="text-2xl font-bold tracking-tight">Latest Openings</h2>
                            </div>

                            <div className="flex items-center gap-2 bg-secondary p-1 rounded-lg">
                                <Button
                                    variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                                    size="sm"
                                    className={`h-8 w-8 p-0 ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`}
                                    onClick={() => setViewMode('grid')}
                                >
                                    <LayoutGrid size={16} />
                                </Button>
                                <Button
                                    variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                                    size="sm"
                                    className={`h-8 w-8 p-0 ${viewMode === 'list' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`}
                                    onClick={() => setViewMode('list')}
                                >
                                    <List size={16} />
                                </Button>
                            </div>
                        </div>

                        {/* Jobs List */}
                        {isLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                            </div>
                        ) : jobs.length > 0 ? (
                            <>
                                <div className={viewMode === 'grid'
                                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                                    : "flex flex-col gap-4"
                                }>
                                    {jobs.map((job: Job) => (
                                        <JobCard key={job.id} job={job} layout={viewMode} />
                                    ))}
                                </div>

                                {/* Pagination Controls */}
                                {pagination && pagination.last_page > 1 && (
                                    <div className="flex justify-center items-center gap-2 mt-8 py-4">
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() => handlePageChange(currentPage - 1)}
                                            disabled={currentPage === 1}
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </Button>

                                        <span className="text-sm text-muted-foreground mx-2">
                                            Page {pagination.current_page} of {pagination.last_page}
                                        </span>

                                        <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() => handlePageChange(currentPage + 1)}
                                            disabled={currentPage === pagination.last_page}
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-12 bg-card border border-border rounded-xl">
                                <Briefcase className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                                <h3 className="font-semibold mb-1">No jobs found</h3>
                                <p className="text-muted-foreground text-sm">Try adjusting your search filters</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div >
            <Footer />
        </BoxedLayout >
    );
};

export default Jobs;
