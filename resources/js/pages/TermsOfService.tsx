import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import BoxedLayout from "@/components/layout/BoxedLayout";
import { Gavel, Scale, FileCheck, AlertCircle } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";

const TermsOfService = () => {
    useSEO({
        title: 'Terms of Service',
        description: 'Review the terms of service for A27 Global Services. Understand your obligations, professional standards, and our commitment to a secure ecosystem.',
        canonicalPath: '/terms',
    });
    const terms = [
        {
            title: "1. Acceptance of Terms",
            icon: FileCheck,
            content: "By accessing or using the A27 Global Services platform, you agree to be bound by these Terms of Service. If you do not agree to all of these terms, do not use our services."
        },
        {
            title: "2. User Obligations",
            icon: Scale,
            content: "You are responsible for maintaining the confidentiality of your account and password. You agree to provide accurate, current, and complete information during the registration process and to update such information to keep it accurate."
        },
        {
            title: "3. Professional Standards",
            icon: Gavel,
            content: "All users, including employers and candidates, agree to maintain professional conduct and strictly adhere to our community guidelines. Any form of harassment, discrimination, or fraudulent activity is strictly prohibited."
        },
        {
            title: "4. Limitation of Liability",
            icon: AlertCircle,
            content: "A27 Global Services shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your access to or use of our premium services."
        }
    ];

    return (
        <BoxedLayout>
            <Navbar />

            <div className="container mx-auto py-20 px-4 max-w-4xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-4xl md:text-6xl font-heading font-medium mb-6">Terms of <span className="text-plum">Service</span></h1>
                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                        Our terms are designed to ensure a secure, transparent, and professional ecosystem for all members of the A27 community.
                    </p>
                    <p className="text-xs text-muted-foreground mt-4 uppercase tracking-widest">Last Updated: January 30, 2026</p>
                </motion.div>

                <div className="space-y-12">
                    {terms.map((term, index) => (
                        <motion.section
                            key={index}
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="p-8 border border-border/50 rounded-2xl bg-secondary/10 hover:bg-secondary/20 transition-colors"
                        >
                            <div className="flex items-center gap-4 mb-4">
                                <div className="p-3 rounded-xl bg-plum/10 text-plum">
                                    <term.icon size={24} />
                                </div>
                                <h2 className="text-2xl font-heading font-medium text-foreground">{term.title}</h2>
                            </div>
                            <p className="text-muted-foreground leading-relaxed text-lg">
                                {term.content}
                            </p>
                        </motion.section>
                    ))}
                </div>

                <div className="mt-20 p-10 rounded-2xl border border-dashed border-border text-center">
                    <h3 className="text-xl font-heading font-medium mb-4">Agreement to Arbitration</h3>
                    <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
                        By using the platform, you agree that any disputes arising from your use of A27 services will be resolved through binding arbitration, rather than in court.
                    </p>
                    <div className="flex justify-center gap-4 text-sm font-medium">
                        <span className="px-4 py-2 bg-secondary/30 rounded-full">Legal Review Required</span>
                        <span className="px-4 py-2 bg-secondary/30 rounded-full">Global Jurisdiction</span>
                    </div>
                </div>
            </div>

            <Footer />
        </BoxedLayout>
    );
};

export default TermsOfService;
