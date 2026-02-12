import { CheckCircle2, Ruler, Globe, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import InquirySuccessDialog from "@/components/ui/InquirySuccessDialog";

import { useMaintenanceMode } from "@/hooks/useMaintenanceMode";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/hooks/useSettings";
import HeroSection from "@/components/landing/HeroSection";
import { useSEO, structuredData } from "@/hooks/useSEO";

const InteriorDesign = () => {
    useSEO({
        title: 'Interior Design Services',
        description: 'Transform your space with A27 Global Services professional interior design. From technical concepts to global procurement and end-to-end project delivery for residential, commercial, and hospitality spaces.',
        canonicalPath: '/services/interior-design',
        keywords: ['interior design', 'space planning', 'residential design', 'commercial design', 'hospitality design', 'Nigeria interior design'],
        structuredData: structuredData.service({
            name: 'Interior Design Services',
            description: 'Professional interior design services from technical concepts to global procurement and end-to-end project delivery.',
            url: '/services/interior-design',
        }),
    });
    const { maintenanceMode } = useMaintenanceMode();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    const [formData, setFormData] = useState({
        name: user?.name || "",
        project_type: "",
        message: "",
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccessDialog, setShowSuccessDialog] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await axios.post("/inquiries", {
                name: formData.name,
                type: 'interior_design',
                message: formData.message,
                data: {
                    project_type: formData.project_type
                }
            });
            setShowSuccessDialog(true);
            setFormData(prev => ({ ...prev, message: "", project_type: "" }));
        } catch (error) {
            toast.error("Failed to submit enquiry. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const { settings } = useSettings('design');
    const heroesConfig = settings.find(s => s.key === 'heroes_config')?.value;
    const parsedHeroes = heroesConfig ? (typeof heroesConfig === 'string' ? JSON.parse(heroesConfig) : heroesConfig) : null;
    const pageHero = parsedHeroes?.['interior-design'];

    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
            <Navbar />

            <InquirySuccessDialog
                isOpen={showSuccessDialog}
                onOpenChange={setShowSuccessDialog}
                title="Interior Design Inquiry Received"
                message="Thank you for your interest in our design services. Our lead designer will review your message and contact you to schedule a consultation."
            />

            {/* Hero Section */}
            <HeroSection
                {...pageHero}
                cta1={maintenanceMode && !isAdmin ? { text: "Service Paused", href: "#" } : pageHero?.cta1}
            />

            {/* The Problem (Agitation) */}
            <section className="py-24 bg-card/30 border-y border-border/50">
                <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-20 items-center">
                    <div className="space-y-8">
                        <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground leading-tight">
                            The Cost of <br /> Unstructured Design.
                        </h2>
                        <p className="text-muted-foreground text-xl leading-relaxed">
                            Beautiful spaces fail when the logistics are mismanaged. Budget overruns, poor material selection, and missed deadlines convert a dream project into a liability.
                        </p>
                        <div className="space-y-4">
                            {[
                                "Inconsistent Material Sourcing",
                                "Lack of Project Oversight",
                                "Disconnected Stakeholder Communication"
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-4 text-foreground font-medium">
                                    <div className="w-2 h-2 rounded-full bg-primary" />
                                    {item}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="relative p-10 rounded-3xl bg-secondary/10 border border-border overflow-hidden">
                        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
                        <div className="grid gap-8 relative z-10">
                            {[
                                { label: "Project Delays", value: "Avg +40%" },
                                { label: "Hidden Costs", value: "Significant" },
                                { label: "Redesign Frequency", value: "High" }
                            ].map((stat) => (
                                <div key={stat.label} className="flex items-center justify-between">
                                    <span className="text-lg text-muted-foreground">{stat.label}</span>
                                    <span className="text-xl font-mono text-red-400 font-bold">{stat.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Services Grid */}
            <section className="py-24 bg-background">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-3xl mx-auto mb-20">
                        <h2 className="text-3xl md:text-5xl font-heading font-bold mb-6">Our Methodology</h2>
                        <p className="text-xl text-muted-foreground">Beyond aesthetics. We focus on the engineering of atmosphere.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-12">
                        {[
                            {
                                icon: Ruler,
                                title: "Technical Concept",
                                desc: "Precise measurements and space planning that optimize for both flow and function."
                            },
                            {
                                icon: Globe,
                                title: "Global Procurement",
                                desc: "Leveraging our network for exclusive materials and furnishings from around the world."
                            },
                            {
                                icon: CheckCircle2,
                                title: "Project Delivery",
                                desc: "End-to-end management, ensuring the final build matches the initial vision perfectly."
                            }
                        ].map((service, i) => (
                            <div key={i} className="group p-8 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all duration-300">
                                <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                                    <service.icon className="w-8 h-8" />
                                </div>
                                <h3 className="text-2xl font-heading font-bold mb-4">{service.title}</h3>
                                <p className="text-muted-foreground leading-relaxed text-lg">{service.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Project Form Section */}
            <section className="py-24 bg-secondary/5 border-t border-border/50">
                <div className="container mx-auto px-4 max-w-4xl">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-heading font-bold mb-4">Start Your Consultation</h2>
                        <p className="text-xl text-muted-foreground">Share your vision, and we'll help you structure the reality.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="grid gap-6 p-8 md:p-12 rounded-3xl bg-card border border-border shadow-2xl shadow-primary/5">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Full Name</label>
                                <Input
                                    placeholder="John Doe"
                                    className="h-12 bg-background"
                                    disabled={maintenanceMode && !isAdmin}
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Project Type</label>
                                <Select
                                    disabled={maintenanceMode && !isAdmin}
                                    onValueChange={(value) => setFormData({ ...formData, project_type: value })}
                                    value={formData.project_type}
                                >
                                    <SelectTrigger className="h-12 bg-background">
                                        <SelectValue placeholder="Select one" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="residential">Residential</SelectItem>
                                        <SelectItem value="commercial">Commercial</SelectItem>
                                        <SelectItem value="hospitality">Hospitality</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Tell us about your space</label>
                            <Textarea
                                placeholder="Approximate square footage, desired vibe, timeline..."
                                className="min-h-[150px] bg-background"
                                disabled={maintenanceMode && !isAdmin}
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                required
                            />
                        </div>
                        <Button
                            type="submit"
                            className="bg-primary hover:bg-primary/90 text-primary-foreground h-14 text-lg font-bold"
                            disabled={(maintenanceMode && !isAdmin) || isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Submitting...
                                </>
                            ) : maintenanceMode && !isAdmin ? (
                                "Maintenance Mode"
                            ) : (
                                "Submit Enquiry"
                            )}
                        </Button>
                    </form>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default InteriorDesign;
