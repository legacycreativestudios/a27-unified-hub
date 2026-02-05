import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Layers, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

const reasons = [
    {
        icon: Layers,
        title: "The Unified Advantage",
        description: "Stop juggling five different vendors. Manage Recruitment, Real Estate, and Facility needs from a single, cohesive dashboard."
    },
    {
        icon: ShieldCheck,
        title: "Vetted Excellence",
        description: "We don't use open marketplaces. Every staff member, property, and candidate is rigorously screened against our 50-point quality protocol."
    },
    {
        icon: Clock,
        title: "Time as a Currency",
        description: "Our processes are designed for speed without compromise. We handle the logistics so you can focus on high-leverage decisions."
    }
];

const DifferentiationSection = () => {
    return (
        <section className="py-24 bg-card/30 border-y border-border/50">
            <div className="max-w-7xl mx-auto px-4 md:px-8">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <span className="text-sm font-medium tracking-widest uppercase">
                            Why Choose A27
                        </span>
                        <h2 className="mt-4 text-3xl md:text-5xl font-heading font-medium text-foreground">
                            Complex Problems. <br /> <span className="text-plum">Simplified Solutions.</span>
                        </h2>
                    </motion.div>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {reasons.map((item, index) => (
                        <motion.div
                            key={item.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="p-8 rounded-2xl bg-background border border-border hover:border-gold/30 hover:shadow-lg hover:shadow-gold/5 transition-all group"
                        >
                            <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center mb-6 text-plum group-hover:scale-110 transition-transform">
                                <item.icon className="w-7 h-7" />
                            </div>
                            <h3 className="text-xl font-heading font-medium mb-3">{item.title}</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                {item.description}
                            </p>
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 }}
                    className="mt-16 text-center"
                >
                    <Button variant="outline" className="border-border hover:border-gold text-foreground hover:text-gold" asChild>
                        <Link to="/about">
                            Read Our Story <ArrowRight className="ml-2 w-4 h-4" />
                        </Link>
                    </Button>
                </motion.div>
            </div>
        </section>
    );
};

export default DifferentiationSection;
