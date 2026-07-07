import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, Home, Sparkles, Globe, ShieldCheck, Users, Building2, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface RegistrationShowcaseProps {
  accountType: "individual" | "company";
}

const RegistrationShowcase: React.FC<RegistrationShowcaseProps> = ({ accountType }) => {
  const content = {
    individual: {
      hero: "Elevate Your Career Trajectory.",
      lead: "Connect with top-tier employers, manage applications, and accelerate your professional growth.",
      features: [
        { 
          icon: Briefcase, 
          title: "Elite Roles", 
          desc: "Access high-tier job opportunities.",
          color: "text-plum" 
        },
        { 
          icon: Home, 
          title: "Smart Match", 
          desc: "AI-driven skill & culture fit.",
          color: "text-blue-500" 
        },
        { 
          icon: Sparkles, 
          title: "Career Tracking", 
          desc: "Seamless application management.",
          color: "text-gold" 
        }
      ]
    },
    company: {
      hero: "Build Your Dream Team. Unrivaled Talent.",
      lead: "The intelligent platform for sourcing, vetting, and hiring elite professionals at scale.",
      features: [
        { 
          icon: Users, 
          title: "Talent Acquisition", 
          desc: "Source & vet top-tier professionals.",
          color: "text-primary" 
        },
        { 
          icon: Building2, 
          title: "Streamlined Hiring", 
          desc: "Automated pipeline management.",
          color: "text-emerald-500" 
        },
        { 
          icon: Zap, 
          title: "Data-Driven Insights", 
          desc: "Advanced recruitment analytics.",
          color: "text-amber-500" 
        }
      ]
    }
  };

  const active = content[accountType];
  
  // Create a tripled features list for seamless infinite looping
  const featuresMarquee = [...active.features, ...active.features, ...active.features];

  return (
    <div className="w-full">
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        
        @media (max-width: 1023px) {
          .mask-fade-both {
            mask-image: linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%);
            -webkit-mask-image: linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%);
          }
        }
      `}</style>
      
      <AnimatePresence mode="wait">
        <motion.div
          key={accountType}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col space-y-8"
        >
          {/* Balanced Hero Anchor - Hidden on Mobile */}
          <div className="hidden lg:block space-y-4 px-1">
             <motion.h2 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.2 }}
               className="text-4xl font-heading font-black dark:text-white text-black leading-[1.2] tracking-tight"
             >
               {active.hero}
             </motion.h2>
             <motion.p
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               transition={{ delay: 0.4 }}
               className="text-[15px] dark:text-white/40 text-black/40 font-medium leading-relaxed max-w-sm"
             >
               {active.lead}
             </motion.p>
          </div>

          {/* Capability Section */}
          <div className="relative overflow-hidden lg:overflow-visible">
            {/* Desktop Vertical View */}
            <div className="hidden lg:flex flex-col space-y-6 pl-1">
              {active.features.map((feature, idx) => (
                <motion.div
                  key={`${feature.title}-desktop`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + (idx * 0.1) }}
                  className="flex items-start gap-6 group"
                >
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 shrink-0",
                    feature.color
                  )}>
                    <feature.icon size={20} strokeWidth={2} />
                  </div>
                  <div className="space-y-1 pt-1.5">
                    <h4 className="text-[14px] font-bold dark:text-white text-black tracking-tight">{feature.title}</h4>
                    <p className="text-[11px] dark:text-white/40 text-black/40 font-medium max-w-sm">{feature.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Mobile Auto-Scrolling Marquee */}
            <div className="lg:hidden w-full mask-fade-both overflow-hidden py-2">
              <motion.div 
                className="flex gap-4 w-max"
                animate={{ x: ["0%", "-33.333%"] }}
                transition={{
                  x: {
                    repeat: Infinity,
                    repeatType: "loop",
                    duration: 20,
                    ease: "linear",
                  },
                }}
              >
                {featuresMarquee.map((feature, idx) => (
                  <div
                    key={`${feature.title}-${idx}`}
                    className="flex flex-row items-center gap-4 min-w-[240px] shrink-0"
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-2xl flex items-center justify-center bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 shrink-0",
                      feature.color
                    )}>
                      <feature.icon size={18} strokeWidth={2} />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="text-[13px] font-bold dark:text-white text-black tracking-tight whitespace-nowrap">{feature.title}</h4>
                      <p className="text-[10px] dark:text-white/30 text-black/40 font-medium whitespace-nowrap">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Trust Indicators - Hidden on mobile to keep marquee clean */}
      <div className="hidden lg:flex mt-12 pt-6 border-t border-black/5 dark:border-white/5 items-center gap-8 opacity-20 grayscale pointer-events-none">
        <div className="flex items-center gap-2">
           <Globe size={14} />
           <span className="text-[9px] font-bold tracking-wider text-black dark:text-white">Unified Hub</span>
        </div>
        <div className="flex items-center gap-2">
           <ShieldCheck size={14} />
           <span className="text-[9px] font-bold tracking-wider text-black dark:text-white">Verified</span>
        </div>
      </div>
    </div>
  );
};

export default RegistrationShowcase;
