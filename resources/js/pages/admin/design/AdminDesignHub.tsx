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
    Sliders,
    Zap,
    Quote
} from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import MediaPickerModal from "@/components/media/MediaPickerModal";

const AdminDesignHub = () => {
    const { isStaff } = useAuth();
    const { refetch: refetchSettings } = useSettings('design');
    const { getSetting: getAccessSetting } = useSettings('access');
    const [isLoading, setIsLoading] = useState(true);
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
    const [slidersConfig, setSlidersConfig] = useState<any>({});
    const [servicesConfig, setServicesConfig] = useState<any>([]);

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
                if (data.footer_config) setFooterConfig(data.footer_config);
                if (data.heroes_config) setHeroesConfig(data.heroes_config);
                if (data.sliders_config) setSlidersConfig(data.sliders_config);
                if (data.services_config) setServicesConfig(data.services_config);
            } catch (error) {
                toast.error("Failed to load design configurations");
            } finally {
                setIsLoading(false);
            }
        };
        fetchConfig();
    }, []);

    const handleSave = async (key: string, value: any) => {
        try {
            await axios.post("/admin/design/config", { key, value });
            toast.success(`${key.replace('_', ' ')} updated successfully`);
            refetchSettings();
        } catch (error) {
            toast.error("Failed to save changes");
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
                    <TabsList className="bg-card/50 border border-border/40 p-1 flex-wrap h-auto">
                        <TabsTrigger value="navbar" className="gap-2"><Navigation size={16} /> Navbar</TabsTrigger>
                        <TabsTrigger value="footer" className="gap-2"><PanelBottom size={16} /> Footer</TabsTrigger>
                        <TabsTrigger value="heroes" className="gap-2"><ImageIcon size={16} /> Hero Sections</TabsTrigger>
                        <TabsTrigger value="sliders" className="gap-2"><Sliders size={16} /> Sliders & Proof</TabsTrigger>
                        <TabsTrigger value="services" className="gap-2"><Zap size={16} /> Home Services</TabsTrigger>
                    </TabsList>

                    {/* Navbar Editor */}
                    <TabsContent value="navbar" className="space-y-6">
                        <Card className="border-border/40 shadow-none">
                            <CardHeader>
                                <CardTitle className="text-xl">Navigation Links</CardTitle>
                                <CardDescription>Configure primary navigation links and call-to-action</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-4">
                                    <div className="grid grid-cols-3 gap-4 font-semibold text-sm px-1">
                                        <span>Link Name</span>
                                        <span>URL</span>
                                        <span>Type</span>
                                    </div>
                                    {navConfig.links.map((link: any, index: number) => (
                                        <div key={index} className="flex gap-4 items-start bg-secondary/20 p-3 rounded-lg border border-border/50">
                                            <div className="flex-1 space-y-2">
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
                                            <div className="flex-1 space-y-2">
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
                                            <div className="w-[140px] space-y-2">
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
                                                <div className="w-[140px] space-y-2">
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

                                            <div className="pt-6">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-destructive hover:text-destructive/80 shrink-0 mt-1"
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
                                    <div className="grid grid-cols-2 gap-4 bg-secondary/20 p-4 rounded-lg border border-border/50">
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
                                    <Button className="gap-2 px-8" onClick={() => handleSave('nav_config', navConfig)}>
                                        <Save size={16} /> Save Changes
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

                                <div className="grid grid-cols-2 gap-4">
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
                                    <Button className="gap-2 px-8" onClick={() => handleSave('footer_config', footerConfig)}>
                                        <Save size={16} /> Save Changes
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
                                    <CardContent className="pt-6 space-y-4">
                                        <div className="grid md:grid-cols-2 gap-4">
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
                                        <div className="grid md:grid-cols-2 gap-4 pt-2">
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
                                <Button className="gap-2 px-8" onClick={() => handleSave('heroes_config', heroesConfig)}>
                                    <Save size={16} /> Save All Hero Changes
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
                            <CardContent className="space-y-10">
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
                                            <div key={idx} className="p-6 bg-secondary/10 rounded-2xl border border-border/40 space-y-6 relative group">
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

                                                <div className="grid md:grid-cols-[200px_1fr] gap-8">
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
                                                        <div className="grid grid-cols-2 gap-4">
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
                                            <div key={idx} className="flex gap-4">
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
                                    <Button className="gap-2 px-8" onClick={() => handleSave('sliders_config', slidersConfig)}>
                                        <Save size={16} /> Save Slider Configurations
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
                                    <CardHeader className="flex flex-row items-center justify-between pb-2 bg-secondary/10">
                                        <CardTitle className="text-lg">{service.title} Highlight</CardTitle>
                                        <div className="flex gap-2">
                                            <Input
                                                className="w-32 bg-background h-8"
                                                value={service.icon}
                                                onChange={(e) => {
                                                    const newServices = [...servicesConfig];
                                                    newServices[idx].icon = e.target.value;
                                                    setServicesConfig(newServices);
                                                }}
                                            />
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-6 space-y-4">
                                        <div className="space-y-2">
                                            <Label>Title</Label>
                                            <Input
                                                value={service.title}
                                                onChange={(e) => {
                                                    const newServices = [...servicesConfig];
                                                    newServices[idx].title = e.target.value;
                                                    setServicesConfig(newServices);
                                                }}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Description</Label>
                                            <Textarea
                                                value={service.description}
                                                onChange={(e) => {
                                                    const newServices = [...servicesConfig];
                                                    newServices[idx].description = e.target.value;
                                                    setServicesConfig(newServices);
                                                }}
                                                rows={2}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Key Features (comma separated)</Label>
                                            <Input
                                                value={service.features?.join(', ')}
                                                onChange={(e) => {
                                                    const newServices = [...servicesConfig];
                                                    newServices[idx].features = e.target.value.split(',').map((f: string) => f.trim());
                                                    setServicesConfig(newServices);
                                                }}
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                            <div className="flex justify-end pt-4">
                                <Button className="gap-2 px-8" onClick={() => handleSave('services_config', servicesConfig)}>
                                    <Save size={16} /> Save Services Changes
                                </Button>
                            </div>
                        </div>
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
