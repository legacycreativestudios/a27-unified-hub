import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import BoxedLayout from "@/components/layout/BoxedLayout";
import { Input } from "@/components/ui/input";
import { Search, HelpCircle, MessageCircle, BookOpen, Briefcase, Key } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

const categories = [
    { title: "Getting Started", icon: Key, count: 5 },
    { title: "Recruitment", icon: Briefcase, count: 8 },
    { title: "Account & Billing", icon: BookOpen, count: 4 },
    { title: "Technical Support", icon: HelpCircle, count: 6 },
];

const faqs = [
    {
        question: "How do I apply for a job?",
        answer: "To apply for a job, navigate to the Jobs section, select the position you are interested in, and click the 'Apply Now' button. You will need to complete your profile and upload your CV before applying."
    },
    {
        question: "What are the commission fees for recruiters?",
        answer: "A27 Global Services charges a 50% commission on the candidate's first month's salary upon successful placement. This fee covers our extensive vetting, matching, and platform maintenance costs."
    },
    {
        question: "Is my personal data secure?",
        answer: "Yes, we use industry-standard encryption and security protocols to protect your data. For more details, please review our Privacy Policy."
    },
    {
        question: "How can I contact an employer directly?",
        answer: "To ensure professional standards and project integrity, all initial communications between candidates and employers are handled through the A27 platform's internal messaging and interview system."
    }
];

const HelpCenter = () => {
    useSEO({
        title: 'Help Center',
        description: 'Find answers to frequently asked questions about A27 Global Services. Get help with getting started, recruitment, billing, and technical support.',
        canonicalPath: '/help',
    });
    const [searchQuery, setSearchQuery] = useState("");

    const filteredFaqs = faqs.filter(faq =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <BoxedLayout>
            <Navbar />

            <div className="bg-secondary/20 border-b border-border/50 py-20">
                <div className="container mx-auto px-4 text-center max-w-3xl">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl md:text-5xl font-heading font-medium mb-6"
                    >
                        How can we <span className="text-plum">help you</span> today?
                    </motion.h1>
                    <div className="relative mt-10">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search for articles, guides, or questions..."
                            className="h-14 pl-12 rounded-xl bg-background border-border/60 text-lg shadow-lg shadow-gold/5"
                        />
                    </div>
                </div>
            </div>

            <div className="container mx-auto py-20 px-4 max-w-6xl">
                <div className="grid md:grid-cols-4 gap-6 mb-20">
                    {categories.map((category, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="p-8 border border-border/50 rounded-2xl bg-background hover:bg-secondary/10 transition-all cursor-pointer group"
                        >
                            <div className="p-3 rounded-xl bg-plum/10 text-plum w-fit mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                <category.icon size={24} />
                            </div>
                            <h3 className="text-lg font-heading font-medium mb-2">{category.title}</h3>
                            <p className="text-sm text-muted-foreground">{category.count} Articles</p>
                        </motion.div>
                    ))}
                </div>

                <div className="grid lg:grid-cols-3 gap-16">
                    <div className="lg:col-span-2">
                        <h2 className="text-3xl font-heading font-medium mb-8">Frequently Asked <span className="text-plum">Questions</span></h2>

                        {filteredFaqs.length > 0 ? (
                            <Accordion type="single" collapsible className="w-full space-y-4">
                                {filteredFaqs.map((faq, index) => (
                                    <AccordionItem key={index} value={`item-${index}`} className="border border-border/50 rounded-xl px-4 bg-background overflow-hidden">
                                        <AccordionTrigger className="text-left font-medium hover:no-underline text-lg">
                                            {faq.question}
                                        </AccordionTrigger>
                                        <AccordionContent className="text-muted-foreground text-base leading-relaxed pb-6">
                                            {faq.answer}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        ) : (
                            <div className="py-20 text-center border border-dashed border-border rounded-2xl">
                                <HelpCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                                <h3 className="text-lg font-medium">No results found</h3>
                                <p className="text-muted-foreground">Try searching for different keywords.</p>
                            </div>
                        )}
                    </div>

                    <div className="space-y-8">
                        <div className="p-8 bg-primary rounded-2xl text-primary-foreground shadow-xl shadow-primary/20">
                            <h3 className="text-2xl font-heading font-medium mb-4">Still need help?</h3>
                            <p className="mb-8 opacity-90 leading-relaxed">
                                Our support team is available 24/7 to help you with any issues or questions.
                            </p>
                            <div className="space-y-4">
                                <button className="w-full flex items-center justify-center gap-2 h-12 bg-background text-foreground rounded-lg font-medium hover:bg-secondary transition-colors">
                                    <MessageCircle size={18} />
                                    Live Chat
                                </button>
                                <button className="w-full flex items-center justify-center gap-2 h-12 bg-primary-foreground/10 text-primary-foreground border border-primary-foreground/20 rounded-lg font-medium hover:bg-primary-foreground/20 transition-colors">
                                    <HelpCircle size={18} />
                                    Open a Ticket
                                </button>
                            </div>
                        </div>

                        <div className="p-8 border border-border/50 rounded-2xl bg-secondary/10">
                            <h4 className="font-heading font-medium mb-4">Latest Updates</h4>
                            <ul className="space-y-4">
                                <li className="text-sm">
                                    <span className="text-plum font-bold block mb-1">Jan 28, 2026</span>
                                    <p className="text-muted-foreground">New vetting system released for candidates.</p>
                                </li>
                                <li className="text-sm">
                                    <span className="text-plum font-bold block mb-1">Jan 15, 2026</span>
                                    <p className="text-muted-foreground">Commission structures updated for 2026.</p>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </BoxedLayout>
    );
};

export default HelpCenter;
