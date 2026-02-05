import { motion } from "framer-motion";
import { Shield, Zap, Users, CreditCard, Clock, Headphones } from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "Secure & Trusted",
    description: "Enterprise-grade security protects your data and transactions at every step.",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Streamlined workflows get you from request to result in record time.",
  },
  {
    icon: Users,
    title: "One Account",
    description: "Access all services with a single login. No more juggling multiple platforms.",
  },
  {
    icon: CreditCard,
    title: "Transparent Pricing",
    description: "Clear, upfront pricing with no hidden fees. Pay only for what you use.",
  },
  {
    icon: Clock,
    title: "24/7 Availability",
    description: "Book services, track progress, and manage everything on your schedule.",
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    description: "Expert assistance whenever you need it. We're here to help you succeed.",
  },
];

const FeaturesSection = () => {
  return (
    <section className="relative py-20 md:py-28 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/10 to-background" />
      <div className="absolute top-1/2 left-0 w-48 h-48 bg-primary/5 rounded-full blur-3xl -translate-y-1/2" />
      <div className="absolute top-1/2 right-0 w-48 h-48 bg-gold/5 rounded-full blur-3xl -translate-y-1/2" />

      <div className="relative px-8 md:px-12 lg:px-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="text-sm font-medium text-primary tracking-widest uppercase mb-4 block">
            Why Choose A27
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Built for{" "}
            <span className="gradient-text">Excellence</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Experience the A27 difference. Our platform is designed to deliver 
            exceptional service at every touchpoint.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <div className="h-full p-8 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg">
                <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center mb-6 group-hover:bg-primary/10 transition-colors">
                  <feature.icon size={26} className="text-primary" />
                </div>
                <h3 className="font-heading text-xl font-bold mb-3">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
