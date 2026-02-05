import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardService } from "@/hooks/useDashboardData";

interface ServiceCardsProps {
    services: DashboardService[];
}

const ServiceCards = ({ services }: ServiceCardsProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
        >
            <h2 className="font-heading text-xl font-bold mb-4">Your Services</h2>
            <div className="grid md:grid-cols-2 gap-6">
                {services.map((service, index) => (
                    <motion.div
                        key={service.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + index * 0.1 }}
                        className="group relative"
                    >
                        <div className="h-full glass-hover rounded-2xl p-6 overflow-hidden">
                            {/* Gradient Background */}
                            <div className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                            <div className="relative z-10">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="p-3 rounded-xl bg-secondary group-hover:bg-primary/10 transition-colors">
                                        <service.icon size={24} className="text-primary" />
                                    </div>
                                    <Link
                                        to={service.href}
                                        className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
                                    >
                                        View All
                                        <ArrowRight size={14} />
                                    </Link>
                                </div>

                                <h3 className="font-heading text-xl font-bold mb-2">
                                    {service.title}
                                </h3>
                                <p className="text-muted-foreground text-sm mb-4">
                                    {service.description}
                                </p>

                                {/* Quick Actions */}
                                <div className="flex flex-wrap gap-2">
                                    {service.actions.map((action) => (
                                        <Button
                                            key={action.label}
                                            variant={action.variant || "secondary"}
                                            size="sm"
                                            asChild
                                            className="text-xs"
                                        >
                                            <Link to={action.href} className="flex items-center gap-1">
                                                <Plus size={14} />
                                                {action.label}
                                            </Link>
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
};

export default ServiceCards;
