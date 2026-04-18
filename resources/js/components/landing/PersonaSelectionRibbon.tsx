import React from "react";
import { motion } from "framer-motion";
import { 
  Briefcase, 
  Home, 
  Sparkles, 
  Users, 
  Building2, 
  ShieldCheck, 
  Palette 
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

const PERSONA_GROUPS = [
  {
    name: "INDIVIDUAL",
    className: "text-plum",
    track: "individual",
    actions: [
      { icon: Briefcase, text: "Find Jobs", href: "/jobs" },
      { icon: Home, text: "Browse Homes", href: "/real-estate/properties" },
      { icon: Sparkles, text: "Book Cleaning", href: "/services/cleaning" },
    ]
  },
  {
    name: "ORGANIZATION",
    className: "text-primary",
    track: "company",
    actions: [
      { icon: Building2, text: "Post Openings", href: "/register?type=company" },
      { icon: Users, text: "Hire Talent", href: "/register?type=company" },
      { icon: ShieldCheck, text: "Manage Assets", href: "/services/real-estate" },
      { icon: Palette, text: "Design Spaces", href: "/services/interior-design" },
    ]
  }
];

const PersonaSelectionRibbon = () => {
  const { isAuthenticated } = useAuth();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="w-full max-w-6xl mx-auto mb-12 px-4"
    >
      <div className="flex flex-col items-center">
        {/* Responsive Container: Stack on small, row on large */}
        <div className="w-full flex flex-col md:flex-row items-center md:items-baseline justify-center gap-10 md:gap-0 overflow-x-hidden md:overflow-x-auto no-scrollbar py-4">
          
          {PERSONA_GROUPS.map((group, gIdx) => (
            <React.Fragment key={group.name}>
              <div className="flex flex-col items-center w-full md:w-auto">
                {/* Minimalist Label Above Group - BOLDER */}
                <span className={cn("text-[10px] md:text-[9px] font-black tracking-[0.4em] uppercase opacity-60 mb-6", group.className)}>
                  {group.name}
                </span>

                <div className="flex items-center justify-center gap-0.5 md:gap-0 w-full md:w-auto">
                  {group.actions.map((action, aIdx) => {
                    // If not authenticated, always send to register with the correct track
                    const destination = isAuthenticated 
                      ? action.href 
                      : `/register?type=${group.track}`;

                    return (
                      <React.Fragment key={aIdx}>
                        <Link
                          to={destination}
                          className="group/link flex flex-col items-center justify-center min-w-[85px] md:min-w-[110px] px-2 transition-all duration-300 active:scale-95"
                        >
                          <action.icon 
                            size={20} 
                            strokeWidth={2.5} 
                            className={cn("mb-3 transition-all duration-300 group-hover/link:translate-y-[-2px] group-hover/link:scale-110", group.className)} 
                          />
                          <span className="text-[10px] md:text-[11px] font-bold text-muted-foreground group-hover/link:text-foreground transition-colors text-center whitespace-nowrap">
                            {action.text}
                          </span>
                        </Link>
                        
                        {/* Divider between individual items - Visible on all devices */}
                        {aIdx < group.actions.length - 1 && (
                          <div className="h-5 w-px bg-border/20 shrink-0 mt-1" />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              {/* Main Divider Between Persona Groups - Hidden on Mobile Stacking */}
              {gIdx === 0 && (
                <div className="hidden md:block h-12 w-px bg-border/30 mx-8 self-end mb-2 shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
      
      <p className="text-center mt-12 md:mt-8 text-[10px] text-muted-foreground/40 tracking-[0.5em] uppercase font-black">
        A27 Unified Discovery
      </p>
    </motion.div>
  );
};

export default PersonaSelectionRibbon;
