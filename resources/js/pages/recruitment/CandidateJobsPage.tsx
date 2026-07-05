import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import JobCard from "@/components/jobs/JobCard";

import { Loader2, Bookmark, LayoutGrid, List, Briefcase } from "lucide-react";
import { useJobs } from "@/hooks/useJobs";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CandidateJobsPage = () => {
    const { user } = useAuth();
    const { jobs, savedJobs, fetchJobs, fetchSavedJobs, isLoading } = useJobs();

    useEffect(() => {
        if (user) {
            fetchJobs();
            fetchSavedJobs(1);
        }
    }, [user, fetchJobs, fetchSavedJobs]);

    return (
        <div className="flex flex-col gap-6 font-body">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Jobs</h1>
                    <p className="text-muted-foreground mt-1 text-lg">Browse latest opportunities and manage your saved jobs.</p>
                </div>


            </div>

            <Tabs defaultValue="latest" className="w-full">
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
                        <div className="flex flex-col gap-4">
                            {jobs.map((job: any) => (
                                <JobCard key={job.id} job={job} layout="list" />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-border">
                            <div className="bg-secondary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Briefcase className="w-8 h-8 text-muted-foreground" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">No Jobs Found</h3>
                            <p className="text-muted-foreground max-w-md mx-auto">
                                There are no job postings available right now. Please check back later.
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
