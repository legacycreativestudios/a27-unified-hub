import { useParams, Link } from "react-router-dom";
import {
    ArrowLeft,
    Check,
    X,
    Briefcase,
    MapPin,
    DollarSign,
    Calendar,
    Globe
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";

// Mock data (in real app, fetch by ID)
const MOCK_JOB = {
    id: "1",
    title: "Senior React Developer",
    company: "TechFlow Solutions",
    location: "Lekki, Lagos (Remote)",
    type: "Full-time",
    salary: "₦400,000 - ₦600,000",
    description: `We are looking for an experienced React Developer to join our team. 
    
    Responsibilities:
    - Build new features using React and TypeScript
    - Optimize application performance
    - Collaborate with the design team
    
    Requirements:
    - 3+ years of experience
    - Proficiency in React, TypeScript, and Tailwind
    - Strong communication skills`,
    submittedAt: "2026-01-18",
    status: "pending"
};

const StaffJobReview = () => {
    const { id } = useParams();
    const { user } = useAuth();

    // In a real app, useQuery hook here with the ID
    const job = MOCK_JOB;

    if (!user) return null;

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link to="/dashboard/staff">
                            <ArrowLeft size={20} />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold font-heading">
                            Review Job Posting
                        </h1>
                        <p className="text-muted-foreground">
                            ID: #{id} • Submitted by {job.company}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-card border border-border rounded-xl p-6 space-y-6">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h2 className="text-xl font-bold">{job.title}</h2>
                                    <div className="flex items-center gap-2 text-primary mt-1">
                                        <Briefcase size={16} />
                                        <span className="font-medium">{job.company}</span>
                                    </div>
                                </div>
                                <Badge variant="outline" className="text-amber-500 border-amber-500/50 bg-amber-500/10">
                                    Pending Review
                                </Badge>
                            </div>

                            <Separator />

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                                        <MapPin size={14} /> Location
                                    </div>
                                    <p className="font-medium">{job.location}</p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                                        <Calendar size={14} /> Type
                                    </div>
                                    <p className="font-medium">{job.type}</p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                                        <DollarSign size={14} /> Salary Range
                                    </div>
                                    <p className="font-medium">{job.salary}</p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                                        <Globe size={14} /> Website
                                    </div>
                                    <p className="font-medium text-blue-500 cursor-pointer hover:underline">
                                        techflow.example.com
                                    </p>
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-3">
                                <h3 className="font-semibold">Job Description</h3>
                                <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground whitespace-pre-wrap">
                                    {job.description}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Actions */}
                    <div className="space-y-4">
                        <div className="bg-card border border-border rounded-xl p-6 space-y-4 sticky top-24">
                            <h3 className="font-semibold">Moderation Actions</h3>

                            <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                                <Check size={18} className="mr-2" /> Approve Listing
                            </Button>

                            <Button variant="outline" className="w-full text-destructive hover:text-destructive hover:bg-destructive/10">
                                <X size={18} className="mr-2" /> Reject Listing
                            </Button>

                            <Separator />

                            <div className="space-y-2">
                                <p className="text-xs font-bold uppercase text-muted-foreground">Notes</p>
                                <textarea
                                    className="w-full min-h-[100px] p-3 rounded-lg bg-secondary text-sm border-0 focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/50"
                                    placeholder="Add internal notes about this listing..."
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default StaffJobReview;
