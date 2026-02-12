import { motion } from "framer-motion";
import { Mail, MapPin, ShieldAlert, Loader2 } from "lucide-react";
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
import { useSEO } from "@/hooks/useSEO";

const Contact = () => {
    useSEO({
        title: 'Contact Us',
        description: 'Get in touch with A27 Global Services. Whether you need recruitment, real estate, cleaning, or interior design services — our advisors are ready to help.',
        canonicalPath: '/contact',
    });
    const { maintenanceMode } = useMaintenanceMode();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    const [formData, setFormData] = useState({
        name: user?.name || "",
        email: user?.email || "",
        type: "",
        message: "",
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccessDialog, setShowSuccessDialog] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.type) {
            toast.error("Please select what you are interested in");
            return;
        }
        setIsSubmitting(true);
        try {
            await axios.post("/inquiries", {
                ...formData,
                type: formData.type === 'other' ? 'contact' : formData.type,
            });
            setShowSuccessDialog(true);
            setFormData(prev => ({ ...prev, message: "" }));
        } catch (error) {
            toast.error("Failed to send message. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
            <Navbar />

            <InquirySuccessDialog
                isOpen={showSuccessDialog}
                onOpenChange={setShowSuccessDialog}
            />

            <section className="relative pt-32 pb-12 md:pt-40 md:pb-16 px-4 md:px-16 overflow-hidden bg-background">
                <div className="absolute inset-0 z-0 opacity-10">
                    {/* Decorative backgrounds */}
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -z-10 translate-x-1/2 -translate-y-1/2" />
                    <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -z-10 -translate-x-1/2 translate-y-1/2" />
                </div>

                <div className="container mx-auto max-w-5xl relative z-10 text-center space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-secondary text-primary mb-3 border border-border/50">
                            Get in Touch
                        </span>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-foreground tracking-tight mb-4">
                            Connect with <span className="text-primary italic">A27</span>
                        </h1>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6 leading-relaxed">
                            Whether searching for talent, assets, or excellence in design—our advisors are ready to help you structure the path forward.
                        </p>
                    </motion.div>
                </div>
            </section>

            <div className="container mx-auto px-4 md:px-16 pb-20">
                <div className="grid lg:grid-cols-2 gap-12 items-start">
                    {/* Contact Information */}
                    <div className="space-y-8">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-card p-8 rounded-3xl border border-border shadow-sm space-y-8"
                        >
                            <h2 className="text-2xl font-bold font-heading mb-6">Our Ecosystem</h2>

                            <div className="space-y-6">
                                <div className="flex items-start space-x-4">
                                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                                        <Mail className="w-6 h-6 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Inquiries</p>
                                        <p className="text-lg font-medium">hello@a27unified.com</p>
                                    </div>
                                </div>

                                <div className="flex items-start space-x-4">
                                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                                        <MapPin className="w-6 h-6 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Hub</p>
                                        <p className="text-lg font-medium leading-relaxed">
                                            Lagos, Nigeria <br />
                                            Cloud Base (Remote First)
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-8 border-t border-border">
                                <h3 className="text-lg font-bold font-heading mb-4">Availability</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 rounded-xl bg-secondary/30">
                                        <p className="text-xs text-muted-foreground mb-1">Response Time</p>
                                        <p className="font-medium">&lt; 12 Hours</p>
                                    </div>
                                    <div className="p-4 rounded-xl bg-secondary/30">
                                        <p className="text-xs text-muted-foreground mb-1">Consultations</p>
                                        <p className="font-medium">Mon - Fri</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* Contact Form */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <form onSubmit={handleSubmit} className="bg-card p-8 md:p-10 rounded-3xl border border-border shadow-xl space-y-6">
                            {maintenanceMode && !isAdmin && (
                                <div className="p-4 rounded-2xl bg-secondary/50 border border-border flex items-start gap-4 mb-6">
                                    <div className="p-2 rounded-lg bg-primary/10">
                                        <ShieldAlert className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm">System Maintenance</h4>
                                        <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                                            Our message portal is temporarily offline for a scheduled system update. Please email us directly for urgent matters.
                                        </p>
                                    </div>
                                </div>
                            )}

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
                                    <label className="text-sm font-medium">Email Address</label>
                                    <Input
                                        type="email"
                                        placeholder="john@example.com"
                                        className="h-12 bg-background"
                                        disabled={maintenanceMode && !isAdmin}
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Interested in</label>
                                <Select
                                    disabled={maintenanceMode && !isAdmin}
                                    onValueChange={(value) => setFormData({ ...formData, type: value })}
                                    value={formData.type}
                                >
                                    <SelectTrigger className="h-12 bg-background">
                                        <SelectValue placeholder="Select a service" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="recruitment">Recruitment / Executive Search</SelectItem>
                                        <SelectItem value="real-estate">Real Estate & Portfolio Management</SelectItem>
                                        <SelectItem value="design">Interior Design & Projects</SelectItem>
                                        <SelectItem value="other">General Partnership Inquiry</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Message</label>
                                <Textarea
                                    placeholder="Tell us how we can help..."
                                    className="min-h-[150px] bg-background resize-none"
                                    disabled={maintenanceMode && !isAdmin}
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    required
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-14 text-lg font-bold"
                                disabled={(maintenanceMode && !isAdmin) || isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Sending...
                                    </>
                                ) : maintenanceMode && !isAdmin ? (
                                    "Portal Maintenance"
                                ) : (
                                    "Send Message"
                                )}
                            </Button>
                        </form>
                    </motion.div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Contact;
