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
    name: "CANDIDATES",
    className: "text-plum",
    track: "individual",
    actions: [
      { icon: Briefcase, text: "Find Jobs", href: "/jobs" },
      { icon: ShieldCheck, text: "Build Profile", href: "/register?type=individual" },
    ]
  },
  {
    name: "EMPLOYERS",
    className: "text-primary",
    track: "company",
    actions: [
      { icon: Building2, text: "Post Openings", href: "/register?type=company" },
      { icon: Users, text: "Hire Talent", href: "/register?type=company" },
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
      className="w-full max-w-6xl mx-auto mb-4 px-4"
    >
      <div className="flex flex-col items-center">
        {/* Responsive Container: Keep in single row (4 columns) on all devices */}
        <div className="w-full flex flex-row items-baseline justify-center gap-2 md:gap-0 overflow-x-auto no-scrollbar py-4">
          
          {PERSONA_GROUPS.map((group, gIdx) => (
            <React.Fragment key={group.name}>
              <div className="flex flex-col items-center w-auto">
                {/* Minimalist Label Above Group - BOLDER */}
                <span className={cn("text-[8px] md:text-[9px] font-black tracking-[0.35em] uppercase opacity-60 mb-4 md:mb-6", group.className)}>
                  {group.name}
                </span>

                <div className="flex items-center justify-center gap-0.5 md:gap-0 w-auto">
                  {group.actions.map((action, aIdx) => {
                    // If not authenticated, always send to register with the correct track
                    const destination = isAuthenticated 
                      ? action.href 
                      : `/register?type=${group.track}`;

                    return (
                      <React.Fragment key={aIdx}>
                        <Link
                          to={destination}
                          className="group/link flex flex-col items-center justify-center min-w-[72px] xs:min-w-[85px] md:min-w-[110px] px-1.5 transition-all duration-300 active:scale-95"
                        >
                          <action.icon 
                            size={18} 
                            strokeWidth={2.5} 
                            className={cn("mb-2.5 transition-all duration-300 group-hover/link:translate-y-[-2px] group-hover/link:scale-110", group.className)} 
                          />
                          <span className="text-[9px] md:text-[11px] font-bold text-muted-foreground group-hover/link:text-foreground transition-colors text-center whitespace-nowrap">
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

              {/* Main Divider Between Persona Groups - Visible on all screens */}
              {gIdx === 0 && (
                <div className="h-12 w-px bg-border/30 mx-3 md:mx-8 self-end mb-2 shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
      
      <p className="text-center mt-6 md:mt-4 text-[10px] text-muted-foreground/40 tracking-[0.5em] uppercase font-black">
        A27 Unified Discovery
      </p>
    </motion.div>
  );
};

export default PersonaSelectionRibbon;
