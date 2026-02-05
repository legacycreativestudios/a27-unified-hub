import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    Search, Loader2, Briefcase, ChevronLeft, ChevronRight, Star, LayoutGrid, List, Filter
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
import FeaturedJobsSlider from "@/components/jobs/FeaturedJobsSlider";
import JobCard from "@/components/jobs/JobCard";
import { useSearchParams } from "react-router-dom";

const Jobs = () => {
    const {
        jobs,
        featuredJobs,
        categories,
        isLoading,
        pagination,
        fetchJobs,
        fetchFeaturedJobs,
        fetchCategories
    } = useJobs();

    const [locationParams, setLocationParams] = useSearchParams();

    // Parse initial params
    const initialPage = parseInt(locationParams.get("page") || "1");
    const initialSearch = locationParams.get("search") || "";
    const initialLocation = locationParams.get("location") || "";

    const [searchTerm, setSearchTerm] = useState(initialSearch);
    const [locationTerm, setLocationTerm] = useState(initialLocation);
    const [selectedCategory, setSelectedCategory] = useState<string>(locationParams.get("category") || "");
    const [selectedType, setSelectedType] = useState<string>("");
    const [selectedLevel, setSelectedLevel] = useState<string>("");
    const [currentPage, setCurrentPage] = useState(initialPage);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    useEffect(() => {
        fetchCategories();
        fetchFeaturedJobs();
    }, [fetchCategories, fetchFeaturedJobs]);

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
        <BoxedLayout>
            <Navbar />
            <div className="container mx-auto py-12 px-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8"
                >
                    {/* Header Slider (Static) */}
                    <div className="mb-8">
                        <JobsHeaderSlider />
                    </div>

                    {/* Featured Jobs Slider */}
                    <div className="mb-10">
                        <div className="flex items-center gap-2 mb-4">
                            <Star className="h-5 w-5 text-primary fill-primary" />
                            <h2 className="text-2xl font-bold tracking-tight">Featured Opportunities</h2>
                        </div>

                        {featuredJobs.length > 0 ? (
                            <FeaturedJobsSlider jobs={featuredJobs} />
                        ) : (
                            <div className="bg-card border border-dashed border-border rounded-xl p-8 text-center">
                                <p className="text-muted-foreground">No featured positions available at the moment.</p>
                            </div>
                        )}
                    </div>

                    {/* All Jobs Section */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Briefcase className="h-5 w-5 text-primary" />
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

                        {/* Search & Filters */}
                        <div id="search" className="bg-card border border-border rounded-xl p-4 mb-6">
                            <div className="flex flex-col gap-4">
                                {/* Top Row: Search Bar, Location & Toggle */}
                                <div className="flex flex-col md:flex-row gap-3">
                                    <div className="flex-1 relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                        <Input
                                            placeholder="Search jobs by title..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                            className="pl-10 bg-secondary"
                                        />
                                    </div>
                                    {/* Location Input */}
                                    <div className="flex-1 md:max-w-xs relative">
                                        <Input
                                            placeholder="Location..."
                                            value={locationTerm}
                                            onChange={(e) => setLocationTerm(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                            className="bg-secondary"
                                        />
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="md:hidden shrink-0"
                                        onClick={() => setShowMobileFilters(!showMobileFilters)}
                                    >
                                        <Filter size={18} />
                                    </Button>
                                    <Button onClick={handleSearch} variant="default" className="hidden md:flex shrink-0">
                                        <Search size={16} className="mr-2" />
                                        <span>Search</span>
                                    </Button>
                                </div>

                                {/* Filters (Collapsible on Mobile) */}
                                <div className={`${showMobileFilters ? 'flex' : 'hidden'} md:flex flex-col md:flex-row gap-3 animate-in fade-in slide-in-from-top-2 md:animate-none`}>
                                    <Select value={selectedCategory} onValueChange={(val) => { setSelectedCategory(val); setCurrentPage(1); }}>
                                        <SelectTrigger className="w-full md:w-40 bg-secondary">
                                            <SelectValue placeholder="Category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map((cat: JobCategory) => (
                                                <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select value={selectedType} onValueChange={(val) => { setSelectedType(val); setCurrentPage(1); }}>
                                        <SelectTrigger className="w-full md:w-36 bg-secondary">
                                            <SelectValue placeholder="Job Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {jobTypes.map((type) => (
                                                <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select value={selectedLevel} onValueChange={(val) => { setSelectedLevel(val); setCurrentPage(1); }}>
                                        <SelectTrigger className="w-full md:w-40 bg-secondary">
                                            <SelectValue placeholder="Experience" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {experienceLevels.map((level) => (
                                                <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    {/* Mobile Apply Button */}
                                    <Button onClick={() => { handleSearch(); setShowMobileFilters(false); }} className="md:hidden w-full mt-2">
                                        Apply Filters
                                    </Button>
                                </div>
                            </div>

                            {(selectedCategory || selectedType || selectedLevel) && (
                                <div className="mt-3 flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground">Active filters:</span>
                                    <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                                        Clear all
                                    </Button>
                                </div>
                            )}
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
            </div>
            <Footer />
        </BoxedLayout>
    );
};

export default Jobs;
