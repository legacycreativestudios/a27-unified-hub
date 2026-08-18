import React, { useRef, useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Copy, Check, Eye, RefreshCw, Smartphone, Square, Sparkles, Sliders, Type } from "lucide-react";
import { toast } from "sonner";
import { useSettings } from "@/hooks/useSettings";

// Site Typography
import "@fontsource/open-sans/400.css";
import "@fontsource/open-sans/600.css";
import "@fontsource/open-sans/700.css";
import "@fontsource/open-sans/800.css";
import "@fontsource/outfit/700.css";
import "@fontsource/outfit/800.css";
import "@fontsource/outfit/900.css";

export interface JobFlierJobData {
    id: string | number;
    title: string;
    excerpt?: string;
    short_description?: string;
    location?: string;
    city?: string;
    state?: string;
    job_type?: string;
    type?: string;
    experience_level?: string;
    salary_min?: string | number;
    salary_max?: string | number;
    salary_negotiable?: boolean;
    identifier?: string;
    slug?: string;
    requirements?: string;
    responsibilities?: string;
    description?: string;
    skills?: string | string[] | Array<{ name?: string; title?: string }>;
    must_have_skills?: string | string[];
    benefits?: string[] | Array<{ id?: string | number; name?: string; title?: string }>;
    featured_image_url?: string;
    employer?: {
        name?: string;
        company_name?: string;
        user_profile?: {
            organization_name?: string;
            company_name?: string;
            industry?: string;
        };
        logo_url?: string;
        email?: string;
        phone?: string;
    };
    company_name?: string;
}

interface JobFlierGeneratorProps {
    job: JobFlierJobData;
}

export type FlierTheme = "a27-banner" | "circle-horizon";
export type FlierAspectRatio = "square" | "story";

// Helper: Strip HTML tags and decode entities
function cleanHtmlText(text: string): string {
    if (!text) return "";
    return text
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<br\s*[\/]?>/gi, "\n")
        .replace(/<\/p>/gi, "\n")
        .replace(/<\/h[1-6]>/gi, "\n")
        .replace(/<\/div>/gi, "\n")
        .replace(/<\/li>/gi, "\n")
        .replace(/<li>/gi, "\n* ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&nbsp;/g, " ")
        .replace(/\u00a0/g, " ");
}

// Section-aware parser that extracts Job Description, Requirements, and cleans away metadata headers
export function parseJobDescriptionSections(rawHtmlOrText: string) {
    if (!rawHtmlOrText) {
        return {
            summary: "",
            requirements: [],
            responsibilities: [],
            experience: "",
            location: "",
            salary: "",
        };
    }

    const cleanText = cleanHtmlText(rawHtmlOrText);
    const lines = cleanText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

    let currentSection: "none" | "summary" | "responsibilities" | "requirements" = "none";
    const summaryLines: string[] = [];
    const requirements: string[] = [];
    const responsibilities: string[] = [];
    let experience = "";
    let location = "";
    let salary = "";

    for (const line of lines) {
        // Skip metadata header lines
        if (/^Job Title\s*:\s*/i.test(line)) continue;
        if (/^Gender\s*:\s*/i.test(line)) continue;
        if (/^Vacancy\s*:\s*/i.test(line)) continue;
        if (/^Work Schedule\s*:\s*/i.test(line)) continue;
        if (/^Working Hours\s*:\s*/i.test(line)) continue;
        if (/^Schedule\s*:\s*/i.test(line)) continue;
        if (/^Shift\s*:\s*/i.test(line)) continue;
        if (/^Employment Type\s*:\s*/i.test(line)) continue;

        const locMatch = line.match(/^Location\s*:\s*(.*)/i);
        if (locMatch) {
            location = locMatch[1].trim();
            continue;
        }

        const salMatch = line.match(/^Salary\s*:\s*(.*)/i);
        if (salMatch) {
            salary = salMatch[1].trim();
            continue;
        }

        const expMatch = line.match(/^Experience\s*:\s*(.*)/i);
        if (expMatch) {
            experience = expMatch[1].trim();
            continue;
        }

        // 1. Requirements Section Detection (Broad coverage for all header styles)
        if (/^(key\s+|core\s+|job\s+|candidate\s+|minimum\s+|essential\s+)?(requirements(\s*(&|and|\/)\s*qualifications)?|qualifications|required\s+skills|what\s+we('?re|\s+are)?\s+looking\s+for|eligibility(\s+criteria)?)/i.test(line)) {
            currentSection = "requirements";
            const inline = line.replace(/^(key\s+|core\s+|job\s+|candidate\s+|minimum\s+|essential\s+)?(requirements(\s*(&|and|\/)\s*qualifications)?|qualifications|required\s+skills|what\s+we('?re|\s+are)?\s+looking\s+for|eligibility(\s+criteria)?)\s*:?/i, "").trim();
            if (inline) {
                const cleanItem = inline.replace(/^[\*•\-\–\d\.]+\s*/, "").trim();
                if (cleanItem) requirements.push(cleanItem);
            }
            continue;
        }

        // 2. Responsibilities Section Detection (Broad coverage)
        if (/^(key\s+|core\s+|job\s+|primary\s+|main\s+|role\s+)?(responsibilities|duties|what\s+you('?ll|\s+will)?\s+do|tasks|accountabilities|role\s+overview)/i.test(line)) {
            currentSection = "responsibilities";
            const inline = line.replace(/^(key\s+|core\s+|job\s+|primary\s+|main\s+|role\s+)?(responsibilities|duties|what\s+you('?ll|\s+will)?\s+do|tasks|accountabilities|role\s+overview)\s*:?/i, "").trim();
            if (inline) {
                const cleanItem = inline.replace(/^[\*•\-\–\d\.]+\s*/, "").trim();
                if (cleanItem) responsibilities.push(cleanItem);
            }
            continue;
        }

        // 3. Summary / Description Section Detection
        if (/^(job\s+description|job\s+summary|about\s+the\s+(role|job|company)|role\s+summary|overview|position\s+overview|who\s+we\s+are)/i.test(line)) {
            currentSection = "summary";
            const inline = line.replace(/^(job\s+description|job\s+summary|about\s+the\s+(role|job|company)|role\s+summary|overview|position\s+overview|who\s+we\s+are)\s*:?/i, "").trim();
            if (inline) summaryLines.push(inline);
            continue;
        }

        // Bullet / item cleaning
        const isBullet = /^[\*•\-\–]/.test(line) || /^\d+\./.test(line);
        const itemContent = line.replace(/^[\*•\-\–\d\.]+\s*/, "").trim();

        if (currentSection === "requirements") {
            if (itemContent) requirements.push(itemContent);
        } else if (currentSection === "responsibilities") {
            if (itemContent) responsibilities.push(itemContent);
        } else if (currentSection === "summary") {
            if (!isBullet) summaryLines.push(line);
            else responsibilities.push(itemContent);
        } else {
            if (isBullet) {
                requirements.push(itemContent);
            } else if (line.length > 25) {
                summaryLines.push(line);
            }
        }
    }

    const summary = summaryLines.join(" ").trim();
    return { summary, requirements, responsibilities, experience, location, salary };
}

// Helper: Format salary nicely
function formatSalaryDisplay(job: JobFlierJobData, parsedSalary?: string): string {
    if (parsedSalary) {
        return parsedSalary.replace(/^₦?\s*/, "₦").replace(/\s*monthly/i, "/Mo");
    }
    if (job.salary_negotiable) return "Negotiable / Competitive";

    const formatVal = (v: any) => {
        if (!v) return "";
        const num = parseInt(v.toString().replace(/,/g, ""), 10);
        if (isNaN(num)) return v.toString();
        if (num >= 1_000_000) {
            const inM = (num / 1_000_000).toFixed(num % 1_000_000 === 0 ? 0 : 1);
            return `₦${inM}M`;
        }
        if (num >= 1_000) {
            return `₦${(num / 1_000).toFixed(0)}k`;
        }
        return `₦${num.toLocaleString()}`;
    };

    const min = formatVal(job.salary_min);
    const max = formatVal(job.salary_max);

    if (min && max) return `${min} - ${max} / Mo`;
    if (min) return `${min} / Month`;
    if (max) return `Up to ${max} / Mo`;
    return "Competitive Salary";
}

// Helper: Shorten experience text for pill badges
function shortenExperience(exp?: string): string {
    if (!exp) return "Experienced";
    const m = exp.match(/(\d+)\s*(?:years?|yrs?)/i);
    if (m) return `Min ${m[1]} Yrs Exp`;
    return exp.slice(0, 16);
}

// Helper: Humanize strings
function humanize(str?: string): string {
    if (!str) return "";
    return str
        .replace(/[_-]/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .trim();
}

export const JobFlierGenerator: React.FC<JobFlierGeneratorProps> = ({ job }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { settings, getSetting } = useSettings();
    const footerConfigRaw = getSetting("footer_config") || settings?.find((s: any) => s.key === "footer_config")?.value;
    const parsedFooter = footerConfigRaw ? (typeof footerConfigRaw === "string" ? JSON.parse(footerConfigRaw) : footerConfigRaw) : null;

    const siteLogo = getSetting("site_logo_light") || getSetting("site_logo_dark");
    const siteName = getSetting("site_name", "A27 Global Services");
    const sitePhone = parsedFooter?.phone || getSetting("support_phone") || getSetting("site_phone") || getSetting("contact_phone") || "09037857849, 09064048223";
    const siteEmail = parsedFooter?.email || getSetting("support_email") || getSetting("site_email") || "Support@a27globalservices.com";

    // Flier Configuration State (2 Core Brand Presets)
    const [theme, setTheme] = useState<FlierTheme>("a27-banner");
    const [aspectRatio, setAspectRatio] = useState<FlierAspectRatio>("square");
    const [showSalary, setShowSalary] = useState(true);
    const [showQrCode, setShowQrCode] = useState(true);
    const [showRequirements, setShowRequirements] = useState(true);
    const [showFeaturedImage, setShowFeaturedImage] = useState(true);
    const [showLogo, setShowLogo] = useState(true);
    const [isCopied, setIsCopied] = useState(false);
    const [activeTab, setActiveTab] = useState<"presets" | "customize">("presets");

    // Parse the input text directly
    const parsedData = useMemo(() => {
        const raw = job.description || "";
        const parsed = parseJobDescriptionSections(raw);

        if (job.requirements && job.requirements !== job.description) {
            const parsedReq = parseJobDescriptionSections(job.requirements);
            if (parsedReq.requirements.length > 0) {
                parsed.requirements = parsedReq.requirements;
            }
        }

        if ((!parsed.requirements || parsed.requirements.length === 0) && job.must_have_skills) {
            const skills = (typeof job.must_have_skills === "string" ? job.must_have_skills.split(",") : job.must_have_skills)
                .map((s: string) => s.trim())
                .filter(Boolean);
            if (skills.length > 0) {
                parsed.requirements = skills;
            }
        }

        return parsed;
    }, [job.description, job.requirements, job.must_have_skills]);

    const initialCompanyName =
        job.employer?.user_profile?.organization_name ||
        job.employer?.user_profile?.company_name ||
        job.employer?.company_name ||
        job.company_name ||
        job.employer?.name ||
        siteName ||
        "A27 Global Services";

    const initialLocation = useMemo(() => {
        if (parsedData.location) return parsedData.location;
        const parts = [job.city, job.state].filter(Boolean);
        if (parts.length > 0) return parts.join(", ");
        return job.location || "Remote / Hybrid";
    }, [job, parsedData.location]);

    const initialJobType = humanize(job.job_type || job.type || "Full Time");
    const initialExperience = parsedData.experience ? shortenExperience(parsedData.experience) : humanize(job.experience_level || "Experienced");
    const initialSalaryText = formatSalaryDisplay(job, parsedData.salary);

    const initialReqs = useMemo(() => {
        if (parsedData.requirements && parsedData.requirements.length > 0) {
            return parsedData.requirements;
        }
        if (parsedData.responsibilities && parsedData.responsibilities.length > 0) {
            return parsedData.responsibilities;
        }
        return [
            "Strong relevant industry experience & expertise",
            "Excellent problem-solving & critical thinking",
            "Effective communication & customer service skills",
            "High attention to detail and professional ethics",
        ];
    }, [parsedData]);

    const initialBenefits = useMemo(() => {
        if (!job.benefits || !Array.isArray(job.benefits)) return [];
        return job.benefits
            .map((b: any) => (typeof b === "string" ? b : b.name || b.title || ""))
            .filter(Boolean);
    }, [job.benefits]);

    const initialSubtitle = useMemo(() => {
        const cleanEx = (job.excerpt || job.short_description || "")
            .replace(/<[^>]*>/g, "")
            .replace(/&nbsp;/g, " ")
            .trim();
        if (cleanEx) return cleanEx;
        return parsedData.summary || "Join our amazing team and take your career to the next level.";
    }, [job.excerpt, job.short_description, parsedData.summary]);

    const [customTitle, setCustomTitle] = useState(job.title || "Job Opportunity");
    const [customSubtitle, setCustomSubtitle] = useState(initialSubtitle);
    const [customCompany, setCustomCompany] = useState(initialCompanyName);
    const [customLocation, setCustomLocation] = useState(initialLocation);
    const [customJobType, setCustomJobType] = useState(initialJobType);
    const [customExperience, setCustomExperience] = useState(initialExperience);
    const [customSalary, setCustomSalary] = useState(initialSalaryText);
    const [customRequirements, setCustomRequirements] = useState(initialReqs.join("\n"));
    const [customBenefits, setCustomBenefits] = useState<string[]>(initialBenefits);
    const [customContactEmail, setCustomContactEmail] = useState(job.employer?.email || siteEmail);
    const [customContactPhone, setCustomContactPhone] = useState(job.employer?.phone || sitePhone);

    // Sync when job prop changes
    useEffect(() => {
        if (job.title) setCustomTitle(job.title);
        const cleanEx = (job.excerpt || job.short_description || "")
            .replace(/<[^>]*>/g, "")
            .replace(/&nbsp;/g, " ")
            .trim();
        const parsed = parseJobDescriptionSections(job.description || job.requirements || "");
        if (cleanEx) {
            setCustomSubtitle(cleanEx);
        } else if (parsed.summary) {
            setCustomSubtitle(parsed.summary);
        }
        if (parsed.requirements && parsed.requirements.length > 0) {
            setCustomRequirements(parsed.requirements.join("\n"));
        } else if (parsed.responsibilities && parsed.responsibilities.length > 0) {
            setCustomRequirements(parsed.responsibilities.join("\n"));
        }
        if (parsed.experience) {
            setCustomExperience(shortenExperience(parsed.experience));
        } else if (job.experience_level) {
            setCustomExperience(humanize(job.experience_level));
        }
        if (job.job_type || job.type) setCustomJobType(humanize(job.job_type || job.type));
        if (parsed.location) {
            setCustomLocation(parsed.location);
        } else if (job.location || job.city) {
            const locParts = [job.city, job.state].filter(Boolean);
            setCustomLocation(locParts.length > 0 ? locParts.join(", ") : job.location || "Remote / Hybrid");
        }
        setCustomSalary(formatSalaryDisplay(job, parsed.salary));
        if (job.benefits && Array.isArray(job.benefits)) {
            const mapped = job.benefits
                .map((b: any) => (typeof b === "string" ? b : b.name || b.title || ""))
                .filter(Boolean);
            if (mapped.length > 0) setCustomBenefits(mapped);
        }
        if (job.employer?.email || siteEmail) {
            setCustomContactEmail(job.employer?.email || siteEmail);
        }
        if (job.employer?.phone || sitePhone) {
            setCustomContactPhone(job.employer?.phone || sitePhone);
        }
    }, [job, siteEmail, sitePhone]);

    // Loaded image assets
    const [qrImage, setQrImage] = useState<HTMLImageElement | null>(null);
    const [featuredImg, setFeaturedImg] = useState<HTMLImageElement | null>(null);
    const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);

    const jobUrl = useMemo(() => {
        const origin = window.location.origin;
        const slug = job.slug || job.identifier || job.id;
        return `${origin}/jobs/${slug}`;
    }, [job]);

    // Load QR Code
    useEffect(() => {
        if (!jobUrl) return;
        const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
            jobUrl
        )}&margin=1&color=0-0-0&bgcolor=255-255-255`;

        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = qrApi;
        img.onload = () => setQrImage(img);
    }, [jobUrl]);

    // Load Featured Image
    useEffect(() => {
        if (!job.featured_image_url) {
            setFeaturedImg(null);
            return;
        }
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = job.featured_image_url;
        img.onload = () => setFeaturedImg(img);
        img.onerror = () => setFeaturedImg(null);
    }, [job.featured_image_url]);

    // Load Site Logo
    useEffect(() => {
        if (!siteLogo) {
            setLogoImg(null);
            return;
        }
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = siteLogo;
        img.onload = () => setLogoImg(img);
        img.onerror = () => setLogoImg(null);
    }, [siteLogo]);

    // ========================================================================
    // CANVAS RENDER ENGINE
    // ========================================================================
    const drawFlier = (canvas: HTMLCanvasElement) => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const width = 1080;
        const height = aspectRatio === "story" ? 1920 : 1080;
        canvas.width = width;
        canvas.height = height;

        const isStory = aspectRatio === "story";
        const parsedReqLines = customRequirements
            .split("\n")
            .map((r) => r.trim())
            .filter((r) => r.length > 0);

        ctx.clearRect(0, 0, width, height);

        // Helper: Wrap text with line tracking (Consistent top baseline)
        const wrapText = (
            context: CanvasRenderingContext2D,
            text: string,
            x: number,
            y: number,
            maxWidth: number,
            lineHeight: number,
            maxLines = 4
        ): number => {
            if (!text) return y;
            const words = text.split(" ");
            let line = "";
            let currentY = y;
            let linesCount = 0;
            context.textBaseline = "top";

            for (let n = 0; n < words.length; n++) {
                const testLine = line + words[n] + " ";
                const metrics = context.measureText(testLine);
                if (metrics.width > maxWidth && n > 0) {
                    linesCount++;
                    if (linesCount >= maxLines) {
                        context.fillText(line.trim() + "...", x, currentY);
                        return currentY + lineHeight;
                    }
                    context.fillText(line.trim(), x, currentY);
                    line = words[n] + " ";
                    currentY += lineHeight;
                } else {
                    line = testLine;
                }
            }
            context.fillText(line.trim(), x, currentY);
            return currentY + lineHeight;
        };

        // Helper: Draw pill badge with icon
        const drawPillBadge = (
            x: number,
            y: number,
            label: string,
            bgColor: string,
            textColor: string,
            borderColor?: string,
            iconEmoji?: string
        ): number => {
            ctx.save();
            ctx.font = "bold 15px 'Open Sans', system-ui, sans-serif";
            const displayText = iconEmoji ? `${iconEmoji} ${label}` : label;
            const textMetrics = ctx.measureText(displayText);
            const paddingX = 14;
            const badgeW = textMetrics.width + paddingX * 2;
            const badgeH = 34;
            const radius = 17;

            ctx.fillStyle = bgColor;
            ctx.beginPath();
            ctx.roundRect(x, y, badgeW, badgeH, radius);
            ctx.fill();

            if (borderColor) {
                ctx.strokeStyle = borderColor;
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }

            ctx.fillStyle = textColor;
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillText(displayText, x + paddingX, y + badgeH / 2 + 1);
            ctx.restore();

            return badgeW;
        };

        // Helper: Draw list of pills with automatic line-wrapping
        const drawPillList = (
            items: Array<{ label: string; icon?: string }>,
            startX: number,
            startY: number,
            maxWidth: number,
            bgColor: string,
            textColor: string,
            borderColor?: string
        ): number => {
            let currentX = startX;
            let currentY = startY;
            const rowHeight = 42;
            const spacing = 8;

            items.forEach((item) => {
                if (!item.label) return;
                ctx.font = "bold 15px 'Open Sans', system-ui, sans-serif";
                const displayText = item.icon ? `${item.icon} ${item.label}` : item.label;
                const estW = ctx.measureText(displayText).width + 28;

                if (currentX + estW > startX + maxWidth && currentX > startX) {
                    currentY += rowHeight;
                    currentX = startX;
                }

                const badgeW = drawPillBadge(
                    currentX,
                    currentY,
                    item.label,
                    bgColor,
                    textColor,
                    borderColor,
                    item.icon
                );
                currentX += badgeW + spacing;
            });

            return currentY + rowHeight;
        };

        // Helper: Draw standalone logo directly on background without circle or text
        const drawStandaloneLogo = (
            x: number,
            y: number,
            maxW: number,
            maxH: number,
            align: "left" | "center" = "left"
        ): { width: number; height: number } => {
            if (!showLogo) return { width: 0, height: 0 };
            ctx.save();
            if (logoImg) {
                const imgRatio = logoImg.width / logoImg.height;
                let drawW = maxW;
                let drawH = maxW / imgRatio;

                if (drawH > maxH) {
                    drawH = maxH;
                    drawW = maxH * imgRatio;
                }

                let drawX = x;
                if (align === "center") {
                    drawX = x - drawW / 2;
                }

                ctx.drawImage(logoImg, drawX, y, drawW, drawH);
                ctx.restore();
                return { width: drawW, height: drawH };
            } else {
                ctx.fillStyle = "#FFFFFF";
                ctx.font = "900 28px 'Outfit', 'Open Sans', sans-serif";
                ctx.textAlign = align;
                ctx.textBaseline = "top";
                ctx.fillText(customCompany, x, y);
                ctx.restore();
                return { width: 180, height: 35 };
            }
        };

        // Helper: Draw rectangular framed photo
        const drawRectPhoto = (x: number, y: number, w: number, h: number, radius = 18, borderColor?: string) => {
            if (!featuredImg || !showFeaturedImage) return;

            ctx.save();
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, radius);
            ctx.fillStyle = "#E2E8F0";
            ctx.fill();

            ctx.clip();

            const imgRatio = featuredImg.width / featuredImg.height;
            const targetRatio = w / h;
            let drawW = w;
            let drawH = h;
            let offX = 0;
            let offY = 0;

            if (imgRatio > targetRatio) {
                drawW = h * imgRatio;
                offX = -(drawW - w) / 2;
            } else {
                drawH = w / imgRatio;
                offY = -(drawH - h) / 2;
            }

            ctx.drawImage(featuredImg, x + offX, y + offY, drawW, drawH);
            ctx.restore();

            if (borderColor) {
                ctx.save();
                ctx.beginPath();
                ctx.roundRect(x, y, w, h, radius);
                ctx.strokeStyle = borderColor;
                ctx.lineWidth = 4;
                ctx.stroke();
                ctx.restore();
            }
        };

        // Helper: Draw decorative chevrons
        const drawChevrons = (x: number, y: number, count: number, spacing: number, color: string) => {
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = 4;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            for (let i = 0; i < count; i++) {
                ctx.beginPath();
                const cy = y + i * spacing;
                ctx.moveTo(x - 14, cy - 8);
                ctx.lineTo(x, cy + 6);
                ctx.lineTo(x + 14, cy - 8);
                ctx.stroke();
            }
            ctx.restore();
        };

        // Helper: Draw dot matrix
        const drawDotMatrix = (x: number, y: number, cols: number, rows: number, spacing: number, color: string) => {
            ctx.save();
            ctx.fillStyle = color;
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    ctx.beginPath();
                    ctx.arc(x + c * spacing, y + r * spacing, 3.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            ctx.restore();
        };

        // ====================================================================
        // LAYOUT 1: A27 BANNER SPLIT (Title moved before pills, clean header branding)
        // ====================================================================
        if (theme === "a27-banner") {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, width, height);

            const headerH = isStory ? 240 : 180;
            const footerH = isStory ? 230 : 175;
            const footerY = height - footerH;
            const headerGrad = ctx.createLinearGradient(0, 0, width, headerH);
            headerGrad.addColorStop(0, "#3B0020");
            headerGrad.addColorStop(0.5, "#5E0033");
            headerGrad.addColorStop(1, "#73003E");
            ctx.fillStyle = headerGrad;
            ctx.fillRect(0, 0, width, headerH);

            const headerX = 60;
            drawStandaloneLogo(headerX, (headerH - 120) / 2, 380, 120, "left");

            ctx.fillStyle = "#FFFFFF";
            ctx.font = "900 32px 'Outfit', 'Open Sans', sans-serif";
            ctx.textAlign = "right";
            ctx.textBaseline = "middle";
            ctx.fillText("WE ARE HIRING!", width - headerX, headerH / 2);

            const midY = headerH + 28;
            const midH = height - headerH - footerH - 45;
            const contentW = width - headerX * 2;
            const hasPhoto = featuredImg && showFeaturedImage;
            const leftColW = hasPhoto ? contentW * 0.54 : contentW;
            const rightColW = contentW - leftColW - 24;

            const isShortContent1 = !isStory && (parsedReqLines.length <= 5) && (!customSubtitle || customSubtitle.length < 220);
            let curY = midY;
            const titleFontSize = customTitle.length > 25 ? 38 : 46;
            ctx.fillStyle = "#5E0033";
            ctx.font = `900 ${titleFontSize}px 'Outfit', 'Open Sans', sans-serif`;
            ctx.textAlign = "left";
            curY = wrapText(ctx, customTitle.toUpperCase(), headerX, curY, leftColW - 15, titleFontSize * 1.15, 2);
            curY += 12;

            if (showSalary && customSalary) {
                ctx.fillStyle = "#047857";
                const salFontSize = isStory ? 28 : (customSalary.length > 28 ? 24 : 27);
                ctx.font = `800 ${salFontSize}px 'Outfit', 'Open Sans', sans-serif`;
                ctx.textBaseline = "top";
                curY = wrapText(ctx, customSalary, headerX, curY, leftColW - 15, salFontSize * 1.18, 2);
                curY += isShortContent1 ? 26 : 18;
            } else {
                curY += 8;
            }

            // 3. Pills Row with automatic wrapping (Location, Job Type, Experience, Benefits)
            const pills: Array<{ label: string; icon?: string }> = [
                { label: customLocation, icon: "📍" },
                { label: customJobType, icon: "💼" },
                { label: customExperience, icon: "⚡" },
                ...customBenefits.map((b) => ({ label: b, icon: "✨" })),
            ];

            curY = drawPillList(
                pills,
                headerX,
                curY,
                leftColW - 10,
                "rgba(94, 0, 51, 0.08)",
                "#5E0033",
                "rgba(94, 0, 51, 0.2)"
            ) + 6;

            // 4. Description / Intro text (Black, 18px / 16px, capped safely on square)
            if (customSubtitle) {
                ctx.fillStyle = "#000000";
                ctx.font = isStory ? "italic 600 18px 'Open Sans', sans-serif" : (isShortContent1 ? "italic 600 17px 'Open Sans', sans-serif" : "italic 600 16px 'Open Sans', sans-serif");
                curY = wrapText(ctx, `"${customSubtitle}"`, headerX, curY, leftColW - 20, isStory ? 25 : (isShortContent1 ? 24 : 22), isStory ? 6 : 4);
                curY += isStory ? 20 : (isShortContent1 ? 22 : 14);
            }

            // 5. Section Header
            const headerFontSize = isStory ? 24 : (isShortContent1 ? 23 : 20);
            ctx.fillStyle = "#5E0033";
            ctx.font = `900 ${headerFontSize}px 'Outfit', 'Open Sans', sans-serif`;
            ctx.textBaseline = "top";
            ctx.fillText("Key Requirements & Qualifications:", headerX, curY);

            curY += isStory ? 34 : (isShortContent1 ? 34 : 26);
            const maxReqs = 7;
            const reqItems = parsedReqLines.slice(0, maxReqs);
            const maxContentY = footerY - 14;
            const remainingSpace = maxContentY - curY;
            const reqCount = reqItems.length || 1;
            const isTight = remainingSpace < reqCount * 36;
            const reqFontSize = isStory ? (reqCount >= 5 ? 17 : 20) : (isShortContent1 ? 17.5 : (isTight ? 14 : 16));
            const reqLineH = isStory ? (reqCount >= 5 ? 22 : 26) : (isShortContent1 ? 25 : (isTight ? 18 : 21));
            const itemSlotH = Math.min(isStory ? 52 : (isShortContent1 ? 62 : 46), Math.max(26, Math.floor(remainingSpace / reqCount)));

            for (let i = 0; i < reqItems.length; i++) {
                const req = reqItems[i];
                if (curY + reqLineH > maxContentY) break; // Absolute safety boundary!

                ctx.fillStyle = "#73003E";
                ctx.font = `bold ${reqFontSize}px 'Open Sans', sans-serif`;
                ctx.textBaseline = "top";
                ctx.fillText("✓", headerX + 2, curY);

                ctx.fillStyle = "#000000";
                ctx.font = `600 ${reqFontSize}px 'Open Sans', sans-serif`;
                const nextY = wrapText(ctx, req, headerX + 24, curY, leftColW - 30, reqLineH, isTight ? 1 : 2);
                curY = Math.max(nextY, curY + itemSlotH);
            }

            if (hasPhoto) {
                const photoX = headerX + leftColW + 24;
                drawRectPhoto(photoX, midY, rightColW, midH, 18, "rgba(94, 0, 51, 0.25)");
            }

            // 3. BOTTOM FOOTER BANNER
            ctx.fillStyle = headerGrad;
            ctx.fillRect(0, footerY, width, footerH);

            const footPillH = 50;
            const footPillY = footerY + footerH / 2 - footPillH / 2;

            // Big QR Code
            const qrSize = showQrCode && qrImage ? (isStory ? 155 : 135) : 0;
            const qrBlockW = showQrCode && qrImage ? qrSize + 25 : 0;

            // Email Pill
            const emailPillW = isStory ? 320 : 280;
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.roundRect(headerX, footPillY, emailPillW, footPillH, 25);
            ctx.fill();

            ctx.fillStyle = "#5E0033";
            ctx.font = "bold 14px 'Open Sans', sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(`📧 Send CV: ${customContactEmail}`, headerX + emailPillW / 2, footPillY + footPillH / 2);

            // Website Pill
            const webPillX = headerX + emailPillW + 15;
            const webPillW = width - headerX - webPillX - qrBlockW - 20;
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.roundRect(webPillX, footPillY, webPillW, footPillH, 25);
            ctx.fill();

            ctx.fillStyle = "#5E0033";
            ctx.font = "bold 14px 'Open Sans', sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(`🌐 Visit: a27.ng/jobs`, webPillX + webPillW / 2, footPillY + footPillH / 2);

            // Draw Big QR Code
            if (showQrCode && qrImage) {
                const qrX = width - headerX - qrSize;
                const qrY = footerY + (footerH - qrSize) / 2 - 8;

                ctx.save();
                ctx.shadowColor = "rgba(0,0,0,0.3)";
                ctx.shadowBlur = 12;
                ctx.fillStyle = "#FFFFFF";
                ctx.beginPath();
                ctx.roundRect(qrX, qrY, qrSize, qrSize, 14);
                ctx.fill();
                ctx.restore();

                try {
                    ctx.drawImage(qrImage, qrX + 8, qrY + 8, qrSize - 16, qrSize - 16);
                } catch (e) {}

                ctx.fillStyle = "#FFFFFF";
                ctx.font = "bold 12px 'Open Sans', sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "top";
                ctx.fillText("SCAN TO APPLY", qrX + qrSize / 2, qrY + qrSize + 6);
            }
        }

        // ====================================================================
        // LAYOUT 2: PORTRAIT HORIZON (Longer Portrait Rectangle Frame, No Shadows)
        // ====================================================================
        else if (theme === "circle-horizon") {
            const sideW = 280;

            ctx.fillStyle = "#FAF8F5";
            ctx.fillRect(0, 0, width, height);

            const sideGrad = ctx.createLinearGradient(0, 0, sideW, height);
            sideGrad.addColorStop(0, "#2D0018");
            sideGrad.addColorStop(0.5, "#4D002B");
            sideGrad.addColorStop(1, "#18000D");
            ctx.fillStyle = sideGrad;
            ctx.fillRect(0, 0, sideW, height);

            drawDotMatrix(40, 60, 3, 6, 20, "rgba(255, 255, 255, 0.4)");
            drawChevrons(sideW / 2, isStory ? 180 : 100, 4, 32, "rgba(255, 255, 255, 0.5)");
            drawChevrons(sideW / 2, isStory ? 1760 : 960, 4, 32, "rgba(255, 255, 255, 0.5)");

            // Longer Portrait Rectangle Photo Frame (Wider to the left)
            const hasPhoto = featuredImg && showFeaturedImage;
            const photoX = 65;
            const photoW = isStory ? 430 : 410;
            const photoH = isStory ? 1160 : 660;
            const photoY = isStory ? 380 : 180;

            if (hasPhoto) {
                drawRectPhoto(photoX, photoY, photoW, photoH, 20, "#FFFFFF");
            }

            const rightX = hasPhoto ? photoX + photoW + 35 : sideW + 60;
            const rightW = width - rightX - 50;
            let curY = isStory ? 80 : 50;
            const isShortContent2 = !isStory && (parsedReqLines.length <= 5) && (!customSubtitle || customSubtitle.length < 220);
            const gapTitle = isShortContent2 ? 16 : 10;
            const gapSalary = isShortContent2 ? 26 : 18;
            const gapPills = isShortContent2 ? 18 : 12;
            const gapSubtitle = isShortContent2 ? 26 : 18;
            const gapReqHeader = isShortContent2 ? 34 : 26;

            // 1. Top Header: Standalone Logo Alone
            const logoDim = drawStandaloneLogo(rightX, curY, 360, isStory ? 100 : (isShortContent2 ? 85 : 75), "left");
            curY += Math.max(logoDim.height, isStory ? 70 : (isShortContent2 ? 54 : 48)) + (isStory ? 16 : (isShortContent2 ? 14 : 10));

            // 2. Big Job Title Headline
            const titleFontSize = isStory ? (customTitle.length > 25 ? 40 : 48) : (isShortContent2 ? (customTitle.length > 20 ? 38 : 44) : (customTitle.length > 25 ? 34 : 40));
            ctx.fillStyle = "#4D002B";
            ctx.font = `900 ${titleFontSize}px 'Outfit', 'Open Sans', sans-serif`;
            curY = wrapText(ctx, customTitle, rightX, curY, rightW, titleFontSize * 1.15, 2);
            curY += gapTitle;

            // 3. Salary (Big & bold text directly under Job Title, auto-wrapped to prevent spilling)
            if (showSalary && customSalary) {
                ctx.fillStyle = "#047857";
                const salFontSize = isStory ? 28 : (customSalary.length > 28 ? 23 : (isShortContent2 ? 29 : 26));
                ctx.font = `800 ${salFontSize}px 'Outfit', 'Open Sans', sans-serif`;
                ctx.textAlign = "left";
                ctx.textBaseline = "top";
                curY = wrapText(ctx, customSalary, rightX, curY, rightW - 10, salFontSize * 1.18, 2);
                curY += gapSalary;
            } else {
                curY += 6;
            }

            // 4. Pills Row with automatic wrapping (Location, Job Type, Experience, Benefits)
            const pills: Array<{ label: string; icon?: string }> = [
                { label: customLocation, icon: "📍" },
                { label: customJobType, icon: "💼" },
                { label: customExperience, icon: "⚡" },
                ...customBenefits.map((b) => ({ label: b, icon: "✨" })),
            ];

            curY = drawPillList(
                pills,
                rightX,
                curY,
                rightW - 10,
                "rgba(77, 0, 43, 0.08)",
                "#4D002B",
                "rgba(77, 0, 43, 0.2)"
            ) + gapPills;

            // 5. Full Subtitle / Intro (Black, 16.5px/18px, smooth proportioned lines)
            if (customSubtitle) {
                ctx.fillStyle = "#000000";
                ctx.font = isStory ? "600 18px 'Open Sans', sans-serif" : (isShortContent2 ? "600 17.5px 'Open Sans', sans-serif" : "600 16.5px 'Open Sans', sans-serif");
                curY = wrapText(ctx, customSubtitle, rightX, curY, rightW, isStory ? 25 : (isShortContent2 ? 25 : 23), isStory ? 6 : 4);
                curY += gapSubtitle;
            }

            const bottomAreaH = isStory ? 210 : 175;
            const bottomY = height - bottomAreaH;
            const maxContentY = isStory ? (bottomY - 14) : (bottomY - 10);

            // 6. Requirements Header (Bold, 22px / 24px)
            const reqHeaderSize = isStory ? 24 : (isShortContent2 ? 24 : 22);
            ctx.fillStyle = "#4D002B";
            ctx.font = `900 ${reqHeaderSize}px 'Outfit', 'Open Sans', sans-serif`;
            ctx.textBaseline = "top";
            ctx.fillText("Requirements & Qualifications:", rightX, curY);

            curY += gapReqHeader;
            const maxReqs2 = 7;
            const reqItems2 = parsedReqLines.slice(0, maxReqs2);
            const remainingSpace2 = maxContentY - curY;
            const reqCount2 = reqItems2.length || 1;
            const reqFontSize2 = isStory ? (reqCount2 >= 5 ? 18 : 20) : (isShortContent2 ? 18 : 17.2);
            const reqLineH2 = isStory ? (reqCount2 >= 5 ? 24 : 26) : (isShortContent2 ? 25 : 23.5);
            const itemSlotH2 = Math.min(isStory ? 54 : (isShortContent2 ? 65 : 54), Math.max(34, Math.floor(remainingSpace2 / reqCount2)));

            for (let i = 0; i < reqItems2.length; i++) {
                const req = reqItems2[i];
                if (curY + reqLineH2 > maxContentY) break; // Absolute safety boundary!

                ctx.fillStyle = "#4D002B";
                ctx.font = `bold ${reqFontSize2}px 'Open Sans', sans-serif`;
                ctx.textBaseline = "top";
                ctx.fillText("✓", rightX, curY);

                ctx.fillStyle = "#000000";
                ctx.font = `600 ${reqFontSize2}px 'Open Sans', sans-serif`;
                const nextY = wrapText(ctx, req, rightX + 24, curY, rightW - 25, reqLineH2, 2);
                curY = Math.max(nextY, curY + itemSlotH2);
            }

            // 7. Action & Contact Section (Safely placed on cream area after purple sidebar)
            const actionLeftX = isStory ? rightX : (sideW + 35);

            // Big QR Code (Right aligned at the bottom)
            const qrSize2 = isStory ? 160 : 140;
            const qrX2 = width - 50 - qrSize2;
            const qrY2 = bottomY - 6;

            if (showQrCode && qrImage) {
                ctx.fillStyle = "#FFFFFF";
                ctx.beginPath();
                ctx.roundRect(qrX2, qrY2, qrSize2, qrSize2, 14);
                ctx.fill();
                ctx.strokeStyle = "#CBD5E1";
                ctx.lineWidth = 1.5;
                ctx.stroke();

                try {
                    ctx.drawImage(qrImage, qrX2 + 8, qrY2 + 8, qrSize2 - 16, qrSize2 - 16);
                } catch (e) {}

                ctx.fillStyle = "#4D002B";
                ctx.font = "bold 12px 'Open Sans', sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "top";
                ctx.fillText("SCAN TO APPLY", qrX2 + qrSize2 / 2, qrY2 + qrSize2 + 8);
            }

            // Join Now Button
            const btnW = 150;
            const btnH = 44;
            ctx.fillStyle = "#4D002B";
            ctx.beginPath();
            ctx.roundRect(actionLeftX, bottomY, btnW, btnH, 22);
            ctx.fill();

            ctx.fillStyle = "#FFFFFF";
            ctx.font = "bold 16px 'Outfit', 'Open Sans', sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("Join Now!", actionLeftX + btnW / 2, bottomY + btnH / 2 + 1);

            // Contact Information (Email & Phone Number)
            const contactY = bottomY + btnH + 12;
            ctx.fillStyle = "#64748B";
            ctx.font = "600 12px 'Open Sans', sans-serif";
            ctx.textAlign = "left";
            ctx.textBaseline = "top";
            ctx.fillText("Send Your Resume / Contact:", actionLeftX, contactY);

            ctx.fillStyle = "#4D002B";
            ctx.font = "bold 14px 'Open Sans', sans-serif";
            const contactLine = customContactPhone
                ? `📧 ${customContactEmail}   📞 ${customContactPhone}`
                : `📧 ${customContactEmail}`;
            ctx.fillText(contactLine, actionLeftX, contactY + 18);
        }
    };

    // Re-draw canvas whenever state or fonts change
    useEffect(() => {
        if (document.fonts) {
            document.fonts.ready.then(() => {
                if (canvasRef.current) drawFlier(canvasRef.current);
            });
        }
        if (canvasRef.current) {
            drawFlier(canvasRef.current);
            const timer = setTimeout(() => {
                if (canvasRef.current) drawFlier(canvasRef.current);
            }, 250);
            return () => clearTimeout(timer);
        }
    }, [
        theme,
        aspectRatio,
        showSalary,
        showQrCode,
        showRequirements,
        showFeaturedImage,
        showLogo,
        qrImage,
        featuredImg,
        logoImg,
        customTitle,
        customSubtitle,
        customCompany,
        customLocation,
        customJobType,
        customExperience,
        customSalary,
        customRequirements,
        customBenefits,
        customContactEmail,
        customContactPhone,
    ]);

    const handleDownload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        try {
            const dataUrl = canvas.toDataURL("image/png");
            const link = document.createElement("a");
            const slugTitle = customTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
            link.download = `A27-Job-${slugTitle || "flier"}-${aspectRatio}.png`;
            link.href = dataUrl;
            link.click();
            toast.success("Flier downloaded in full HD resolution!");
        } catch (e) {
            toast.error("Could not export flier image.");
        }
    };

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(jobUrl);
            setIsCopied(true);
            toast.success("Job link copied to clipboard!");
            setTimeout(() => setIsCopied(false), 2500);
        } catch (e) {
            toast.error("Could not copy link to clipboard.");
        }
    };

    const handleReset = () => {
        setCustomTitle(job.title || "Job Opportunity");
        setCustomSubtitle(initialSubtitle);
        setCustomCompany(initialCompanyName);
        setCustomLocation(initialLocation);
        setCustomJobType(initialJobType);
        setCustomExperience(initialExperience);
        setCustomSalary(initialSalaryText);
        setCustomRequirements(initialReqs.join("\n"));
        setCustomBenefits(initialBenefits);
        setCustomContactEmail(job.employer?.email || siteEmail);
        setCustomContactPhone(job.employer?.phone || sitePhone);
        toast.info("Flier text reset to initial form values.");
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Live Canvas Preview Stage */}
            <div className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-950/70 p-4 sm:p-6 rounded-2xl border border-slate-800/80 shadow-2xl relative">
                <div className="flex items-center justify-between w-full mb-3 px-1">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles size={14} className="text-primary" /> Live 4K Canvas Preview
                    </span>
                    <span className="text-[11px] font-mono text-slate-300 bg-slate-800/80 px-2 py-0.5 rounded">
                        {aspectRatio === "square" ? "1080 × 1080 (1:1)" : "1080 × 1920 (9:16)"}
                    </span>
                </div>

                <div className="w-full flex items-center justify-center overflow-hidden rounded-xl bg-slate-900/50 p-2">
                    <canvas
                        ref={canvasRef}
                        className="max-w-full max-h-[560px] object-contain rounded-lg shadow-2xl border border-slate-800/50"
                        style={{
                            aspectRatio: aspectRatio === "story" ? "9 / 16" : "1 / 1",
                        }}
                    />
                </div>

                <p className="text-[11px] text-slate-400 mt-3 text-center">
                    Crisp Retina resolution ready for Instagram, LinkedIn, X, and WhatsApp Status.
                </p>
            </div>

            {/* Customization & Controls Studio */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
                    <TabsList className="grid grid-cols-2 w-full bg-slate-950 border border-slate-800 h-11 p-1 rounded-xl">
                        <TabsTrigger value="presets" className="text-xs font-bold flex items-center gap-1.5 data-[state=active]:bg-slate-800 data-[state=active]:text-white">
                            <Sliders size={14} /> Style & Format
                        </TabsTrigger>
                        <TabsTrigger value="customize" className="text-xs font-bold flex items-center gap-1.5 data-[state=active]:bg-slate-800 data-[state=active]:text-white">
                            <Type size={14} /> Edit Information
                        </TabsTrigger>
                    </TabsList>

                    {/* Presets & Style Tab */}
                    {activeTab === "presets" && (
                        <div className="mt-4 space-y-5">
                            {/* 1. Format / Aspect Ratio */}
                            <div>
                                <Label className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 block">
                                    Flier Aspect Ratio
                                </Label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setAspectRatio("square")}
                                        className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 text-xs font-bold transition-all ${aspectRatio === "square"
                                                ? "border-primary bg-primary/10 text-white shadow-md shadow-primary/20"
                                                : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                                            }`}
                                    >
                                        <Square size={16} /> Square 1:1 (Feed)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setAspectRatio("story")}
                                        className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 text-xs font-bold transition-all ${aspectRatio === "story"
                                                ? "border-primary bg-primary/10 text-white shadow-md shadow-primary/20"
                                                : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                                            }`}
                                    >
                                        <Smartphone size={16} /> Story 9:16 (Status)
                                    </button>
                                </div>
                            </div>

                            {/* 2. Theme Selection (2 Core Clean Presets) */}
                            <div>
                                <Label className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 block">
                                    Design Layout & Theme
                                </Label>
                                <div className="grid grid-cols-2 gap-3">
                                    {[
                                        { id: "a27-banner", name: "A27 Banner Split", sub: "Header & Side Photo", colors: "from-[#3B0020] to-[#73003E] border-rose-500/40 text-white" },
                                        { id: "circle-horizon", name: "Portrait Horizon", sub: "Portrait Photo Card", colors: "from-[#2D0018] to-[#5E0033] border-amber-500/40 text-white" },
                                    ].map((t) => (
                                        <button
                                            type="button"
                                            key={t.id}
                                            onClick={() => setTheme(t.id as FlierTheme)}
                                            className={`flex flex-col items-start p-3.5 rounded-xl border-2 transition-all bg-gradient-to-br ${t.colors} ${theme === t.id
                                                    ? "ring-2 ring-primary ring-offset-2 ring-offset-slate-950 scale-[1.02] shadow-lg shadow-primary/20"
                                                    : "opacity-75 hover:opacity-100"
                                                }`}
                                        >
                                            <span className="text-xs font-black">{t.name}</span>
                                            <span className="text-[10px] opacity-80 mt-1">{t.sub}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 3. Visibility Toggles */}
                            <div>
                                <Label className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 block">
                                    Visual Elements
                                </Label>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="flex items-center space-x-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                                        <Checkbox id="showLogo" checked={showLogo} onCheckedChange={(c) => setShowLogo(!!c)} />
                                        <Label htmlFor="showLogo" className="text-xs font-medium text-slate-300 cursor-pointer">Brand Logo</Label>
                                    </div>
                                    <div className="flex items-center space-x-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                                        <Checkbox id="showImage" checked={showFeaturedImage} onCheckedChange={(c) => setShowFeaturedImage(!!c)} />
                                        <Label htmlFor="showImage" className="text-xs font-medium text-slate-300 cursor-pointer">Featured Photo</Label>
                                    </div>
                                    <div className="flex items-center space-x-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                                        <Checkbox id="showSalary" checked={showSalary} onCheckedChange={(c) => setShowSalary(!!c)} />
                                        <Label htmlFor="showSalary" className="text-xs font-medium text-slate-300 cursor-pointer">Salary Text</Label>
                                    </div>
                                    <div className="flex items-center space-x-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                                        <Checkbox id="showQrCode" checked={showQrCode} onCheckedChange={(c) => setShowQrCode(!!c)} />
                                        <Label htmlFor="showQrCode" className="text-xs font-medium text-slate-300 cursor-pointer">QR Application</Label>
                                    </div>
                                    <div className="flex items-center space-x-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 col-span-2">
                                        <Checkbox id="showReqs" checked={showRequirements} onCheckedChange={(c) => setShowRequirements(!!c)} />
                                        <Label htmlFor="showReqs" className="text-xs font-medium text-slate-300 cursor-pointer">Requirements Checklist</Label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Customize Text Tab */}
                    {activeTab === "customize" && (
                        <div className="mt-4 space-y-3 max-h-[360px] overflow-y-auto pr-1">
                            <div className="flex justify-between items-center">
                                <Label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Flier Text Content</Label>
                                <Button type="button" variant="ghost" size="sm" onClick={handleReset} className="h-6 text-[10px] text-primary px-2 hover:bg-slate-800">
                                    <RefreshCw size={11} className="mr-1" /> Reset
                                </Button>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-400">Job Title (Displayed as Headline)</Label>
                                <Input value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} className="bg-slate-950 border-slate-800 h-9 text-xs" />
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-400">Job Description / Excerpt (Short Summary)</Label>
                                <Textarea
                                    rows={2}
                                    value={customSubtitle}
                                    onChange={(e) => setCustomSubtitle(e.target.value)}
                                    className="bg-slate-950 border-slate-800 text-xs resize-none"
                                    placeholder="Enter short description..."
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-[11px] text-slate-400">Company Name</Label>
                                    <Input value={customCompany} onChange={(e) => setCustomCompany(e.target.value)} className="bg-slate-950 border-slate-800 h-9 text-xs" />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px] text-slate-400">Location (Pill 📍)</Label>
                                    <Input value={customLocation} onChange={(e) => setCustomLocation(e.target.value)} className="bg-slate-950 border-slate-800 h-9 text-xs" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-[11px] text-slate-400">Job Type (Pill 💼)</Label>
                                    <Input value={customJobType} onChange={(e) => setCustomJobType(e.target.value)} className="bg-slate-950 border-slate-800 h-9 text-xs" />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px] text-slate-400">Experience (Pill ⚡)</Label>
                                    <Input value={customExperience} onChange={(e) => setCustomExperience(e.target.value)} className="bg-slate-950 border-slate-800 h-9 text-xs" />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-400">Salary (Displayed below Title)</Label>
                                <Input value={customSalary} onChange={(e) => setCustomSalary(e.target.value)} className="bg-slate-950 border-slate-800 h-9 text-xs" />
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-400">Benefits & Perks (Pills ✨, Comma-Separated)</Label>
                                <Input
                                    value={customBenefits.join(", ")}
                                    onChange={(e) =>
                                        setCustomBenefits(
                                            e.target.value
                                                .split(",")
                                                .map((b) => b.trim())
                                                .filter(Boolean)
                                        )
                                    }
                                    className="bg-slate-950 border-slate-800 h-9 text-xs"
                                    placeholder="e.g. Free Lunch, Health Insurance, Commission"
                                />
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-400">Key Requirements (Auto-Mapped, 1 per line)</Label>
                                <Textarea
                                    rows={4}
                                    value={customRequirements}
                                    onChange={(e) => setCustomRequirements(e.target.value)}
                                    className="bg-slate-950 border-slate-800 text-xs font-mono resize-none"
                                    placeholder="Enter requirements..."
                                />
                            </div>
                        </div>
                    )}
                </Tabs>

                {/* Bottom Actions */}
                <div className="pt-2 space-y-2.5">
                    <Button
                        type="button"
                        onClick={handleDownload}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 font-black rounded-xl flex items-center justify-center gap-2 text-sm shadow-none transition-colors"
                    >
                        <Download size={18} /> Download High-Res PNG
                    </Button>

                    <div className="grid grid-cols-2 gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCopyLink}
                            className="border-slate-800 hover:bg-slate-800 text-slate-200 text-xs font-bold h-10 rounded-xl"
                        >
                            {isCopied ? <Check size={14} className="mr-1.5 text-emerald-400" /> : <Copy size={14} className="mr-1.5" />}
                            {isCopied ? "Link Copied!" : "Copy Job Link"}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => window.open(jobUrl, "_blank")}
                            className="border-slate-800 hover:bg-slate-800 text-slate-200 text-xs font-bold h-10 rounded-xl"
                        >
                            <Eye size={14} className="mr-1.5" /> View Portal
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
