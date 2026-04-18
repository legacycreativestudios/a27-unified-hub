import { Link } from "react-router-dom";
import { useSettings } from "@/hooks/useSettings";
import { useTheme } from "@/components/ThemeProvider";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
  forceTheme?: "dark" | "light";
  textClassName?: string;
}

const Logo = ({ size = "md", showText = true, className, forceTheme, textClassName }: LogoProps) => {
  const { getSetting } = useSettings("general");
  const { theme } = useTheme();

  const sizeClasses = {
    sm: "h-8",
    md: "h-10",
    lg: "h-14",
  };

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-3xl",
  };

  // Determine which logo to use based on theme or forced override
  const effectiveTheme = forceTheme || theme;
  const isDark = effectiveTheme === "dark" || (effectiveTheme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const logoUrl = isDark ? getSetting("site_logo_dark") : getSetting("site_logo_light");
  const siteName = getSetting("site_name", "A27");

  return (
    <Link to="/" className={`flex items-center gap-3 group ${className}`}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={siteName}
          className={`${sizeClasses[size]} w-auto object-contain transition-transform duration-300 group-hover:scale-105`}
        />
      ) : (
        <div className={`${sizeClasses[size]} aspect-square relative`}>
          <div className="absolute inset-0 bg-gradient-to-br from-gold to-gold-dark rounded-lg transform group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`font-heading font-bold text-primary-foreground ${textSizeClasses[size]}`}>
              {siteName.charAt(0)}
            </span>
          </div>
        </div>
      )}

      {showText && (
        <div className={`flex flex-col leading-none ${textClassName || ''}`}>
          <span className={`font-heading font-bold tracking-tight ${textSizeClasses[size]} text-foreground group-hover:text-primary transition-colors uppercase`}>
            {siteName}
          </span>
          {!siteName.toLowerCase().includes("global services") && (
            <span className="text-[9px] text-muted-foreground/60 tracking-[0.2em] uppercase mt-1">
              Global Services
            </span>
          )}
        </div>
      )}
    </Link>
  );
};

export default Logo;
