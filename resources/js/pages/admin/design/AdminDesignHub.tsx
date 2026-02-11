import { useState, useEffect } from "react";
import axios from "axios";
import { Navigate } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
    PanelBottom,
    Image as ImageIcon,
    Navigation,
    Save,
    Plus,
    Trash2,
    RefreshCw,
    Quote,
    Copy,
    ExternalLink,
    Layout,
    Globe, // New import
    Briefcase, // New import
    LayoutDashboard, // New import
    Sparkles, // New import
    BookOpen, // New import
    Lock, // New import
} from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import MediaPickerModal from "@/components/media/MediaPickerModal";

const ROUTE_CATEGORIES = [
    {
        name: "Public Pages",
        icon: Globe,
        routes: [
            { name: "Home Page", path: "/" },
            { name: "About Us", path: "/about" },
            { name: "Contact/Support", path: "/contact" },
            { name: "Help Center", path: "/help" },
            { name: "Privacy Policy", path: "/privacy" },
            { name: "Terms of Service", path: "/terms" },
        ]
    },
    {
        name: "Service Modules",
        icon: Briefcase,
        routes: [
            { name: "Recruitment Home", path: "/services/recruitment" },
            { name: "Job Board", path: "/jobs" },
            { name: "Real Estate Home", path: "/services/real-estate" },
            { name: "Properties Browse", path: "/real-estate/properties" },
            { name: "Cleaning Services", path: "/services/cleaning" },
            { name: "Interior Design", path: "/services/interior-design" },
            { name: "E-Commerce", path: "/services/ecommerce" },
        ]
    },
    {
        name: "Dashboard (User)",
        icon: LayoutDashboard,
        routes: [
            { name: "Main Dashboard", path: "/dashboard" },
            { name: "My Profile", path: "/dashboard/profile" },
            { name: "My Applications", path: "/dashboard/recruitment/applications" },
            { name: "Saved Jobs", path: "/dashboard/recruitment/saved" },
            { name: "CV Builder", path: "/dashboard/profile?tab=resume" },
            { name: "My Saved Properties", path: "/dashboard/real-estate/saved" },
            { name: "My Inquiries", path: "/dashboard/real-estate/inquiries" },
        ]
    }
];

const AdminDesignHub = () => {
    const { isStaff } = useAuth();
    const { invalidateSettings } = useSettings('design');
    const { getSetting: getAccessSetting } = useSettings('access');
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState("navbar");

    // Access Check (Staff only allowed if setting is on)
    if (isStaff && getAccessSetting('access.modules.design_hub') !== '1') {
        return <Navigate to="/dashboard" replace />;
    }

    const [navConfig, setNavConfig] = useState<any>({
        links: [],
        cta: { text: "", href: "" },
        quickLinks: [
            { icon: "Briefcase", title: "Job Board", href: "/jobs", description: "Browse latest career opportunities" },
            { icon: "Home", title: "Real Estate", href: "/real-estate/properties", description: "Find your dream property" }
        ]
    });
    const [footerConfig, setFooterConfig] = useState<any>({ description: "", email: "", phone: "", address: "", socials: [] });
    const [heroesConfig, setHeroesConfig] = useState<any>({});
    const [slidersConfig, setSlidersConfig] = useState<any>({
        dashboard_banner: [],
        social_proof: { stats: [], industries: [] },
        testimonials: []
    });
    const [servicesConfig, setServicesConfig] = useState<any>([]);
    const [authConfig, setAuthConfig] = useState<any>({ bgImage: "" });

    // Media Picker State
    const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
    const [activeMediaPage, setActiveMediaPage] = useState<string | null>(null);
    const [activeSliderIndex, setActiveSliderIndex] = useState<number | null>(null);

    // Fetch current config
    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const { data } = await axios.get("/admin/design/config");
                if (data.nav_config) {
                    setNavConfig((prev: any) => ({ ...prev, ...data.nav_config }));
                }
                if (data.footer_config) {
                    setFooterConfig((prev: any) => ({ ...prev, ...data.footer_config }));
                }
                if (data.heroes_config) {
                    setHeroesConfig((prev: any) => ({ ...prev, ...data.heroes_config }));
                }
                if (data.sliders_config) {
                    setSlidersConfig((prev: any) => ({ ...prev, ...data.sliders_config }));
                }
                if (data.services_config) {
                    setServicesConfig(data.services_config);
                }
                if (data.auth_config) {
                    setAuthConfig((prev: any) => ({ ...prev, ...data.auth_config }));
                }
            } catch (error) {
                console.error("Failed to fetch design config:", error);
                toast.error("Failed to load design configurations");
            } finally {
                setIsLoading(false);
            }
        };
        fetchConfig();
    }, []);

    const handleSave = async (key: string, value: any) => {
        if (isLoading) return; // Prevent saving if still loading to avoid overwriting with defaults
        setIsSaving(true);
        try {
            await axios.post("/admin/design/config", { key, value });
            toast.success(`${key.replace('_', ' ')} updated successfully`);
            invalidateSettings();
        } catch (error) {
            toast.error("Failed to save changes");
        } finally {
            setIsSaving(false);
        }
    };

    const handleMediaSelect = (media: any) => {
        const url = Array.isArray(media) ? media[0].url : media.url;

        if (activeSliderIndex !== null) {
            const newConfig = { ...slidersConfig };
            if (!newConfig.dashboard_banner) newConfig.dashboard_banner = [];
            newConfig.dashboard_banner[activeSliderIndex].bgImage = url;
            setSlidersConfig(newConfig);
            setActiveSliderIndex(null);
            setIsMediaPickerOpen(false);
            return;
        }

        if (!activeMediaPage) return;

        if (activeMediaPage === 'auth') {
            setAuthConfig({ ...authConfig, bgImage: url });
            setIsMediaPickerOpen(false);
            setActiveMediaPage(null);
            return;
        }

        const newHeroes = { ...heroesConfig };
        if (newHeroes[activeMediaPage]) {
            newHeroes[activeMediaPage].bgImage = url;
            setHeroesConfig(newHeroes);
        }

        setIsMediaPickerOpen(false);
        setActiveMediaPage(null);
    };

    if (isLoading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-64">
                    <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-6 max-w-6xl mx-auto">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold font-heading">Visual Design Hub</h1>
                        <p className="text-muted-foreground italic">Manage site-wide visual components and content blocks</p>
                    </div>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                    <TabsList className="bg-card/50 border border-border/40 p-1 flex-nowrap h-auto overflow-x-auto justify-start scrollbar-none w-full">
                        <TabsTrigger value="navbar" className="gap-2 shrink-0"><Navigation size={16} /> Navbar</TabsTrigger>
                        <TabsTrigger value="footer" className="gap-2 shrink-0"><PanelBottom size={16} /> Footer</TabsTrigger>
                        <TabsTrigger value="heroes" className="gap-2 shrink-0"><Layout size={16} /> Heroes</TabsTrigger>
                        <TabsTrigger value="sliders" className="gap-2 shrink-0"><ImageIcon size={16} /> Sliders</TabsTrigger>
                        <TabsTrigger value="services" className="gap-2 shrink-0"><Sparkles size={16} /> Services</TabsTrigger>
                        <TabsTrigger value="auth" className="gap-2 shrink-0"><Lock size={16} /> Auth Pages</TabsTrigger>
                        <TabsTrigger value="routes" className="gap-2 shrink-0 border-l border-border/40 ml-2 pl-4"><BookOpen size={16} /> Route Reference</TabsTrigger>
                    </TabsList>

                    {/* Navbar Editor */}
                    <TabsContent value="navbar" className="space-y-6">
                        <Card className="border-border/40 shadow-none">
                            <CardHeader>
                                <CardTitle className="text-xl">Navigation Links</CardTitle>
                                <CardDescription>Configure primary navigation links and call-to-action</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6 px-3 sm:px-6">
                                <div className="space-y-4">
                                    <div className="hidden sm:grid grid-cols-3 gap-4 font-semibold text-sm px-1">
                                        <span>Link Name</span>
                                        <span>URL</span>
                                        <span>Type</span>
                                    </div>
                                    {navConfig.links.map((link: any, index: number) => (
                                        <div key={index} className="flex flex-col sm:flex-row gap-4 items-start bg-secondary/20 p-3 rounded-lg border border-border/50">
                                            <div className="w-full sm:flex-1 space-y-2">
                                                <Label className="text-[10px] uppercase opacity-50">Link Text</Label>
                                                <Input
                                                    value={link.name}
                                                    className="bg-background"
                                                    onChange={(e) => {
                                                        const newLinks = [...navConfig.links];
                                                        newLinks[index].name = e.target.value;
                                                        setNavConfig({ ...navConfig, links: newLinks });
                                                    }}
                                                />
                                            </div>
                                            <div className="w-full sm:flex-1 space-y-2">
                                                <Label className="text-[10px] uppercase opacity-50">{link.type === 'dropdown' ? 'Optional Hover Text' : 'Target URL'}</Label>
                                                <Input
                                                    value={link.href}
                                                    className="bg-background"
                                                    onChange={(e) => {
                                                        const newLinks = [...navConfig.links];
                                                        newLinks[index].href = e.target.value;
                                                        setNavConfig({ ...navConfig, links: newLinks });
                                                    }}
                                                />
                                            </div>
                                            <div className="w-full sm:w-[140px] space-y-2">
                                                <Label className="text-[10px] uppercase opacity-50">Type</Label>
                                                <select
                                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                    value={link.type || "link"}
                                                    onChange={(e) => {
                                                        const newLinks = [...navConfig.links];
                                                        newLinks[index].type = e.target.value;
                                                        // Reset items if switching type
                                                        if (e.target.value === 'link') delete newLinks[index].items;
                                                        setNavConfig({ ...navConfig, links: newLinks });
                                                    }}
                                                >
                                                    <option value="link">Page Link</option>
                                                    <option value="dropdown">Dropdown Menu</option>
                                                </select>
                                            </div>

                                            {link.type === "dropdown" && (
                                                <div className="w-full sm:w-[140px] space-y-2">
                                                    <Label className="text-[10px] uppercase opacity-50">Content Source</Label>
                                                    <select
                                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm border-primary/50"
                                                        value={link.items || ""}
                                                        onChange={(e) => {
                                                            const newLinks = [...navConfig.links];
                                                            newLinks[index].items = e.target.value;
                                                            setNavConfig({ ...navConfig, links: newLinks });
                                                        }}
                                                    >
                                                        <option value="">Select...</option>
                                                        <option value="services">Services</option>
                                                        <option value="quicklinks">Quick Links</option>
                                                    </select>
                                                </div>
                                            )}

                                            <div className="w-full sm:w-auto flex justify-end pt-2 sm:pt-6">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-destructive hover:text-destructive/80 shrink-0"
                                                    onClick={() => {
                                                        const newLinks = navConfig.links.filter((_: any, i: number) => i !== index);
                                                        setNavConfig({ ...navConfig, links: newLinks });
                                                    }}
                                                >
                                                    <Trash2 size={16} />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="gap-2"
                                        onClick={() => setNavConfig({ ...navConfig, links: [...navConfig.links, { name: "New Link", href: "/", type: "link" }] })}
                                    >
                                        <Plus size={14} /> Add Link
                                    </Button>
                                </div>

                                <div className="pt-8 border-t border-border/40 space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <Label className="text-lg font-semibold">Quick Links Dropdown Content</Label>
                                            <p className="text-xs text-muted-foreground">Manage the detailed items shown in the "Quicklinks" dropdown</p>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="gap-2"
                                            onClick={() => {
                                                const newQuickLinks = [...(navConfig.quickLinks || [])];
                                                newQuickLinks.push({ icon: "Link", title: "New Item", href: "/", description: "Item description" });
                                                setNavConfig({ ...navConfig, quickLinks: newQuickLinks });
                                            }}
                                        >
                                            <Plus size={14} /> Add Quicklink
                                        </Button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {(navConfig.quickLinks || []).map((ql: any, index: number) => (
                                            <div key={index} className="bg-secondary/10 p-4 rounded-xl border border-border/40 space-y-4 relative group">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="absolute top-2 right-2 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                                    onClick={() => {
                                                        const newQL = navConfig.quickLinks.filter((_: any, i: number) => i !== index);
                                                        setNavConfig({ ...navConfig, quickLinks: newQL });
                                                    }}
                                                >
                                                    <Trash2 size={16} />
                                                </Button>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label className="text-xs font-semibold">Icon (Lucide Name)</Label>
                                                        <Input
                                                            value={ql.icon}
                                                            onChange={(e) => {
                                                                const newQL = [...navConfig.quickLinks];
                                                                newQL[index].icon = e.target.value;
                                                                setNavConfig({ ...navConfig, quickLinks: newQL });
                                                            }}
                                                            placeholder="Briefcase, Home, etc."
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-xs font-semibold">Title</Label>
                                                        <Input
                                                            value={ql.title}
                                                            onChange={(e) => {
                                                                const newQL = [...navConfig.quickLinks];
                                                                newQL[index].title = e.target.value;
                                                                setNavConfig({ ...navConfig, quickLinks: newQL });
                                                            }}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label className="text-xs font-semibold">Description</Label>
                                                    <Input
                                                        value={ql.description}
                                                        onChange={(e) => {
                                                            const newQL = [...navConfig.quickLinks];
                                                            newQL[index].description = e.target.value;
                                                            setNavConfig({ ...navConfig, quickLinks: newQL });
                                                        }}
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <Label className="text-xs font-semibold">Target URL</Label>
                                                    <Input
                                                        value={ql.href}
                                                        onChange={(e) => {
                                                            const newQL = [...navConfig.quickLinks];
                                                            newQL[index].href = e.target.value;
                                                            setNavConfig({ ...navConfig, quickLinks: newQL });
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-border/40 space-y-4">
                                    <Label className="text-lg font-semibold">Call to Action (CTA)</Label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-secondary/20 p-4 rounded-lg border border-border/50">
                                        <div className="space-y-2">
                                            <Label>Button Text</Label>
                                            <Input
                                                className="bg-background"
                                                value={navConfig.cta.text}
                                                onChange={(e) => setNavConfig({ ...navConfig, cta: { ...navConfig.cta, text: e.target.value } })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Button URL</Label>
                                            <Input
                                                className="bg-background"
                                                value={navConfig.cta.href}
                                                onChange={(e) => setNavConfig({ ...navConfig, cta: { ...navConfig.cta, href: e.target.value } })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end pt-4">
                                    <Button className="gap-2 px-8" onClick={() => handleSave('nav_config', navConfig)} disabled={isSaving}>
                                        {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save size={16} />}
                                        {isSaving ? "Saving..." : "Save Changes"}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Footer Editor */}
                    <TabsContent value="footer" className="space-y-6">
                        <Card className="border-border/40 shadow-none">
                            <CardHeader>
                                <CardTitle className="text-xl">Footer Content</CardTitle>
                                <CardDescription>Manage brand info, contact details and socials</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <Label>Brand Description</Label>
                                    <Textarea
                                        value={footerConfig.description}
                                        onChange={(e) => setFooterConfig({ ...footerConfig, description: e.target.value })}
                                        rows={3}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Support Email</Label>
                                        <Input
                                            value={footerConfig.email}
                                            onChange={(e) => setFooterConfig({ ...footerConfig, email: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Support Phone</Label>
                                        <Input
                                            value={footerConfig.phone}
                                            onChange={(e) => setFooterConfig({ ...footerConfig, phone: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>Office Address</Label>
                                    <Input
                                        value={footerConfig.address}
                                        onChange={(e) => setFooterConfig({ ...footerConfig, address: e.target.value })}
                                    />
                                </div>

                                <div className="flex justify-end pt-4">
                                    <Button className="gap-2 px-8" onClick={() => handleSave('footer_config', footerConfig)} disabled={isSaving}>
                                        {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save size={16} />}
                                        {isSaving ? "Saving..." : "Save Changes"}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Hero Sections Editor */}
                    <TabsContent value="heroes" className="space-y-6">
                        <div className="grid gap-6">
                            {Object.entries(heroesConfig).map(([page, config]: [string, any]) => (
                                <Card key={page} className="border-border/40 shadow-none">
                                    <CardHeader className="bg-secondary/10">
                                        <CardTitle className="text-lg capitalize">{page.replace('-', ' ')} Page Hero</CardTitle>
                                    </CardHeader>
                                    <CardContent className="pt-6 space-y-4 px-3 sm:px-6">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>Badge Text</Label>
                                                <Input
                                                    value={config.badge}
                                                    onChange={(e) => {
                                                        const newHeroes = { ...heroesConfig };
                                                        newHeroes[page].badge = e.target.value;
                                                        setHeroesConfig(newHeroes);
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Background Image</Label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        value={config.bgImage}
                                                        onChange={(e) => {
                                                            const newHeroes = { ...heroesConfig };
                                                            newHeroes[page].bgImage = e.target.value;
                                                            setHeroesConfig(newHeroes);
                                                        }}
                                                        placeholder="Image URL or select from library"
                                                    />
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        type="button"
                                                        onClick={() => {
                                                            setActiveMediaPage(page);
                                                            setIsMediaPickerOpen(true);
                                                        }}
                                                    >
                                                        <ImageIcon size={18} />
                                                    </Button>
                                                </div>
                                                {config.bgImage && (
                                                    <div className="mt-2 relative aspect-[21/9] rounded-lg overflow-hidden border border-border/40 group">
                                                        <img
                                                            src={config.bgImage}
                                                            alt="Hero Preview"
                                                            className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                                        />
                                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                            <span className="text-white text-xs font-medium">Image Preview</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Headline</Label>
                                            <Input
                                                value={config.title}
                                                onChange={(e) => {
                                                    const newHeroes = { ...heroesConfig };
                                                    newHeroes[page].title = e.target.value;
                                                    setHeroesConfig(newHeroes);
                                                }}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Sub-headline</Label>
                                            <Textarea
                                                value={config.subtitle}
                                                onChange={(e) => {
                                                    const newHeroes = { ...heroesConfig };
                                                    newHeroes[page].subtitle = e.target.value;
                                                    setHeroesConfig(newHeroes);
                                                }}
                                                rows={2}
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                            <div className="p-3 bg-secondary/20 rounded-lg border border-border/40 space-y-2">
                                                <Label className="text-xs uppercase tracking-wider opacity-60">Primary Button (CTA 1)</Label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        placeholder="Text"
                                                        value={config.cta1?.text}
                                                        onChange={(e) => {
                                                            const newHeroes = { ...heroesConfig };
                                                            newHeroes[page].cta1 = { ...newHeroes[page].cta1, text: e.target.value };
                                                            setHeroesConfig(newHeroes);
                                                        }}
                                                    />
                                                    <Input
                                                        placeholder="URL"
                                                        value={config.cta1?.href}
                                                        onChange={(e) => {
                                                            const newHeroes = { ...heroesConfig };
                                                            newHeroes[page].cta1 = { ...newHeroes[page].cta1, href: e.target.value };
                                                            setHeroesConfig(newHeroes);
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                            {config.cta2 && (
                                                <div className="p-3 bg-secondary/20 rounded-lg border border-border/40 space-y-2">
                                                    <Label className="text-xs uppercase tracking-wider opacity-60">Secondary Button (CTA 2)</Label>
                                                    <div className="flex gap-2">
                                                        <Input
                                                            placeholder="Text"
                                                            value={config.cta2?.text}
                                                            onChange={(e) => {
                                                                const newHeroes = { ...heroesConfig };
                                                                newHeroes[page].cta2 = { ...newHeroes[page].cta2, text: e.target.value };
                                                                setHeroesConfig(newHeroes);
                                                            }}
                                                        />
                                                        <Input
                                                            placeholder="URL"
                                                            value={config.cta2?.href}
                                                            onChange={(e) => {
                                                                const newHeroes = { ...heroesConfig };
                                                                newHeroes[page].cta2 = { ...newHeroes[page].cta2, href: e.target.value };
                                                                setHeroesConfig(newHeroes);
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                            <div className="flex justify-end pt-4">
                                <Button className="gap-2 px-8" onClick={() => handleSave('heroes_config', heroesConfig)} disabled={isSaving}>
                                    {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save size={16} />}
                                    {isSaving ? "Saving..." : "Save All Hero Changes"}
                                </Button>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Sliders & Social Proof Editor */}
                    <TabsContent value="sliders" className="space-y-6">
                        <Card className="border-border/40 shadow-none">
                            <CardHeader>
                                <CardTitle className="text-xl">Social Proof & Stats</CardTitle>
                                <CardDescription>Manage industry trust and platform metrics</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-10 px-3 sm:px-6">
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <Label className="text-lg font-semibold italic">Dashboard Sliders (Banners)</Label>
                                            <p className="text-xs text-muted-foreground">Manage the sliding banners shown on the user dashboard. Background images take precedence over colors.</p>
                                            <p className="text-[10px] text-primary font-medium uppercase tracking-[0.2em]">Recommended Size: 1600x400px (approx 4:1 ratio)</p>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="gap-2"
                                            onClick={() => {
                                                const newConfig = { ...slidersConfig };
                                                if (!newConfig.dashboard_banner) newConfig.dashboard_banner = [];
                                                newConfig.dashboard_banner.push({ title: "New Banner", description: "", cta: "View More", href: "/", bgImage: "" });
                                                setSlidersConfig(newConfig);
                                            }}
                                        >
                                            <Plus size={14} /> Add Slide
                                        </Button>
                                    </div>

                                    <div className="grid gap-6">
                                        {(slidersConfig.dashboard_banner || []).map((slide: any, idx: number) => (
                                            <div key={idx} className="p-4 sm:p-6 bg-secondary/10 rounded-2xl border border-border/40 space-y-6 relative group">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="absolute top-3 right-3 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                                    onClick={() => {
                                                        const newConfig = { ...slidersConfig };
                                                        newConfig.dashboard_banner = newConfig.dashboard_banner.filter((_: any, i: number) => i !== idx);
                                                        setSlidersConfig(newConfig);
                                                    }}
                                                >
                                                    <Trash2 size={16} />
                                                </Button>

                                                <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8">
                                                    {/* Background Preview/Picker */}
                                                    <div className="space-y-3">
                                                        <Label className="text-xs font-bold uppercase tracking-widest opacity-70">Background Image</Label>
                                                        <div
                                                            className="aspect-video rounded-xl border-2 border-dashed border-border/60 bg-background/50 overflow-hidden cursor-pointer hover:border-primary/50 transition-colors flex items-center justify-center relative group/img"
                                                            onClick={() => {
                                                                setActiveSliderIndex(idx);
                                                                setIsMediaPickerOpen(true);
                                                            }}
                                                        >
                                                            {slide.bgImage ? (
                                                                <>
                                                                    <img src={slide.bgImage} className="w-full h-full object-cover" />
                                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                                                                        <RefreshCw className="text-white h-6 w-6" />
                                                                    </div>
                                                                </>
                                                            ) : (
                                                                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                                    <ImageIcon size={24} />
                                                                    <span className="text-[10px]">Pick Image</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Content Fields */}
                                                    <div className="space-y-4">
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                            <div className="space-y-2">
                                                                <Label className="text-xs">Title (Optional)</Label>
                                                                <Input
                                                                    className="bg-background"
                                                                    value={slide.title}
                                                                    onChange={(e) => {
                                                                        const newConfig = { ...slidersConfig };
                                                                        newConfig.dashboard_banner[idx].title = e.target.value;
                                                                        setSlidersConfig(newConfig);
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className="space-y-2">
                                                                <Label className="text-xs">CTA Button Text (Optional)</Label>
                                                                <Input
                                                                    className="bg-background"
                                                                    value={slide.cta}
                                                                    onChange={(e) => {
                                                                        const newConfig = { ...slidersConfig };
                                                                        newConfig.dashboard_banner[idx].cta = e.target.value;
                                                                        setSlidersConfig(newConfig);
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="space-y-2">
                                                            <Label className="text-xs">Description (Optional)</Label>
                                                            <Input
                                                                className="bg-background"
                                                                value={slide.description}
                                                                onChange={(e) => {
                                                                    const newConfig = { ...slidersConfig };
                                                                    newConfig.dashboard_banner[idx].description = e.target.value;
                                                                    setSlidersConfig(newConfig);
                                                                }}
                                                            />
                                                        </div>

                                                        <div className="space-y-2">
                                                            <Label className="text-xs">Target URL</Label>
                                                            <Input
                                                                className="bg-background"
                                                                value={slide.href}
                                                                onChange={(e) => {
                                                                    const newConfig = { ...slidersConfig };
                                                                    newConfig.dashboard_banner[idx].href = e.target.value;
                                                                    setSlidersConfig(newConfig);
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-4 pt-10 border-t border-border/40">
                                    <Label className="text-base">Impact Statistics</Label>
                                    <div className="grid gap-4">
                                        {slidersConfig.social_proof?.stats?.map((stat: any, idx: number) => (
                                            <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <Input
                                                    value={stat.label}
                                                    onChange={(e) => {
                                                        const newConfig = { ...slidersConfig };
                                                        newConfig.social_proof.stats[idx].label = e.target.value;
                                                        setSlidersConfig(newConfig);
                                                    }}
                                                />
                                                <Input
                                                    value={stat.value}
                                                    onChange={(e) => {
                                                        const newConfig = { ...slidersConfig };
                                                        newConfig.social_proof.stats[idx].value = e.target.value;
                                                        setSlidersConfig(newConfig);
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-4 pt-6 border-t border-border/40">
                                    <Label className="text-base">Featured Industries</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {slidersConfig.social_proof?.industries?.map((ind: string, idx: number) => (
                                            <div key={idx} className="flex items-center gap-2 bg-secondary/30 px-3 py-1 rounded-full border border-border/50">
                                                <span className="text-sm">{ind}</span>
                                                <button
                                                    onClick={() => {
                                                        const newConfig = { ...slidersConfig };
                                                        newConfig.social_proof.industries = newConfig.social_proof.industries.filter((_: any, i: number) => i !== idx);
                                                        setSlidersConfig(newConfig);
                                                    }}
                                                    className="text-muted-foreground hover:text-destructive"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        ))}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 rounded-full"
                                            onClick={() => {
                                                const val = prompt("Enter new industry:");
                                                if (val) {
                                                    const newConfig = { ...slidersConfig };
                                                    newConfig.social_proof.industries.push(val);
                                                    setSlidersConfig(newConfig);
                                                }
                                            }}
                                        >
                                            <Plus size={12} className="mr-1" /> Add
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-6 border-t border-border/40">
                                    <div className="flex items-center gap-2">
                                        <Quote size={18} className="text-primary" />
                                        <Label className="text-base font-semibold">Testimonials</Label>
                                    </div>
                                    <div className="grid gap-6">
                                        {slidersConfig.testimonials?.map((t: any, idx: number) => (
                                            <div key={idx} className="p-4 bg-secondary/20 rounded-xl border border-border/50 space-y-3 relative group">
                                                <button
                                                    onClick={() => {
                                                        const newConfig = { ...slidersConfig };
                                                        newConfig.testimonials = newConfig.testimonials.filter((_: any, i: number) => i !== idx);
                                                        setSlidersConfig(newConfig);
                                                    }}
                                                    className="absolute top-2 right-2 p-2 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                                <div className="grid md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label className="text-xs">Client Name</Label>
                                                        <Input
                                                            className="bg-background"
                                                            value={t.name}
                                                            onChange={(e) => {
                                                                const newConfig = { ...slidersConfig };
                                                                newConfig.testimonials[idx].name = e.target.value;
                                                                setSlidersConfig(newConfig);
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-xs">Role / Company</Label>
                                                        <Input
                                                            className="bg-background"
                                                            value={t.role}
                                                            onChange={(e) => {
                                                                const newConfig = { ...slidersConfig };
                                                                newConfig.testimonials[idx].role = e.target.value;
                                                                setSlidersConfig(newConfig);
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="text-xs">Feedback Content</Label>
                                                    <Textarea
                                                        className="bg-background"
                                                        value={t.content}
                                                        onChange={(e) => {
                                                            const newConfig = { ...slidersConfig };
                                                            newConfig.testimonials[idx].content = e.target.value;
                                                            setSlidersConfig(newConfig);
                                                        }}
                                                        rows={2}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                        <Button
                                            variant="outline"
                                            className="w-full border-dashed"
                                            onClick={() => {
                                                const newConfig = { ...slidersConfig };
                                                newConfig.testimonials.push({ name: "New Client", role: "CEO", content: "Great service!" });
                                                setSlidersConfig(newConfig);
                                            }}
                                        >
                                            <Plus size={16} className="mr-2" /> Add Testimonial
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex justify-end pt-8 border-t border-border/40">
                                    <Button className="gap-2 px-8" onClick={() => handleSave('sliders_config', slidersConfig)} disabled={isSaving}>
                                        {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save size={16} />}
                                        {isSaving ? "Saving..." : "Save Slider Configurations"}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Auth Pages Editor */}
                    <TabsContent value="auth" className="space-y-6">
                        <Card className="border-border/40 shadow-none">
                            <CardHeader>
                                <CardTitle className="text-xl">Authentication Pages</CardTitle>
                                <CardDescription>Customize the look of Login and Signup pages</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6 px-3 sm:px-6">
                                <div className="space-y-4">
                                    <Label className="text-base font-semibold">Background Image</Label>
                                    <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8">
                                        <div className="space-y-3">
                                            <div
                                                className="aspect-[9/16] md:aspect-video rounded-xl border-2 border-dashed border-border/60 bg-background/50 overflow-hidden cursor-pointer hover:border-primary/50 transition-colors flex items-center justify-center relative group/img"
                                                onClick={() => {
                                                    setActiveMediaPage('auth');
                                                    setIsMediaPickerOpen(true);
                                                }}
                                            >
                                                {authConfig.bgImage ? (
                                                    <>
                                                        <img src={authConfig.bgImage} className="w-full h-full object-cover" />
                                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                                                            <RefreshCw className="text-white h-6 w-6" />
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                        <ImageIcon size={24} />
                                                        <span className="text-[10px]">Pick Image</span>
                                                    </div>
                                                )}
                                            </div>
                                            {authConfig.bgImage && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="w-full text-destructive hover:text-destructive h-8 text-xs"
                                                    onClick={() => setAuthConfig({ ...authConfig, bgImage: "" })}
                                                >
                                                    <Trash2 size={12} className="mr-2" /> Remove Image
                                                </Button>
                                            )}
                                        </div>
                                        <div className="space-y-4">
                                            <div className="bg-secondary/10 p-4 rounded-lg border border-border/40 text-sm text-muted-foreground">
                                                <p className="font-semibold mb-2">Preview Tips:</p>
                                                <ul className="list-disc pl-4 space-y-1">
                                                    <li>Use high-resolution images (at least 1920x1080)</li>
                                                    <li>Darker images work better with the light text overlay</li>
                                                    <li>The image will be covered by a semi-transparent gradient</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end pt-4 border-t border-border/40">
                                    <Button className="gap-2 px-8" onClick={() => handleSave('auth_config', authConfig)} disabled={isSaving}>
                                        {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save size={16} />}
                                        {isSaving ? "Saving..." : "Save Changes"}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Services Editor */}
                    <TabsContent value="services" className="space-y-6">
                        <div className="grid gap-6">
                            {servicesConfig.map((service: any, idx: number) => (
                                <Card key={service.id} className="border-border/40 shadow-none">
                                    <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-2 bg-secondary/10 gap-4">
                                        <CardTitle className="text-lg">{service.title} Highlight</CardTitle>
                                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => {
                                            const newServices = [...servicesConfig];
                                            newServices.splice(idx, 1);
                                            setServicesConfig(newServices);
                                        }}>
                                            <Trash2 size={14} className="mr-2" /> Remove
                                        </Button>
                                    </CardHeader>
                                    <CardContent className="space-y-4 pt-4">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>Title</Label>
                                                <Input value={service.title} onChange={(e) => {
                                                    const newServices = [...servicesConfig];
                                                    newServices[idx].title = e.target.value;
                                                    setServicesConfig(newServices);
                                                }} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Icon (Lucide)</Label>
                                                <Input value={service.icon} onChange={(e) => {
                                                    const newServices = [...servicesConfig];
                                                    newServices[idx].icon = e.target.value;
                                                    setServicesConfig(newServices);
                                                }} />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Description</Label>
                                            <Textarea value={service.description} onChange={(e) => {
                                                const newServices = [...servicesConfig];
                                                newServices[idx].description = e.target.value;
                                                setServicesConfig(newServices);
                                            }} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Features (Comma separated)</Label>
                                            <Input value={service.features.join(", ")} onChange={(e) => {
                                                const newServices = [...servicesConfig];
                                                newServices[idx].features = e.target.value.split(",").map(f => f.trim());
                                                setServicesConfig(newServices);
                                            }} />
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                            <Button variant="outline" className="border-dashed" onClick={() => setServicesConfig([...servicesConfig, { id: Date.now(), title: "New Service", icon: "Sparkles", description: "", features: [] }])}>
                                <Plus size={16} className="mr-2" /> Add Service Card
                            </Button>
                            <div className="flex justify-end pt-4">
                                <Button className="gap-2 px-8" onClick={() => handleSave('services_config', servicesConfig)} disabled={isSaving}>
                                    {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save size={16} />}
                                    {isSaving ? "Saving..." : "Save Changes"}
                                </Button>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Route Reference */}
                    <TabsContent value="routes" className="space-y-6">
                        <Card className="border-border/40 shadow-none">
                            <CardHeader>
                                <CardTitle className="text-xl">System Route Helper</CardTitle>
                                <CardDescription>Use these paths when configuring your Navbar links or Quicklinks</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {ROUTE_CATEGORIES.map((cat, i) => (
                                        <div key={i} className="space-y-4">
                                            <div className="flex items-center gap-2 text-primary font-semibold border-b border-border/40 pb-2">
                                                <cat.icon size={18} />
                                                <span>{cat.name}</span>
                                            </div>
                                            <div className="space-y-2">
                                                {cat.routes.map((route, ri) => (
                                                    <div key={ri} className="flex items-center justify-between group p-2 hover:bg-secondary/20 rounded-lg transition-colors border border-transparent hover:border-border/40">
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-medium">{route.name}</span>
                                                            <code className="text-[10px] text-muted-foreground bg-secondary/30 px-1 py-0.5 rounded w-fit mt-1">{route.path}</code>
                                                        </div>
                                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <Button
                                                                variant="outline"
                                                                size="icon"
                                                                className="h-8 w-8"
                                                                onClick={() => {
                                                                    navigator.clipboard.writeText(route.path);
                                                                    toast.success("Path copied to clipboard");
                                                                }}
                                                            >
                                                                <Copy size={12} />
                                                            </Button>
                                                            <Button
                                                                variant="outline"
                                                                size="icon"
                                                                className="h-8 w-8 text-primary"
                                                                asChild
                                                            >
                                                                <a href={route.path} target="_blank" rel="noopener noreferrer">
                                                                    <ExternalLink size={12} />
                                                                </a>
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="bg-primary/5 border border-primary/20 p-4 rounded-xl flex gap-4 items-start">
                                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                        <BookOpen size={20} />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="font-semibold text-sm">How to use?</h4>
                                        <p className="text-xs text-muted-foreground leading-relaxed">
                                            Click the <strong>Copy</strong> icon next to any route above, then go to the <strong>Navbar</strong> tab and paste it into the <strong>Target URL</strong> field of the link you want to configure.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            <MediaPickerModal
                open={isMediaPickerOpen}
                onOpenChange={setIsMediaPickerOpen}
                onSelect={handleMediaSelect}
                accept="images"
            />
        </DashboardLayout >
    );
};



export default AdminDesignHub;
