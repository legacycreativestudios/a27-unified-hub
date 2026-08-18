import React, { useState } from "react";
import { JobFlierDialog } from "@/components/recruitment/JobFlierDialog";
import { Button } from "@/components/ui/button";
import { Palette, ArrowRight } from "lucide-react";

const mockJob = {
    id: 1,
    title: "Head of Growth & Digital Product Marketing",
    location: "Victoria Island, Lagos",
    city: "Lagos",
    state: "Lagos State",
    job_type: "full-time",
    experience_level: "executive",
    salary_min: 1800000,
    salary_max: 3200000,
    identifier: "head-of-growth-digital-product",
    slug: "head-of-growth-digital-product",
    requirements: "• 6+ years of proven growth engineering and B2B SaaS marketing leadership\n• Deep expertise in digital acquisition funnels, conversion optimization, and analytics\n• Proven track record leading cross-functional creative and marketing teams\n• Strong communication, presentation, and data-driven execution capabilities",
    featured_image_url: "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=800&q=80",
    employer: {
        company_name: "Apex Global Technology",
        logo_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=180&q=80",
        email: "careers@apextechnology.ng",
        phone: "+234 810 555 9021"
    }
};

const FlierPreview: React.FC = () => {
    const [isDialogOpen, setIsDialogOpen] = useState(true); // Open by default for instant feedback!

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-8 flex flex-col items-center justify-center">
            <div className="max-w-4xl w-full text-center space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest">
                    <Palette size={14} /> Design Template Preview
                </div>
                <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">
                    Job Flier Generator templates
                </h1>
                <p className="text-slate-400 text-base max-w-2xl mx-auto">
                    We've designed 4 beautiful themes using native HTML Canvas. Click the button below to open the interactive generator, customize the content, and preview all themes side-by-side or download high-resolution 1080x1080px social media PNG cards.
                </p>

                <div className="pt-4 flex justify-center">
                    <Button 
                        size="lg" 
                        onClick={() => setIsDialogOpen(true)}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground font-black px-8 h-12 rounded-xl shadow-lg shadow-primary/25 flex items-center gap-2"
                    >
                        Open Interactive Previewer <ArrowRight size={16} />
                    </Button>
                </div>
            </div>

            <JobFlierDialog 
                open={isDialogOpen} 
                onOpenChange={setIsDialogOpen} 
                job={mockJob} 
            />
        </div>
    );
};

export default FlierPreview;
