import { Link, Navigate } from "react-router-dom";
import { Settings, Briefcase, LayoutGrid, ShieldCheck, ChevronRight, Mail, Database, Rocket, Search, Paintbrush } from "lucide-react";
import AdminSettingsLayout from "@/components/admin/AdminSettingsLayout";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

const AdminSettings = () => {
    const { isAdmin } = useAuth();
    if (!isAdmin) return <Navigate to="/dashboard/admin" replace />;

    const settingsModules = [
        {
            name: "General Branding", //> - **Internal Accordions**: We will use the `Accordion` component inside the sub-pages to wrap current `Card` based sections.
            //> - **Persistent Hub**: The main Settings Hub (the list of categories) will remain unchanged as per user preference.
            //> - **Default State**: Sections will be **collapsed by default** to give the user a high-level overview upon entering the page.
            // - **Dual-Mode Branding**: Separate upload slots for Light/Dark logos and favicon.
            // - **Settings Hub**: A compact, card-based central navigation for all admin configurations.
            // - **Collapsible Sections**: Every settings page now uses an `Accordion` to keep groups (Branding, Vetting, Search, etc.) neatly tucked away and collapsed by default.
            description: "Update site logo, favicon, name and support contact.",
            href: "/dashboard/admin/settings/general",
            icon: Settings,
            color: "text-blue-500",
            bgColor: "bg-blue-500/10"
        },
        {
            name: "Recruitment Engine",
            description: "Fine-tune job matching weights and vetting thresholds.",
            href: "/dashboard/admin/settings/recruitment",
            icon: Briefcase,
            color: "text-orange-500",
            bgColor: "bg-orange-500/10"
        },
        {
            name: "Platform Features",
            description: "Enable or disable core business modules (Real Estate, Cleaning).",
            href: "/dashboard/admin/settings/features",
            icon: LayoutGrid,
            color: "text-green-500",
            bgColor: "bg-green-500/10"
        },
        {
            name: "Design Hub",
            description: "Manage site aesthetics, themes, and visual components.",
            href: "/dashboard/admin/design-hub",
            icon: Paintbrush,
            color: "text-pink-500",
            bgColor: "bg-pink-500/10"
        },
        {
            name: "SEO & Meta Tags",
            description: "Manage page titles, descriptions, keywords, and OG images for search engines.",
            href: "/dashboard/admin/settings/seo",
            icon: Search,
            color: "text-teal-500",
            bgColor: "bg-teal-500/10"
        },
        {
            name: "Email System",
            description: "Configure SMTP settings and edit email templates.",
            href: "/dashboard/admin/settings/email",
            icon: Mail,
            color: "text-purple-500",
            bgColor: "bg-purple-500/10"
        },
        {
            name: "System & Security",
            description: "Control maintenance mode and public registration access.", // - [x] Implement bulk update functionality across settings pages
            // - [x] Verify logo/favicon updates and modular settings persistence
            // - [x] Implement collapsible `Accordion` sections in settings sub-pages (Collapsed by default)
            href: "/dashboard/admin/settings/system",
            icon: ShieldCheck,
            color: "text-red-500",
            bgColor: "bg-red-500/10"
        },
        {
            name: "Access Control",
            description: "Manage user roles and staff permissions.",
            href: "/dashboard/admin/settings/access",
            icon: ShieldCheck,
            color: "text-indigo-500",
            bgColor: "bg-indigo-500/10"
        },
        {
            name: "Data Management",
            description: "Export system records or bulk import data via CSV.",
            href: "/dashboard/admin/settings/data-management",
            icon: Database,
            color: "text-amber-500",
            bgColor: "bg-amber-500/10"
        },
        {
            name: "Deploy Management",
            description: "Run migrations, clear caches, and manage deployments.",
            href: "/dashboard/admin/deploy",
            icon: Rocket,
            color: "text-cyan-500",
            bgColor: "bg-cyan-500/10"
        }
    ];

    return (
        <AdminSettingsLayout
            title="Settings Hub"
            description="Manage all platform-wide configurations and business logic from one central location."
        >
            <div className="grid gap-4 max-w-4xl">
                {settingsModules.map((module) => (
                    <Link key={module.href} to={module.href} className="group no-underline">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm hover:bg-secondary/50 transition-all duration-300 border-l-4 border-l-transparent hover:border-l-primary overflow-hidden">
                            <CardContent className="p-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className={`p-2 rounded-xl ${module.bgColor} ${module.color} transition-transform duration-300 group-hover:scale-110 shrink-0`}>
                                            <module.icon size={20} />
                                        </div>
                                        <div className="space-y-0">
                                            <h3 className="text-base font-bold font-heading group-hover:text-primary transition-colors leading-tight">
                                                {module.name}
                                            </h3>
                                            <p className="text-xs text-muted-foreground line-clamp-1">
                                                {module.description}
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight className="text-muted-foreground group-hover:text-primary transition-all duration-300 group-hover:translate-x-1 shrink-0" size={16} />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </AdminSettingsLayout>
    );
};

export default AdminSettings;
