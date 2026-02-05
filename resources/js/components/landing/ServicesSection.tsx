import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Briefcase, Home, Sparkles, Paintbrush, ArrowRight, Users, Building2, ClipboardCheck, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/useSettings";

const iconMap: Record<string, any> = {
  Briefcase: { icon: Briefcase, accent: Users, color: "from-amber-500/20 to-orange-500/20" },
  Home: { icon: Home, accent: Building2, color: "from-blue-500/20 to-cyan-500/20" },
  Sparkles: { icon: Sparkles, accent: ClipboardCheck, color: "from-emerald-500/20 to-green-500/20" },
  Paintbrush: { icon: Paintbrush, accent: Palette, color: "from-purple-500/20 to-pink-500/20" },
};

const ServicesSection = () => {
  const { settings } = useSettings('design');
  const servicesConfig = settings.find(s => s.key === 'services_config')?.value;
  const parsedServices = servicesConfig ? (typeof servicesConfig === 'string' ? JSON.parse(servicesConfig) : servicesConfig) : null;

  const services = parsedServices || [
    {
      id: "recruitment",
      title: "Recruitment",
      description: "Connect with top talent or find your dream job. Our recruitment services bridge the gap between employers and skilled professionals.",
      href: "/services/recruitment",
      icon: "Briefcase",
      features: ["Job Posting", "Talent Search", "Applicant Tracking", "Hiring Support"]
    },
    {
      id: "real-estate",
      title: "Real Estate",
      description: "Discover your perfect property. From residential to commercial, we guide you through every step of your real estate journey.",
      href: "/services/real-estate",
      icon: "Home",
      features: ["Property Listings", "Virtual Tours", "Market Analysis", "Transaction Support"]
    },
    {
      id: "cleaning",
      title: "Cleaning Services",
      description: "Professional cleaning solutions for homes and businesses. Reliable, thorough, and tailored to your specific needs.",
      href: "/services/cleaning",
      icon: "Sparkles",
      features: ["Residential Cleaning", "Commercial Cleaning", "Deep Cleaning", "Regular Maintenance"]
    },
    {
      id: "interior-design",
      title: "Interior Design",
      description: "Transform your space with expert interior design. From concept to completion, we bring your vision to life.",
      href: "/services/interior-design",
      icon: "Paintbrush",
      features: ["Space Planning", "Design Consultation", "3D Visualization", "Project Management"]
    },
  ];

  return (
    <section id="services" className="relative py-20 md:py-28">
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/20 via-background to-background" />

      <div className="relative px-8 md:px-12 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="text-sm font-medium text-primary tracking-widest uppercase mb-4 block">
            Our Services
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-balance">
            Everything You Need, <span className="gradient-text">Under One Roof</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Access all A27 services from a single dashboard. Seamlessly manage your
            recruitment, real estate, cleaning, and design needs.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {services.map((service: any, index: number) => {
            const config = iconMap[service.icon] || iconMap.Briefcase;
            const Icon = config.icon;
            const AccentIcon = config.accent;

            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group relative"
              >
                <div className="relative h-full glass-hover rounded-2xl p-8 overflow-hidden border border-border/50">
                  <div className={`absolute inset-0 bg-gradient-to-br ${config.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-6">
                      <div className="p-4 rounded-2xl bg-secondary group-hover:bg-primary/10 transition-colors">
                        <Icon size={28} className="text-primary" />
                      </div>
                      <AccentIcon size={80} className="text-muted/10 group-hover:text-primary/10 transition-colors" />
                    </div>

                    <h3 className="font-heading text-2xl font-bold mb-3">
                      {service.title}
                    </h3>
                    <p className="text-muted-foreground mb-6 leading-relaxed">
                      {service.description}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {service.features.map((feature: string) => (
                        <span
                          key={feature}
                          className="text-xs px-3 py-1.5 rounded-full bg-secondary/80 text-muted-foreground"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>

                    <Button variant="ghost" className="group/btn p-0 h-auto text-primary hover:bg-transparent" asChild>
                      <Link to={service.href} className="flex items-center gap-2">
                        Learn More
                        <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
