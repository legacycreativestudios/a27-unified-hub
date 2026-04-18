import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronDown,
  Users,
  Building,
  ShoppingBag,
  Sparkles,
  PenTool,

  AlignRight,
  User,
  Briefcase,
  Home,
  LayoutDashboard,
  Link as LinkIcon,
  Search,
  Settings,
  CreditCard,
  Phone,
  Mail,
  MapPin,
  Globe
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogClose,
  DialogTitle
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

import { useAuth } from "@/contexts/AuthContext";
import Logo from "./Logo";

import { ThemeToggle } from "@/components/ThemeToggle";
import { useSettings } from "@/hooks/useSettings";
import { useCart } from "@/contexts/CartContext";
import CartDrawer from "@/components/ecommerce/CartDrawer";

const DEFAULT_NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "Services", href: "/#services" },
  { name: "Quicklinks", href: "#", type: "dropdown", items: "quicklinks" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

const DEFAULT_QUICK_LINKS = [
  {
    icon: "Briefcase",
    title: "Job Board",
    href: "/jobs",
    description: "Browse latest career opportunities"
  },
  {
    icon: "Home",
    title: "Real Estate",
    href: "/real-estate/properties",
    description: "Find your dream property"
  },
  {
    icon: "Sparkles",
    title: "Cleaning",
    href: "/services/cleaning",
    description: "Professional cleaning services"
  },
  {
    icon: "Paintbrush",
    title: "Interior Design",
    href: "/services/interior-design",
    description: "Atmospheric engineering"
  }
];

const lucideIcons: Record<string, any> = {
  Briefcase, Home, LayoutDashboard, Users, Building, ShoppingBag, Sparkles, PenTool,
  Link: LinkIcon, Search, Settings, CreditCard, Phone, Mail, MapPin, Globe
};

const DynamicIcon = ({ name, className }: { name: string, className?: string }) => {
  const Icon = lucideIcons[name] || LinkIcon;
  return <Icon className={className} />;
};

const services = [
  {
    icon: Users,
    title: "Recruitment",
    href: "/services/recruitment",
    description: "Talent advisory & placement"
  },
  {
    icon: Building,
    title: "Real Estate",
    href: "/services/real-estate",
    description: "Property management & sales"
  },
  {
    icon: ShoppingBag,
    title: "E-Commerce",
    href: "/services/ecommerce",
    description: "Online store solutions"
  },
  {
    icon: Sparkles,
    title: "Cleaning",
    href: "/services/cleaning",
    description: "Professional maintenance"
  },
  {
    icon: PenTool,
    title: "Interior Design",
    href: "/services/interior-design",
    description: "Space planning & decor"
  }
];

const Navbar = () => {
  const { isAuthenticated, user, isAdmin, isStaff } = useAuth();
  const location = useLocation();
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [isQuicklinksOpen, setIsQuicklinksOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { settings: featureSettings, loading: settingsLoading } = useSettings('features');
  const { settings } = useSettings('design');
  const { itemCount } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);

  const isModuleEnabled = (moduleKey: string) => {
    if (isAdmin || isStaff) return true; // Admins and Staff keep access
    if (settingsLoading) return false; // Wait for settings to load
    const setting = featureSettings.find(s => s.key === moduleKey);
    // Default to true if not found, but check for "0" or "false"
    if (!setting) return true;
    return setting.value === "1" || setting.value === "true";
  };

  const serviceToFeatureMap: Record<string, string> = {
    "Recruitment": "enable_recruitment",
    "Real Estate": "enable_real_estate",
    "E-Commerce": "enable_ecommerce",
    "Cleaning": "enable_cleaning",
    "Interior Design": "enable_interior_design"
  };

  const quicklinkToFeatureMap: Record<string, string> = {
    "Job Board": "enable_recruitment",
    "Real Estate": "enable_real_estate",
    "Cleaning": "enable_cleaning",
    "Interior Design": "enable_interior_design"
  };

  const enabledServices = services.filter(s => {
    const featureKey = serviceToFeatureMap[s.title];
    return featureKey ? isModuleEnabled(featureKey) : true;
  });

  const navConfig = settings.find(s => s.key === 'nav_config')?.value;
  const parsedNav = navConfig ? (typeof navConfig === 'string' ? JSON.parse(navConfig) : navConfig) : null;
  const navLinks = parsedNav?.links || DEFAULT_NAV_LINKS;
  
  const rawQuickLinks = parsedNav?.quickLinks || DEFAULT_QUICK_LINKS;
  const quickLinks = rawQuickLinks.filter((ql: any) => {
    const featureKey = quicklinkToFeatureMap[ql.title];
    return featureKey ? isModuleEnabled(featureKey) : true;
  });

  const cta = parsedNav?.cta || { text: "Get Started", href: "/register" };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300 ${scrolled ? "bg-background/80 backdrop-blur-xl border-b border-border/50" : "bg-transparent border-transparent"}`}>

        <nav className="relative w-full mx-auto px-4 md:px-16 py-8 transition-[padding] duration-300">
          <div className="flex items-center justify-between">
            <Logo textClassName="hidden md:flex" />

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center">
              <NavigationMenu>
                <NavigationMenuList className="gap-6">
                  {navLinks.map((link: any) => {
                    if (link.type === "dropdown" && link.items === "services") {
                      return (
                        <NavigationMenuItem key={link.name}>
                          <NavigationMenuTrigger className="bg-transparent hover:bg-transparent focus:bg-transparent data-[state=open]:bg-transparent text-sm font-medium text-muted-foreground hover:text-primary transition-colors h-auto p-0 gap-1">
                            {link.name}
                          </NavigationMenuTrigger>
                          <NavigationMenuContent>
                            <div className="grid w-[400px] gap-3 p-4 bg-background/95 backdrop-blur-xl border border-border/50 rounded-xl">
                              <div className="grid grid-cols-1 gap-1">
                                {enabledServices.map((service) => (
                                  <NavigationMenuLink asChild key={service.title}>
                                    <Link
                                      to={service.href}
                                      className="flex items-start gap-4 p-3 rounded-lg cursor-pointer hover:bg-secondary/50 transition-colors group"
                                    >
                                      <div className="p-2 rounded-md bg-secondary text-plum group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                        <service.icon className="h-5 w-5" />
                                      </div>
                                      <div className="space-y-1">
                                        <span className="text-sm font-medium text-foreground block">
                                          {service.title}
                                        </span>
                                        <span className="text-xs text-muted-foreground block">
                                          {service.description}
                                        </span>
                                      </div>
                                    </Link>
                                  </NavigationMenuLink>
                                ))}
                              </div>
                            </div>
                          </NavigationMenuContent>
                        </NavigationMenuItem>
                      );
                    }

                    if (link.type === "dropdown" && link.items === "quicklinks") {
                      return (
                        <NavigationMenuItem key={link.name}>
                          <NavigationMenuTrigger className="bg-transparent hover:bg-transparent focus:bg-transparent data-[state=open]:bg-transparent text-sm font-medium text-muted-foreground hover:text-primary transition-colors h-auto p-0 gap-1">
                            {link.name}
                          </NavigationMenuTrigger>
                          <NavigationMenuContent>
                            <div className="grid w-[320px] gap-3 p-4 bg-background/95 backdrop-blur-xl border border-border/50 rounded-xl">
                              <div className="grid grid-cols-1 gap-1">
                                {quickLinks.map((ql: any) => (
                                  <NavigationMenuLink asChild key={ql.title}>
                                    <Link
                                      to={ql.href}
                                      className="flex items-start gap-3 p-3 rounded-lg cursor-pointer hover:bg-secondary/50 transition-colors group"
                                    >
                                      <div className="p-2 rounded-md bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                        <DynamicIcon name={ql.icon} className="h-5 w-5" />
                                      </div>
                                      <div className="space-y-1">
                                        <span className="text-sm font-medium text-foreground block">
                                          {ql.title}
                                        </span>
                                        <span className="text-xs text-muted-foreground block">
                                          {ql.description}
                                        </span>
                                      </div>
                                    </Link>
                                  </NavigationMenuLink>
                                ))}
                              </div>
                            </div>
                          </NavigationMenuContent>
                        </NavigationMenuItem>
                      );
                    }

                    return (
                      <NavigationMenuItem key={link.name}>
                        <NavigationMenuLink asChild>
                          <Link
                            to={link.href}
                            className={`text-sm font-medium transition-colors hover:text-primary ${location.pathname === link.href
                              ? "text-primary"
                              : "text-muted-foreground"
                              }`}
                          >
                            {link.name}
                          </Link>
                        </NavigationMenuLink>
                      </NavigationMenuItem>
                    );
                  })}
                </NavigationMenuList>
              </NavigationMenu>
            </div>

            {/* Auth Buttons + Desktop Toggle */}
            <div className="hidden md:flex items-center gap-4">
              {isModuleEnabled('enable_ecommerce') && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="relative"
                  onClick={() => setIsCartOpen(true)}
                >
                  <ShoppingBag size={20} />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground border-2 border-background">
                      {itemCount}
                    </span>
                  )}
                </Button>
              )}
              <ThemeToggle />
              {isAuthenticated ? (
                <Button variant="lux" className="group" asChild>
                  <Link to={isAdmin ? "/dashboard/admin" : isStaff ? "/dashboard/staff" : "/dashboard"}>
                    <LayoutDashboard className="mr-2 h-4 w-4 transition-transform group-hover:rotate-12" />
                    Dashboard
                  </Link>
                </Button>
              ) : (
                <>
                  <Button variant="ghost" asChild>
                    <Link to="/login">Sign In</Link>
                  </Button>
                  <Button variant="lux" asChild>
                    <Link to={cta.href}>{cta.text}</Link>
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu (Dialog) */}
            <div className="md:hidden flex items-center gap-2">
              {isModuleEnabled('enable_ecommerce') && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="relative"
                  onClick={() => setIsCartOpen(true)}
                >
                  <ShoppingBag size={20} />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground border-2 border-background">
                      {itemCount}
                    </span>
                  )}
                </Button>
              )}
              <ThemeToggle />
              <Button variant="ghost" size="icon" className="shrink-0" asChild>
                <Link to={isAuthenticated ? (isAdmin ? "/dashboard/admin" : isStaff ? "/dashboard/staff" : "/dashboard") : "/login"}>
                  <User size={20} />
                </Link>
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" className="shrink-0 h-10 px-2 gap-2">
                    <span className="text-sm font-medium tracking-wide">MENU</span>
                    <AlignRight className="h-6 w-6" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md w-[90vw] p-0 border-none bg-transparent shadow-none">
                  <VisuallyHidden>
                    <DialogTitle>Mobile Menu</DialogTitle>
                  </VisuallyHidden>
                  <div className="bg-background/95 backdrop-blur-3xl border border-border/50 p-6 rounded-2xl flex flex-col gap-6">
                    <div className="flex items-center justify-between mb-2">
                      <Logo />
                      {/* ThemeToggle removed from here as requested */}
                    </div>

                    <div className="flex flex-col gap-2">
                      {navLinks.map((link: any) => (
                        link.type === "dropdown" && link.items === "services" ? (
                          <div key={link.name} className="flex flex-col gap-1">
                            <button
                              onClick={() => setIsServicesOpen(!isServicesOpen)}
                              className="flex items-center justify-between text-lg font-medium p-3 rounded-xl hover:bg-secondary/50 transition-colors text-left"
                            >
                              {link.name}
                              <ChevronDown className={`h-4 w-4 transition-transform ${isServicesOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {isServicesOpen && (
                              <div className="grid grid-cols-1 gap-1 pl-2">
                                {enabledServices.map((service) => (
                                  <DialogClose key={service.title} asChild>
                                    <Link
                                      to={service.href}
                                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors"
                                    >
                                      <div className="p-1.5 rounded-md bg-secondary/50 text-plum">
                                        <service.icon className="h-4 w-4" />
                                      </div>
                                      <span className="text-sm font-medium">{service.title}</span>
                                    </Link>
                                  </DialogClose>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : link.type === "dropdown" && link.items === "quicklinks" ? (
                          <div key={link.name} className="flex flex-col gap-1">
                            <button
                              onClick={() => setIsQuicklinksOpen(!isQuicklinksOpen)}
                              className="flex items-center justify-between text-lg font-medium p-3 rounded-xl hover:bg-secondary/50 transition-colors text-left"
                            >
                              {link.name}
                              <ChevronDown className={`h-4 w-4 transition-transform ${isQuicklinksOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {isQuicklinksOpen && (
                              <div className="grid grid-cols-1 gap-1 pl-2">
                                {quickLinks.map((ql: any) => (
                                  <DialogClose key={ql.title} asChild>
                                    <Link
                                      to={ql.href}
                                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors"
                                    >
                                      <div className="p-1.5 rounded-md bg-secondary/50 text-primary">
                                        <DynamicIcon name={ql.icon} className="h-4 w-4" />
                                      </div>
                                      <span className="text-sm font-medium">{ql.title}</span>
                                    </Link>
                                  </DialogClose>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <DialogClose key={link.name} asChild>
                            <Link
                              to={link.href}
                              className="flex items-center justify-between text-lg font-medium p-3 rounded-xl hover:bg-secondary/50 transition-colors"
                            >
                              {link.name}
                            </Link>
                          </DialogClose>
                        )
                      ))}
                    </div>

                    <div className="flex flex-col gap-3 pt-4 border-t border-border/50">
                      {isAuthenticated ? (
                        <Button variant="lux" className="w-full justify-center group" asChild>
                          <Link to={isAdmin ? "/dashboard/admin" : isStaff ? "/dashboard/staff" : "/dashboard"}>
                            <LayoutDashboard className="mr-2 h-4 w-4 transition-transform group-hover:rotate-12" />
                            Dashboard
                          </Link>
                        </Button>
                      ) : (
                        <>
                          <Button variant="outline" className="w-full justify-center" asChild>
                            <Link to="/login">Sign In</Link>
                          </Button>
                          <Button variant="lux" className="w-full justify-center" asChild>
                            <Link to={cta.href}>{cta.text}</Link>
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </nav>
      </header>
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
};

export default Navbar;
