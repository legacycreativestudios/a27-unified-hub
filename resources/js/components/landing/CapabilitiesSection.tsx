import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
    Users,
    Building,
    ShoppingBag,
    Sparkles,
    PenTool,
    ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";

const services = [
    {
        icon: Users,
        title: "Recruitment & Talent Advisory",
        description: "We help organizations secure people they can trust — professionally vetted, carefully placed, and supported beyond onboarding.",
        href: "/services/recruitment"
    },
    {
        icon: Building,
        title: "Property & Real Estate Services",
        description: "We guide property decisions with discretion, market intelligence, and structured documentation.",
        href: "/services/real-estate"
    },
    {
        icon: ShoppingBag,
        title: "E-Commerce Enablement",
        description: "We design and support online selling systems that are practical, scalable, and commercially sound.",
        href: "/services/ecommerce"
    },
    {
        icon: Sparkles,
        title: "Professional Cleaning Services",
        description: "We maintain environments to standards expected by modern homes and professional workplaces.",
        href: "/services/cleaning"
    },
    {
        icon: PenTool,
        title: "Interior Design & Space Planning",
        description: "We create interiors that balance aesthetics, durability, and purpose.",
        href: "/services/interior-design"
    }
];

const CapabilitiesSection = () => {
    return (
        <section id="capabilities" className="py-24 bg-background">
            <div className="max-w-7xl mx-auto px-4 md:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mb-16"
                >
                    <h2 className="text-3xl md:text-4xl font-heading font-medium text-foreground">Our Solutions</h2>
                </motion.div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {services.map((service, index) => (
                        <motion.div
                            key={service.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            className="group p-8 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5"
                        >
                            <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center mb-6 group-hover:bg-primary/10 transition-colors">
                                <service.icon className="w-6 h-6 text-foreground group-hover:text-primary transition-colors" />
                            </div>

                            <h3 className="text-xl font-heading font-medium mb-3 group-hover:text-primary transition-colors">
                                {service.title}
                            </h3>

                            <p className="text-muted-foreground leading-relaxed mb-6">
                                {service.description}
                            </p>

                            <Button variant="link" className="p-0 h-auto text-primary hover:text-primary/80 group-hover:translate-x-1 transition-transform" asChild>
                                <Link to={service.href}>
                                    Learn more <ArrowRight className="ml-2 w-4 h-4" />
                                </Link>
                            </Button>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section >
    );
};

export default CapabilitiesSection;
