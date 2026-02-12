import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import BoxedLayout from "@/components/layout/BoxedLayout";
import { Shield, Lock, Eye, FileText } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";

const PrivacyPolicy = () => {
    useSEO({
        title: 'Privacy Policy',
        description: 'Read the A27 Global Services privacy policy. Learn how we collect, use, and protect your personal data.',
        canonicalPath: '/privacy',
    });
    const sections = [
        {
            title: "1. Information We Collect",
            icon: Eye,
            content: "We collect information you provide directly to us, such as when you create an account, post a job, apply for a position, or communicate with us. This includes your name, email address, physical address, phone number, and professional details."
        },
        {
            title: "2. How We Use Your Information",
            icon: Shield,
            content: "We use the information we collect to provide, maintain, and improve our services, to process transactions, to send you technical notices, and to communicate with you about products, services, and events."
        },
        {
            title: "3. Data Sharing and Disclosure",
            icon: Lock,
            content: "We do not share your personal information with third parties except as described in this policy. We may share information with companies that perform services on our behalf, or as required by law to protect our rights or the safety of others."
        },
        {
            title: "4. Your Choices",
            icon: FileText,
            content: "You may update, correct, or delete information about you at any time by logging into your account. You can also opt-out of receiving promotional communications from us by following the instructions in those messages."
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
                    <h1 className="text-4xl md:text-6xl font-heading font-medium mb-6">Privacy <span className="text-plum">Policy</span></h1>
                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                        Your trust is our most valuable asset. We are committed to protecting your personal data and being transparent about how we use it.
                    </p>
                    <p className="text-xs text-muted-foreground mt-4 uppercase tracking-widest">Last Updated: January 30, 2026</p>
                </motion.div>

                <div className="space-y-12">
                    {sections.map((section, index) => (
                        <motion.section
                            key={index}
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="p-8 border border-border/50 rounded-2xl bg-secondary/10 hover:bg-secondary/20 transition-colors"
                        >
                            <div className="flex items-center gap-4 mb-4">
                                <div className="p-3 rounded-xl bg-plum/10 text-plum">
                                    <section.icon size={24} />
                                </div>
                                <h2 className="text-2xl font-heading font-medium text-foreground">{section.title}</h2>
                            </div>
                            <p className="text-muted-foreground leading-relaxed text-lg">
                                {section.content}
                            </p>
                        </motion.section>
                    ))}
                </div>

                <div className="mt-20 p-10 rounded-2xl bg-primary text-primary-foreground text-center">
                    <h3 className="text-2xl font-heading font-medium mb-4">Questions about our policy?</h3>
                    <p className="mb-8 text-primary-foreground/80 max-w-lg mx-auto">
                        If you have any questions regarding your privacy or data security, our dedicated compliance team is ready to assist you.
                    </p>
                    <a
                        href="mailto:privacy@a27global.com"
                        className="inline-flex h-12 items-center justify-center rounded-md bg-background px-8 text-sm font-medium text-foreground shadow transition-colors hover:bg-secondary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                        Contact Privacy Team
                    </a>
                </div>
            </div>

            <Footer />
        </BoxedLayout>
    );
};

export default PrivacyPolicy;
