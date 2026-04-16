
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    Search, Loader2, Briefcase, ChevronLeft, ChevronRight, LayoutGrid, List, Filter, ArrowLeft, MapPin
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
import JobCard from "@/components/jobs/JobCard";
import { useSearchParams, useNavigate } from "react-router-dom";

const RecruitmentSearchResults = () => {
    const navigate = useNavigate();
    const {
        jobs,
        categories,
        isLoading,
        pagination,
        fetchJobs,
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
    }, [fetchCategories]);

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

    }, [fetchJobs, currentPage, selectedCategory, selectedType, selectedLevel]);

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
                    className="space-y-6"
                >
                    {/* Single Row Search & Filters Bar */}
                    <div id="search" className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-1.5 md:p-2 mb-8 sticky top-24 z-10 shadow-sm">
                        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-1.5 md:gap-2">
                            {/* Search & Location Group */}
                            <div className="flex-1 flex flex-col md:flex-row items-stretch md:items-center gap-px md:gap-2 bg-secondary/20 md:bg-transparent rounded-xl overflow-hidden md:overflow-visible">
                                {/* Search Input */}
                                <div className="flex-1 flex items-center px-4 h-16 md:h-12 bg-secondary/40 md:rounded-xl group focus-within:bg-secondary/60 transition-colors">
                                    <Search className="w-5 h-5 text-muted-foreground mr-3 flex-shrink-0" />
                                    <Input
                                        placeholder="Job title, keywords..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                        className="border-0 bg-transparent shadow-none focus-visible:ring-0 h-full text-base p-0 w-full"
                                    />
                                </div>

                                <div className="hidden md:block w-px h-8 bg-border/50 mx-1" />
                                <div className="block md:hidden h-px bg-border/10 mx-4" />

                                {/* Location Input */}
                                <div className="flex-1 flex items-center px-4 h-16 md:h-12 bg-secondary/40 md:rounded-xl group focus-within:bg-secondary/60 transition-colors">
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

                            <div className="hidden lg:block w-px h-8 bg-border/50 mx-1" />

                            {/* Filters Section - Integrated into single row on desktop */}
                            <div className={`${showMobileFilters ? 'flex' : 'hidden lg:flex'} flex-col md:flex-row items-stretch md:items-center gap-1.5 md:gap-2`}>
                                <Select value={selectedCategory} onValueChange={(val) => { setSelectedCategory(val); setCurrentPage(1); }}>
                                    <SelectTrigger className="w-full md:w-auto md:min-w-[130px] bg-secondary/30 border-0 h-10 md:h-12 rounded-xl text-sm px-4">
                                        <SelectValue placeholder="Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((cat: JobCategory) => (
                                            <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select value={selectedType} onValueChange={(val) => { setSelectedType(val); setCurrentPage(1); }}>
                                    <SelectTrigger className="w-full md:w-auto md:min-w-[120px] bg-secondary/30 border-0 h-10 md:h-12 rounded-xl text-sm px-4">
                                        <SelectValue placeholder="Job Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {jobTypes.map((type) => (
                                            <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select value={selectedLevel} onValueChange={(val) => { setSelectedLevel(val); setCurrentPage(1); }}>
                                    <SelectTrigger className="w-full md:w-auto md:min-w-[130px] bg-secondary/30 border-0 h-10 md:h-12 rounded-xl text-sm px-4">
                                        <SelectValue placeholder="Experience" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {experienceLevels.map((level) => (
                                            <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                {(selectedCategory || selectedType || selectedLevel) && (
                                    <Button variant="ghost" size="sm" className="h-10 md:h-12 px-3 text-xs text-muted-foreground hover:text-primary transition-colors" onClick={handleClearFilters}>
                                        Clear
                                    </Button>
                                )}
                            </div>

                            {/* Mobile Filter Toggle & Search Button */}
                            <div className="flex items-center gap-2 h-12">
                                <Button
                                    variant="outline"
                                    className="flex-1 lg:hidden h-full rounded-xl bg-secondary/20 border-border/50 font-medium"
                                    onClick={() => setShowMobileFilters(!showMobileFilters)}
                                >
                                    <Filter size={18} className="mr-2" />
                                    <span>Filters</span>
                                </Button>
                                <Button onClick={handleSearch} variant="default" className="flex-1 md:flex-none h-full px-8 rounded-xl font-semibold shadow-lg shadow-primary/10 transition-all hover:scale-[1.02] active:scale-[0.98]">
                                    <Search size={18} className="mr-2" />
                                    <span>Search</span>
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Header with Back Button */}
                    <div className="flex flex-col gap-4">
                        <Button variant="ghost" className="w-fit pl-0 hover:bg-transparent hover:text-primary" onClick={() => navigate('/services/recruitment')}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Recruitment
                        </Button>

                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Search Results</h1>
                            <p className="text-muted-foreground mt-2">
                                {searchTerm || locationTerm ? (
                                    <>
                                        Showing results for <span className="font-semibold text-foreground">"{searchTerm}"</span>
                                        {locationTerm && <> in <span className="font-semibold text-foreground">"{locationTerm}"</span></>}
                                    </>
                                ) : "Browse all available positions"}
                            </p>
                        </div>
                    </div>

                    {/* Results Count & View Toggle */}
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                            {pagination?.total || 0} positions found
                        </span>

                        <div className="flex items-center gap-2 bg-secondary p-1 rounded-lg">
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
                    </div>

                    {/* Jobs List */}
                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        </div>
                    ) : jobs.length > 0 ? (
                        <>
                            <div className={viewMode === 'grid'
                                ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6"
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
                        <div className="text-center py-16 bg-card border border-dashed border-border rounded-xl">
                            <Briefcase className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                            <h3 className="font-semibold mb-1 text-lg">No jobs found matching your criteria</h3>
                            <p className="text-muted-foreground mb-6">Try adjusting your search terms or filters</p>
                            <Button variant="outline" onClick={handleClearFilters}>
                                Clear all filters
                            </Button>
                        </div>
                    )}
                </motion.div>
            </div>
            <Footer />
        </BoxedLayout>
    );
};

export default RecruitmentSearchResults;
