import { useState, useEffect } from "react";
import {
    Save,
    Search,
    Globe,
    FileText,
    Eye,
    RotateCcw,
    Plus,
    Trash2,
    Lock,
    BarChart3,
} from "lucide-react";
import AdminSettingsLayout from "@/components/admin/AdminSettingsLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import axios from "axios";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";

// ── Types ────────────────────────────────────────────────────────────
interface SeoData {
    path: string;
    title: string;
    description: string;
    keywords: string;
    og_image: string;
    is_system: boolean;
}

interface SeoSetting {
    key: string;
    value: string; // JSON-encoded SeoData
    label: string;
    description: string;
    group: string;
}

// ── SERP Preview ────────────────────────────────────────────────────
const SerpPreview = ({
    title,
    description,
    url,
}: {
    title: string;
    description: string;
    url: string;
}) => (
    <div className="rounded-xl border border-border/50 bg-white dark:bg-zinc-900 p-4 space-y-1">
        <p className="text-xs text-muted-foreground font-medium flex items-center gap-1">
            <Eye size={12} /> Google SERP Preview
        </p>
        <p className="text-sm text-blue-700 dark:text-blue-400 font-medium truncate">
            {title || "Page Title"}
        </p>
        <p className="text-xs text-green-700 dark:text-green-500 truncate">{url}</p>
        <p className="text-xs text-muted-foreground line-clamp-2">
            {description || "Page description will appear here..."}
        </p>
    </div>
);

// ── Page icon resolver ──────────────────────────────────────────────
const PAGE_ICONS: Record<string, string> = {
    "/": "🏠",
    "/about": "ℹ️",
    "/contact": "📧",
    "/jobs": "💼",
    "/services/recruitment": "🎯",
    "/services/real-estate": "🏡",
    "/services/cleaning": "🧹",
    "/services/interior-design": "🎨",
    "/services/ecommerce": "🛒",
    "/real-estate/properties": "🏢",
    "/help": "❓",
    "/privacy": "🔒",
    "/terms": "📜",
    "/cookies": "🍪",
};

const getIcon = (path: string) => PAGE_ICONS[path] || "📄";

// ── Main Component ──────────────────────────────────────────────────
const AdminSeoSettings = () => {
    const { isAdmin } = useAuth();
    if (!isAdmin) return <Navigate to="/dashboard/admin" replace />;

    const [entries, setEntries] = useState<{ key: string; data: SeoData }[]>([]);
    const [gaId, setGaId] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [showAddModal, setShowAddModal] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [newPage, setNewPage] = useState({
        path: "",
        title: "",
        description: "",
        keywords: "",
        og_image: "",
    });

    const SITE_URL = "https://www.a27globalservices.com";

    // ── Fetch ────────────────────────────────────────────────────────
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch SEO settings
                const seoRes = await axios.get("/admin/settings/all?group=seo");
                const settings: SeoSetting[] = seoRes.data.settings || [];

                const parsed = settings.map((s) => {
                    let data: SeoData;
                    try {
                        data = JSON.parse(s.value);
                    } catch {
                        data = {
                            path: "/",
                            title: s.label || "",
                            description: "",
                            keywords: "",
                            og_image: "",
                            is_system: false,
                        };
                    }
                    return { key: s.key, data };
                });

                // Sort: system entries first (by path), then custom
                parsed.sort((a, b) => {
                    if (a.data.is_system && !b.data.is_system) return -1;
                    if (!a.data.is_system && b.data.is_system) return 1;
                    return a.data.path.localeCompare(b.data.path);
                });

                setEntries(parsed);

                // Fetch GA4 ID
                const analyticsRes = await axios.get(
                    "/admin/settings/all?group=analytics"
                );
                const analyticsList: SeoSetting[] =
                    analyticsRes.data.settings || [];
                const gaEntry = analyticsList.find(
                    (s) => s.key === "ga_measurement_id"
                );
                setGaId(gaEntry?.value || "");
            } catch {
                toast.error("Failed to load SEO settings");
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    // ── Update a field ───────────────────────────────────────────────
    const updateField = (
        key: string,
        field: keyof SeoData,
        value: string
    ) => {
        setEntries((prev) =>
            prev.map((e) =>
                e.key === key
                    ? { ...e, data: { ...e.data, [field]: value } }
                    : e
            )
        );
    };

    // ── Save all ─────────────────────────────────────────────────────
    const handleSave = async () => {
        setIsSaving(true);
        try {
            const settings = [
                ...entries.map((e) => ({
                    key: e.key,
                    value: JSON.stringify(e.data),
                })),
                { key: "ga_measurement_id", value: gaId },
            ];

            await axios.put("/admin/settings/all", { settings });
            toast.success("SEO settings saved successfully");
        } catch {
            toast.error("Failed to save SEO settings");
        } finally {
            setIsSaving(false);
        }
    };

    // ── Add new page ─────────────────────────────────────────────────
    const handleAddPage = async () => {
        if (!newPage.path || !newPage.title) {
            toast.error("Path and Title are required");
            return;
        }
        setIsCreating(true);
        try {
            const res = await axios.post("/admin/settings/seo", newPage);
            const created = res.data.setting;
            const data: SeoData = JSON.parse(created.value);
            setEntries((prev) => [...prev, { key: created.key, data }]);
            setShowAddModal(false);
            setNewPage({
                path: "",
                title: "",
                description: "",
                keywords: "",
                og_image: "",
            });
            toast.success("New page SEO entry created");
        } catch (err: any) {
            toast.error(
                err?.response?.data?.message || "Failed to create entry"
            );
        } finally {
            setIsCreating(false);
        }
    };

    // ── Delete entry ─────────────────────────────────────────────────
    const handleDelete = async (key: string) => {
        if (!confirm("Delete this SEO entry? This cannot be undone.")) return;
        try {
            await axios.delete(`/admin/settings/seo/${key}`);
            setEntries((prev) => prev.filter((e) => e.key !== key));
            toast.success("SEO entry deleted");
        } catch (err: any) {
            toast.error(
                err?.response?.data?.message || "Failed to delete entry"
            );
        }
    };

    // ── Filter ───────────────────────────────────────────────────────
    const filteredEntries = entries.filter(
        (e) =>
            e.data.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            e.data.path.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // ── Loading ──────────────────────────────────────────────────────
    if (isLoading)
        return (
            <AdminSettingsLayout
                title="SEO & Meta Tags"
                description="Loading SEO configuration..."
            >
                <div className="flex items-center justify-center p-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
            </AdminSettingsLayout>
        );

    // ── Render ────────────────────────────────────────────────────────
    return (
        <AdminSettingsLayout
            title="SEO & Meta Tags"
            description="Manage page titles, descriptions, keywords, and Open Graph images. Add custom entries for new pages without code changes."
        >
            <div className="space-y-6">
                {/* ── Google Analytics Config ──────────────────────── */}
                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                    <CardContent className="p-5">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                                <BarChart3
                                    size={20}
                                    className="text-orange-500"
                                />
                            </div>
                            <div>
                                <CardTitle className="text-base">
                                    Google Analytics
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Paste your GA4 Measurement ID to enable
                                    tracking. Leave blank to disable.
                                </CardDescription>
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label
                                htmlFor="ga_id"
                                className="text-sm"
                            >
                                Measurement ID
                            </Label>
                            <Input
                                id="ga_id"
                                value={gaId}
                                onChange={(e) => setGaId(e.target.value)}
                                placeholder="G-XXXXXXXXXX"
                                className="h-11 rounded-lg bg-background max-w-md font-mono"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* ── Search + Add bar ─────────────────────────────── */}
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <div className="relative flex-1">
                        <Search
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                            size={16}
                        />
                        <Input
                            placeholder="Filter pages..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 h-11 rounded-lg bg-background"
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground whitespace-nowrap">
                            {filteredEntries.length} of {entries.length} pages
                        </span>
                        <Button
                            onClick={() => setShowAddModal(true)}
                            className="h-11 rounded-lg gap-2 shadow-md shadow-primary/10"
                        >
                            <Plus size={16} />
                            Add New Page
                        </Button>
                    </div>
                </div>

                {/* ── Per-page accordion ───────────────────────────── */}
                <Accordion type="multiple" className="space-y-3">
                    {filteredEntries.map((entry) => {
                        const data = entry.data;
                        const titleLen = (data.title || "").length;
                        const descLen = (data.description || "").length;

                        return (
                            <AccordionItem
                                key={entry.key}
                                value={entry.key}
                                className="border-none"
                            >
                                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                                    <AccordionTrigger className="px-5 py-3.5 hover:no-underline [&[data-state=open]]:bg-secondary/20 transition-colors border-b border-border/50">
                                        <div className="flex items-center gap-3 w-full">
                                            <span className="text-xl shrink-0">
                                                {getIcon(data.path)}
                                            </span>
                                            <div className="text-left min-w-0 flex-1">
                                                <CardTitle className="text-base leading-tight flex items-center gap-2">
                                                    {data.title ||
                                                        entry.key}
                                                    {data.is_system && (
                                                        <Lock
                                                            size={12}
                                                            className="text-muted-foreground"
                                                        />
                                                    )}
                                                </CardTitle>
                                                <CardDescription className="text-xs truncate">
                                                    {data.path}
                                                </CardDescription>
                                            </div>
                                            <div className="hidden sm:flex items-center gap-2 mr-2 shrink-0">
                                                <span
                                                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${titleLen > 60
                                                            ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                                            : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                        }`}
                                                >
                                                    T:{titleLen}/60
                                                </span>
                                                <span
                                                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${descLen > 160
                                                            ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                                            : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                        }`}
                                                >
                                                    D:{descLen}/160
                                                </span>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="p-0">
                                        <CardContent className="p-5 space-y-5">
                                            {/* SERP Preview */}
                                            <SerpPreview
                                                title={data.title}
                                                description={data.description}
                                                url={`${SITE_URL}${data.path}`}
                                            />

                                            {/* Title */}
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor={`${entry.key}_title`}
                                                    className="flex items-center justify-between"
                                                >
                                                    <span className="flex items-center gap-1.5">
                                                        <FileText
                                                            size={13}
                                                            className="text-muted-foreground"
                                                        />
                                                        Page Title
                                                    </span>
                                                    <span
                                                        className={`text-[11px] font-mono ${titleLen > 60
                                                                ? "text-red-500"
                                                                : "text-muted-foreground"
                                                            }`}
                                                    >
                                                        {titleLen}/60
                                                    </span>
                                                </Label>
                                                <Input
                                                    id={`${entry.key}_title`}
                                                    value={data.title}
                                                    onChange={(e) =>
                                                        updateField(
                                                            entry.key,
                                                            "title",
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="Enter page title"
                                                    className="h-11 rounded-lg bg-background"
                                                />
                                            </div>

                                            {/* Description */}
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor={`${entry.key}_description`}
                                                    className="flex items-center justify-between"
                                                >
                                                    <span className="flex items-center gap-1.5">
                                                        <Globe
                                                            size={13}
                                                            className="text-muted-foreground"
                                                        />
                                                        Meta Description
                                                    </span>
                                                    <span
                                                        className={`text-[11px] font-mono ${descLen > 160
                                                                ? "text-red-500"
                                                                : "text-muted-foreground"
                                                            }`}
                                                    >
                                                        {descLen}/160
                                                    </span>
                                                </Label>
                                                <Textarea
                                                    id={`${entry.key}_description`}
                                                    value={data.description}
                                                    onChange={(e) =>
                                                        updateField(
                                                            entry.key,
                                                            "description",
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="Enter meta description"
                                                    className="min-h-[80px] rounded-lg bg-background resize-y"
                                                    rows={3}
                                                />
                                            </div>

                                            {/* Keywords */}
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor={`${entry.key}_keywords`}
                                                    className="flex items-center gap-1.5"
                                                >
                                                    <Search
                                                        size={13}
                                                        className="text-muted-foreground"
                                                    />
                                                    Keywords
                                                    <span className="text-[11px] text-muted-foreground font-normal">
                                                        (comma-separated)
                                                    </span>
                                                </Label>
                                                <Input
                                                    id={`${entry.key}_keywords`}
                                                    value={data.keywords}
                                                    onChange={(e) =>
                                                        updateField(
                                                            entry.key,
                                                            "keywords",
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="keyword1, keyword2, keyword3"
                                                    className="h-11 rounded-lg bg-background"
                                                />
                                            </div>

                                            {/* OG Image */}
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor={`${entry.key}_og_image`}
                                                    className="flex items-center gap-1.5"
                                                >
                                                    🖼️ OG Image URL
                                                    <span className="text-[11px] text-muted-foreground font-normal">
                                                        (shared on social media)
                                                    </span>
                                                </Label>
                                                <Input
                                                    id={`${entry.key}_og_image`}
                                                    value={data.og_image}
                                                    onChange={(e) =>
                                                        updateField(
                                                            entry.key,
                                                            "og_image",
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="https://example.com/image.jpg"
                                                    className="h-11 rounded-lg bg-background"
                                                />
                                            </div>

                                            {/* Actions row */}
                                            <div className="flex justify-between items-center pt-1">
                                                {!data.is_system ? (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() =>
                                                            handleDelete(
                                                                entry.key
                                                            )
                                                        }
                                                        className="text-muted-foreground hover:text-destructive gap-1.5"
                                                    >
                                                        <Trash2 size={14} />
                                                        Delete Entry
                                                    </Button>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Lock size={11} />{" "}
                                                        System page — cannot be
                                                        deleted
                                                    </span>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => {
                                                        // Clear fields (not path/system flag)
                                                        updateField(
                                                            entry.key,
                                                            "title",
                                                            ""
                                                        );
                                                        updateField(
                                                            entry.key,
                                                            "description",
                                                            ""
                                                        );
                                                        updateField(
                                                            entry.key,
                                                            "keywords",
                                                            ""
                                                        );
                                                        updateField(
                                                            entry.key,
                                                            "og_image",
                                                            ""
                                                        );
                                                        toast.info(
                                                            "Fields cleared — save to apply"
                                                        );
                                                    }}
                                                    className="text-muted-foreground gap-1.5"
                                                >
                                                    <RotateCcw size={14} />
                                                    Clear Fields
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </AccordionContent>
                                </Card>
                            </AccordionItem>
                        );
                    })}
                </Accordion>

                {/* ── Save button ──────────────────────────────────── */}
                <div className="flex justify-end pt-4">
                    <Button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="h-12 px-8 rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95"
                    >
                        {isSaving ? (
                            <div className="flex items-center gap-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                                Saving...
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Save size={18} />
                                Save All Settings
                            </div>
                        )}
                    </Button>
                </div>
            </div>

            {/* ── Add New Page Modal ──────────────────────────────── */}
            <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Plus size={18} /> Add New Page SEO
                        </DialogTitle>
                        <DialogDescription>
                            Enter the page path and SEO details. This creates a
                            new entry that the server will use for meta tags —
                            no code changes needed.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="grid gap-2">
                            <Label htmlFor="new_path">
                                Page Path{" "}
                                <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="new_path"
                                value={newPage.path}
                                onChange={(e) =>
                                    setNewPage((p) => ({
                                        ...p,
                                        path: e.target.value,
                                    }))
                                }
                                placeholder="/my-new-page"
                                className="h-11 rounded-lg font-mono"
                            />
                            <p className="text-xs text-muted-foreground">
                                Relative path starting with /. Example:{" "}
                                <code>/services/new-service</code>
                            </p>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="new_title">
                                Page Title{" "}
                                <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="new_title"
                                value={newPage.title}
                                onChange={(e) =>
                                    setNewPage((p) => ({
                                        ...p,
                                        title: e.target.value,
                                    }))
                                }
                                placeholder="My New Page — A27 Global Services"
                                className="h-11 rounded-lg"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="new_description">
                                Meta Description
                            </Label>
                            <Textarea
                                id="new_description"
                                value={newPage.description}
                                onChange={(e) =>
                                    setNewPage((p) => ({
                                        ...p,
                                        description: e.target.value,
                                    }))
                                }
                                placeholder="Brief description for search results"
                                className="rounded-lg resize-y"
                                rows={3}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="new_keywords">Keywords</Label>
                            <Input
                                id="new_keywords"
                                value={newPage.keywords}
                                onChange={(e) =>
                                    setNewPage((p) => ({
                                        ...p,
                                        keywords: e.target.value,
                                    }))
                                }
                                placeholder="keyword1, keyword2"
                                className="h-11 rounded-lg"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setShowAddModal(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleAddPage}
                            disabled={isCreating}
                            className="gap-2"
                        >
                            {isCreating ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <Plus size={16} /> Create Entry
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminSettingsLayout>
    );
};

export default AdminSeoSettings;
