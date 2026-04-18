import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface HeroSectionProps {
  badge?: string;
  title?: string | React.ReactNode;
  subtitle?: string | React.ReactNode;
  bgImage?: string;
  cta1?: { text: string; href: string } | null;
  cta2?: { text: string; href: string } | null;
  children?: React.ReactNode;
}

const HeroSection = ({
  badge = "A27 Global Services",
  title = <>Exceptional Services for People Who <br className="hidden md:block" /> Value <span className="text-plum">Certainty</span> </>,
  subtitle = "A27 Global Services delivers carefully managed solutions across recruitment, real estate, e-commerce, cleaning, and interior design — with one standard: excellence.",
  bgImage = "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1920",
  cta1 = { text: "Request a Private Consultation", href: "/contact" },
  cta2 = { text: "View Solutions", href: "#capabilities" },
  children
}: HeroSectionProps) => {
  return (
    <section className="relative pt-32 pb-6 md:pt-40 md:pb-8 px-4 md:px-16 overflow-hidden bg-background">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={bgImage}
          alt="Hero Background"
          className="w-full h-full object-cover opacity-40"
          // @ts-ignore
          fetchpriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/95 via-background/50 to-background" />
      </div>

      <div className="container mx-auto max-w-5xl relative z-10 text-center space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-secondary text-primary mb-3 border border-border/50">
            {badge}
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-foreground tracking-tight mb-4 whitespace-pre-line">
            {title}
          </h1>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6 leading-relaxed">
            {subtitle}
          </p>

          {children}
          {(cta1 || cta2) && (
            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-6">
              {cta1 && (
                <Button size="lg" className="h-12 px-10 text-sm bg-primary/90 hover:bg-primary text-primary-foreground font-semibold rounded-full shadow-lg shadow-primary/10 transition-all active:scale-95" asChild>
                  {cta1.href.startsWith('http') ? (
                    <a href={cta1.href}>{cta1.text} <ArrowRight className="ml-2 h-3.5 w-3.5" /></a>
                  ) : (
                    <Link to={cta1.href}>
                      {cta1.text}
                      <ArrowRight className="ml-2 h-3.5 w-3.5" />
                    </Link>
                  )}
                </Button>
              )}
              {cta2 && (
                <Button size="lg" variant="ghost" className="h-12 px-10 text-sm border border-border/40 hover:bg-secondary/50 rounded-full backdrop-blur-md transition-all active:scale-95" asChild>
                  {cta2.href.startsWith('#') || cta2.href.startsWith('http') ? (
                    <a href={cta2.href}>{cta2.text}</a>
                  ) : (
                    <Link to={cta2.href}>{cta2.text}</Link>
                  )}
                </Button>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
