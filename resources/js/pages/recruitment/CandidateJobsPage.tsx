import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import JobCard from "@/components/jobs/JobCard";

import { Loader2, Bookmark, Briefcase } from "lucide-react";
import { useJobs } from "@/hooks/useJobs";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const CandidateJobsPage = () => {
    const { user } = useAuth();
    const { jobs, savedJobs, categories, pagination, fetchJobs, fetchSavedJobs, isLoading } = useJobs({ categoriesEnabled: true });
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [activeTab, setActiveTab] = useState<string>("latest");
    const [currentPage, setCurrentPage] = useState<number>(1);

    useEffect(() => {
        if (user) {
            const filters: any = {};
            if (selectedCategory !== "all") {
                filters.category = selectedCategory;
            }
            fetchJobs(filters, currentPage);
            fetchSavedJobs(1);
        }
    }, [user, selectedCategory, currentPage, fetchJobs, fetchSavedJobs]);

    const handleCategoryChange = (value: string) => {
        setSelectedCategory(value);
        setCurrentPage(1);
    };

    return (
        <div className="flex flex-col gap-6 font-body">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Jobs</h1>
                    <p className="text-muted-foreground mt-1 text-base">Browse latest opportunities and manage your saved jobs.</p>
                </div>

                {activeTab === "latest" && (
                    <div className="w-full md:w-64">
                        <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                            <SelectTrigger className="w-full bg-card/50 border-border/60">
                                <SelectValue placeholder="All Categories" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Categories</SelectItem>
                                {categories?.map((cat: any) => (
                                    <SelectItem key={cat.id} value={cat.slug}>
                                        {cat.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
                    <TabsTrigger value="latest" className="font-bold">Latest Jobs</TabsTrigger>
                    <TabsTrigger value="saved" className="font-bold">Saved Jobs</TabsTrigger>
                </TabsList>

                <TabsContent value="latest" className="space-y-4">
                    {isLoading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        </div>
                    ) : jobs?.length > 0 ? (
                        <>
                            <div className="flex flex-col gap-4">
                                {jobs.map((job: any) => (
                                    <JobCard key={job.id} job={job} layout="list" />
                                ))}
                            </div>
                            
                            {pagination && pagination.last_page > 1 && (
                                <div className="flex items-center justify-between border-t border-border pt-4 mt-6">
                                    <div className="text-sm text-muted-foreground">
                                        Showing page {pagination.current_page} of {pagination.last_page} ({pagination.total} jobs)
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                            disabled={pagination.current_page === 1}
                                        >
                                            Previous
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, pagination.last_page))}
                                            disabled={pagination.current_page === pagination.last_page}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-border">
                            <div className="bg-secondary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Briefcase className="w-8 h-8 text-muted-foreground" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">No Jobs Found</h3>
                            <p className="text-muted-foreground max-w-md mx-auto">
                                There are no job postings available in this category right now. Please check back later.
                            </p>
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="saved" className="space-y-4">
                    {isLoading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        </div>
                    ) : savedJobs?.length > 0 ? (
                        <div className="flex flex-col gap-4">
                            {savedJobs.map((job: any) => (
                                <JobCard key={job.id} job={job} layout="list" />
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
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default CandidateJobsPage;
