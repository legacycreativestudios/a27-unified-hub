import { useState, useMemo, useEffect } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  Home,
  Sparkles,
  Paintbrush,
  CreditCard,
  Settings,
  Menu,
  X,
  ChevronRight,
  User,
  LogOut as LogOutIcon,
  Users,
  Globe,
  Image,
  Megaphone,
  Inbox,
  Activity,
  BarChart3,
  ShoppingBag
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/layout/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { AnnouncementWidget } from "@/components/announcements/AnnouncementWidget";
import { useUnsavedChangesContext } from "@/contexts/UnsavedChangesContext";
import { ConfirmationContext } from "@/contexts/ConfirmationContext";
import { useContext } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSettings } from "@/hooks/useSettings";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}


/**
 * ARCHITECTURE NOTE:
 * This Sidebar component handles Role-Based Navigation for the entire platform.
 * 
 * ROLES & STRUCTURE:
 * 1. Admin: Full access + Service-specific management (Recruitment, Real Estate, etc.)
 * 2. Staff: Work Station + Assignment-based access
 * 3. Employer (Organization):
 *    - MUST have 'Recruitment' as a top-level item with sub-items (Jobs, Pipeline, etc.)
 *    - MUST have access to other service modules (Real Estate, Cleaning, etc.)
 * 4. Candidate (Default):
 *    - MUST have 'Recruitment' as a top-level item for candidate tools (My Apps, CV, etc.)
 *    - MUST have access to other service modules.
 * 
 * CRITICAL:
 * - Do NOT remove the 'Recruitment' submenu structure. It is essential for organizing the diverse recruitment features.
 * - Always use 'isCompany' from AuthContext to detect Organizations, NOT just role matching.
 * - Ensure all internal links use <Link> component to avoid full page reloads.
 */
const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, isAdmin, isStaff, isCompany, isLoading } = useAuth();
  const { isDirty, setIsDirty } = useUnsavedChangesContext();
  const confirmContext = useContext(ConfirmationContext);

  const handleSafeNavigation = async (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isDirty && confirmContext) {
      e.preventDefault();
      const confirmed = await confirmContext.confirm({
        title: "Unsaved Changes",
        description: "You have unsaved changes that will be lost. Are you sure you want to leave?",
        confirmText: "Leave Page",
        cancelText: "Stay Here",
        variant: "destructive"
      });

      if (confirmed) {
        setIsDirty(false);
        navigate(href);
        onClose();
      }
    } else {
      onClose();
    }
  };

  const isEmployer = isCompany;
  const { getSetting } = useSettings('features');

  const links = useMemo(() => {
    const isModuleEnabled = (moduleKey: string) => getSetting(`enable_${moduleKey}`) === '1';

    // 1. Admin & Staff Navigation (Unified)
    if (isAdmin || isStaff) {
      return [
        { name: "Overview", href: isAdmin ? "/dashboard/admin" : "/dashboard/staff", icon: LayoutDashboard },
        { name: "User Management", href: "/dashboard/admin/users", icon: Users },

        {
          name: "Recruitment",
          href: "/dashboard/admin/recruitment",
          icon: Briefcase,
          subItems: [
            { name: "Dashboard", href: "/dashboard/admin/recruitment" },
            { name: "Post New Job", href: "/dashboard/admin/jobs/new" },
            { name: "Interviews", href: "/dashboard/admin/recruitment/interviews" },
            { name: "Commissions", href: "/dashboard/admin/recruitment/commissions" },
            ...(isAdmin ? [
              { name: "Attributes", href: "/dashboard/admin/jobs/attributes" },
              { name: "Vetting Settings", href: "/dashboard/admin/recruitment/settings" },
            ] : []),
          ]
        },
        {
          name: "Real Estate",
          href: "/dashboard/admin/real-estate",
          icon: Home,
          subItems: [
            { name: "Dashboard", href: "/dashboard/admin/real-estate" },
            { name: "All Properties", href: "/dashboard/admin/real-estate/properties" },
            { name: "Inquiries", href: "/dashboard/admin/real-estate/inquiries" },
            { name: "Viewings", href: "/dashboard/admin/real-estate/viewings" },
          ]
        },
        {
          name: "Ecommerce",
          href: "/dashboard/admin/ecommerce",
          icon: ShoppingBag,
          subItems: [
            { name: "Dashboard", href: "/dashboard/admin/ecommerce" },
            { name: "Products", href: "/dashboard/admin/ecommerce/products" },
            { name: "Categories", href: "/dashboard/admin/ecommerce/categories" },
            { name: "Orders", href: "/dashboard/admin/ecommerce/orders" },
            ...(isStaff ? [{ name: "Order Queue", href: "/dashboard/staff/ecommerce/orders" }] : []),
          ]
        },
        { name: "Cleaning", href: "/dashboard/admin/cleaning", icon: Sparkles },
        { name: "Interior Design", href: "/dashboard/admin/design", icon: Paintbrush },
        { name: "Universal Inquiries", href: "/dashboard/admin/inquiries", icon: Inbox },

        // Restricted Items (Admin Only)
        ...(isAdmin ? [
          { name: "Finance", href: "/dashboard/admin/finance", icon: CreditCard },
          { name: "Packages", href: "/dashboard/admin/packages", icon: CreditCard },
          { name: "Platform Settings", href: "/dashboard/admin/settings", icon: Settings },
          { name: "System Health", href: "/dashboard/admin/health", icon: Activity },
          { name: "Analytics", href: "/dashboard/admin/analytics", icon: BarChart3 },
        ] : []),

        // Shared Management Tools
        { name: (isAdmin || isStaff) ? "Media Library" : "My Media", href: "/dashboard/admin/media", icon: Image },
        { name: "Announcements", href: "/dashboard/admin/announcements", icon: Megaphone },
      ];
    }

    // 3. Employer (Organization) Navigation
    if (isEmployer) {
      return [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        {
          name: "Recruitment",
          href: "/dashboard/recruitment/employer",
          icon: Briefcase,
          subItems: [
            { name: "Overview", href: "/dashboard/recruitment/employer" },
            { name: "Post New Job", href: "/dashboard/recruitment/jobs/new" },
            { name: "Invitations", href: "/dashboard/recruitment/employer/invitations" },
            { name: "Interviews", href: "/dashboard/recruitment/employer/interviews" },
            { name: "Commissions", href: "/dashboard/recruitment/employer/commissions" },
            { name: "Company Profile", href: "/dashboard/profile" },
          ]
        },

        {
          name: "Real Estate",
          href: "/dashboard/real-estate",
          icon: Home,
          subItems: [
            { name: "Overview", href: "/dashboard/real-estate" },
            { name: "Saved Properties", href: "/dashboard/real-estate/saved" },
            { name: "Inquiries", href: "/dashboard/real-estate/inquiries" },
            { name: "Viewing Tours", href: "/dashboard/real-estate/viewings" },
          ]
        },
        {
          name: "Ecommerce",
          href: "/dashboard/ecommerce",
          icon: ShoppingBag,
          subItems: [
            { name: "Overview",          href: "/dashboard/ecommerce" },
            { name: "My Orders",         href: "/dashboard/ecommerce/orders" },
            { name: "Browse Marketplace", href: "/services/ecommerce" },
          ]
        },
        { name: "Cleaning", href: "/dashboard/cleaning", icon: Sparkles },
        { name: "Interior Design", href: "/dashboard/design", icon: Paintbrush },
        { name: "My Media", href: "/dashboard/media", icon: Image },
        { name: "Announcements", href: "/dashboard/announcements", icon: Megaphone },
        { name: "Settings", href: "/dashboard/settings", icon: Settings },
      ].filter(link => {
        if (link.name === "Recruitment" && !isModuleEnabled('recruitment')) return false;
        if (link.name === "Real Estate" && !isModuleEnabled('real_estate')) return false;
        if (link.name === "Shop" && !isModuleEnabled('ecommerce')) return false;
        if (link.name === "Cleaning" && !isModuleEnabled('cleaning')) return false;
        if (link.name === "Interior Design" && !isModuleEnabled('interior_design')) return false;
        return true;
      });
    }

    // 4. Candidate (Default) Navigation
    return [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      {
        name: "Recruitment",
        href: "/dashboard/recruitment",
        icon: Briefcase,
        subItems: [
          { name: "Overview", href: "/dashboard/recruitment" },
          { name: "My Applications", href: "/dashboard/recruitment/applications" },
          { name: "Invitations", href: "/dashboard/recruitment/invitations" },
          { name: "Saved Jobs", href: "/dashboard/recruitment/saved" },
          { name: "Interviews", href: "/dashboard/recruitment/interviews" },
          { name: "Placement Fees", href: "/dashboard/recruitment/commissions" },
          { name: "CV Builder", href: "/dashboard/profile?tab=resume" },
        ]
      },

      {
        name: "Real Estate",
        href: "/dashboard/real-estate",
        icon: Home,
        subItems: [
          { name: "Overview", href: "/dashboard/real-estate" },
          { name: "Saved Properties", href: "/dashboard/real-estate/saved" },
          { name: "Inquiries", href: "/dashboard/real-estate/inquiries" },
          { name: "Viewing Tours", href: "/dashboard/real-estate/viewings" },
        ]
      },
      {
        name: "Ecommerce",
        href: "/dashboard/ecommerce",
        icon: ShoppingBag,
        subItems: [
          { name: "Overview",          href: "/dashboard/ecommerce" },
          { name: "My Orders",         href: "/dashboard/ecommerce/orders" },
          { name: "Browse Marketplace", href: "/services/ecommerce" },
        ]
      },
      { name: "Cleaning", href: "/dashboard/cleaning", icon: Sparkles },
      { name: "Interior Design", href: "/dashboard/design", icon: Paintbrush },
      { name: "My Media", href: "/dashboard/media", icon: Image },
      { name: "Announcements", href: "/dashboard/announcements", icon: Megaphone },
      { name: "Settings", href: "/dashboard/settings", icon: Settings },
    ].filter(link => {
      if (link.name === "Recruitment" && !isModuleEnabled('recruitment')) return false;
      if (link.name === "Real Estate" && !isModuleEnabled('real_estate')) return false;
      if (link.name === "Shop" && !isModuleEnabled('ecommerce')) return false;
      if (link.name === "Cleaning" && !isModuleEnabled('cleaning')) return false;
      if (link.name === "Interior Design" && !isModuleEnabled('interior_design')) return false;
      return true;
    });

  }, [isAdmin, isStaff, isEmployer, getSetting]);

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  // Auto-expand active group on mount or route change
  // Auto-expand active group on mount or route change
  useEffect(() => {
    // Find which link group should be expanded based on current path
    const activeLink = links.find(link =>
      link.subItems && (
        location.pathname === link.href ||
        location.pathname.startsWith(link.href) ||
        link.subItems.some(sub => location.pathname === sub.href || location.pathname.startsWith(sub.href))
      )
    );

    if (activeLink && !expandedGroups[activeLink.name]) {
      setExpandedGroups(prev => ({
        ...prev,
        [activeLink.name]: true
      }));
    }
  }, [location.pathname, links, expandedGroups]);

  const toggleGroup = (name: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [name]: !prev[name]
    }));
  };




  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 lg:relative z-50 lg:z-0
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        w-72 h-full bg-sidebar border-r border-sidebar-border flex-none
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border flex items-center justify-between">
            <Logo size="sm" />
            <button onClick={onClose} className="lg:hidden text-sidebar-foreground">
              <X size={24} />
            </button>
          </div>

          {/* Main Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {isLoading ? (
              // Show loading skeleton while auth loads
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-12 bg-sidebar-accent/30 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              links.map((link) => {
                const isActive = location.pathname === link.href ||
                  (link.subItems && (
                    location.pathname.startsWith(link.href) ||
                    link.subItems.some(sub => location.pathname === sub.href || location.pathname.startsWith(sub.href))
                  ));

                return (
                  <div key={link.name}>
                    {link.subItems ? (
                      <div
                        onClick={() => toggleGroup(link.name)}
                        className={`
                          flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer
                          ${isActive
                            ? 'bg-sidebar-primary/10 text-sidebar-primary'
                            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                          }
                        `}
                      >
                        <link.icon size={20} />
                        <span className="font-medium">{link.name}</span>
                        <ChevronRight
                          size={16}
                          className={`ml-auto transition-transform duration-200 ${expandedGroups[link.name] ? 'rotate-90' : ''}`}
                        />
                      </div>
                    ) : (
                      <Link
                        to={link.href}
                        onClick={(e) => handleSafeNavigation(e, link.href)}
                        className={`
                          flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                          ${isActive
                            ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                          }
                        `}
                      >
                        <link.icon size={20} />
                        <span className="font-medium">{link.name}</span>
                      </Link>
                    )}

                    {/* Sub-items */}
                    {link.subItems && expandedGroups[link.name] && (
                      <div className="ml-4 pl-4 border-l border-sidebar-border space-y-1 mt-1">
                        {link.subItems.map((subItem) => {
                          const isSubActive = location.pathname === subItem.href;
                          return (
                            <Link
                              key={subItem.name}
                              to={subItem.href}
                              onClick={(e) => handleSafeNavigation(e, subItem.href)}
                              className={`
                                 flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-all
                                 ${isSubActive
                                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                                  : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                                }
                               `}
                            >
                              {subItem.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </nav>

          {/* Bottom Navigation */}
          <div className="p-4 border-t border-sidebar-border space-y-1">
            <button
              onClick={() => logout()}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sidebar-foreground/70 hover:bg-destructive/10 hover:text-destructive transition-all"
            >
              <LogOutIcon size={20} />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

interface DashboardLayoutProps {
  children?: React.ReactNode;
}

import { AutoUpdateManager } from "@/components/AutoUpdateManager";

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isDirty, setIsDirty } = useUnsavedChangesContext();
  const confirmContext = useContext(ConfirmationContext);

  const handleSafeNavigation = async (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isDirty && confirmContext) {
      e.preventDefault();
      const confirmed = await confirmContext.confirm({
        title: "Unsaved Changes",
        description: "You have unsaved changes that will be lost. Are you sure you want to leave?",
        confirmText: "Leave Page",
        cancelText: "Stay Here",
        variant: "destructive"
      });

      if (confirmed) {
        setIsDirty(false);
        navigate(href);
      }
    }
  };

  // Get user initials or default to 'User'
  const userInitials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U';

  return (
    <div className="h-screen bg-background flex justify-center overflow-hidden">
      {/* Background Update Manager (Silent) */}
      <AutoUpdateManager />

      <div className="max-w-[1400px] w-full bg-background border-x border-border/30 h-screen shadow-2xl shadow-black/20 flex overflow-hidden">
        {/* Unified Sidebar: handles desktop (visible/sticky) and mobile (toggleable/fixed) */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 flex flex-col h-screen min-w-0">
          {/* Header */}
          <header className="sticky top-0 z-30 h-16 flex-none border-b border-border bg-background/80 backdrop-blur-xl">
            <div className="flex items-center justify-between h-full px-4 lg:px-6">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 text-foreground"
              >
                <Menu size={24} />
              </button>

              <div className="hidden lg:block" />

              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" asChild>
                  <Link
                    to="/"
                    onClick={(e) => handleSafeNavigation(e, "/")}
                  >
                    <Globe size={18} className="mr-2" />
                    <span className="hidden md:inline">Back to Website</span>
                  </Link>
                </Button>

                <div>
                  <ThemeToggle />
                </div>

                <div className="relative">
                  <NotificationBell />
                </div>

                <div className="relative">
                  <AnnouncementWidget />
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0 overflow-hidden group">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-gold to-gold-dark flex items-center justify-center group-hover:scale-105 transition-transform">
                        <span className="text-sm font-bold text-primary-foreground">
                          {userInitials}
                        </span>
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user?.name}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user?.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link
                        to="/dashboard/profile"
                        className="cursor-pointer"
                        onClick={(e) => handleSafeNavigation(e, "/dashboard/profile")}
                      >
                        <User className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        to="/dashboard/settings"
                        className="cursor-pointer"
                        onClick={(e) => handleSafeNavigation(e, "/dashboard/settings")}
                      >
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Settings</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => logout()} className="cursor-pointer text-destructive focus:text-destructive">
                      <LogOutIcon className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          {/* Independent Scrolling Content Area */}
          <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-sidebar/5">
            {children || <Outlet />}
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
