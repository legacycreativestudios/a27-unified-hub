import React, { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Download, Copy, Check, Eye } from "lucide-react";
import { toast } from "sonner";

interface JobFlierGeneratorProps {
    job: {
        title: string;
        location: string;
        job_type?: string;
        type?: string;
        salary_min?: string | number;
        salary_max?: string | number;
        identifier?: string;
        slug?: string;
        id: string | number;
        requirements?: string;
        skills?: string | string[];
        featured_image_url?: string;
        employer?: {
            company_name?: string;
            logo_url?: string;
            email?: string;
            phone?: string;
        };
    };
}

export type FlierTheme = "modern-dark" | "sunset-glow" | "ocean-breeze" | "minimalist-light";

export const JobFlierGenerator: React.FC<JobFlierGeneratorProps> = ({
    job,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [theme, setTheme] = useState<FlierTheme>("modern-dark");
    const [showSalary, setShowSalary] = useState(true);
    const showQrCode = false;
    const [showRequirements, setShowRequirements] = useState(true);
    const [showFeaturedImage, setShowFeaturedImage] = useState(true);
    const [isCopied, setIsCopied] = useState(false);
    
    // Loaded images state
    const [qrImage, setQrImage] = useState<HTMLImageElement | null>(null);
    const [featuredImg, setFeaturedImg] = useState<HTMLImageElement | null>(null);
    const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);

    const jobTitle = job?.title || "Software Engineer";
    const companyName = job?.employer?.company_name || "A27 Global Services";
    const jobLocation = job?.location || "Remote";
    const jobType = job?.job_type || job?.type || "Full-time";
    
    const contactEmail = job?.employer?.email || "careers@a27.ng";
    const contactPhone = job?.employer?.phone || "+234 800 A27 JOBS";
    
    // Parse Requirements to a list of max 4 items (combining skills & description)
    const getRequirementsList = (): string[] => {
        let list: string[] = [];
        
        if (job?.skills) {
            const parsedSkills = Array.isArray(job.skills) 
                ? job.skills 
                : job.skills.split(",").map(s => s.trim()).filter(Boolean);
            list.push(...parsedSkills);
        }
        
        const rawText = job.requirements || "";
        if (rawText) {
            const rawParsed = rawText
                .replace(/<[^>]*>/g, "") // strip html if any
                .split(/\n|•|-|;|(\d\.\s)/)
                .map(s => s?.trim())
                .filter(s => s && s.length > 5);
            list.push(...rawParsed);
        }
        
        const uniqueList = Array.from(new Set(list)).filter(Boolean);
        if (uniqueList.length === 0) {
            return ["Strong communication skills", "Problem-solving attitude", "Team player"];
        }
        return uniqueList.slice(0, 4);
    };
    
    const requirements = getRequirementsList();

    // Format salary
    const formatSalaryValue = (val: any) => {
        if (!val) return "";
        const parsed = parseInt(val.toString().replace(/,/g, ""));
        if (isNaN(parsed)) return val.toString();
        return parsed.toLocaleString();
    };
    
    const salaryMin = formatSalaryValue(job?.salary_min);
    const salaryMax = formatSalaryValue(job?.salary_max);
    const salaryText = salaryMin && salaryMax 
        ? `₦${salaryMin} - ₦${salaryMax}`
        : salaryMin 
            ? `₦${salaryMin}` 
            : "";

    const jobUrl = `${window.location.origin}/jobs/${job?.identifier || job?.slug || job?.id}`;

    // Load QR Code
    useEffect(() => {
        if (showQrCode) {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(jobUrl)}&color=000000&bgcolor=ffffff`;
            img.onload = () => setQrImage(img);
        } else {
            setQrImage(null);
        }
    }, [showQrCode, jobUrl]);

    const formatImageUrl = (path: string | null | undefined): string => {
        if (!path) return "";
        if (path.startsWith("http")) return path;
        if (path.startsWith("/storage")) return path;
        if (path.startsWith("storage/")) return `/${path}`;
        return `/storage/${path}`;
    };

    // Load Featured Image
    useEffect(() => {
        if (showFeaturedImage && job?.featured_image_url) {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = formatImageUrl(job.featured_image_url);
            img.onload = () => setFeaturedImg(img);
            img.onerror = () => setFeaturedImg(null);
        } else {
            setFeaturedImg(null);
        }
    }, [showFeaturedImage, job?.featured_image_url]);

    // Load Logo Image
    useEffect(() => {
        if (job?.employer?.logo_url) {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = formatImageUrl(job.employer.logo_url);
            img.onload = () => setLogoImg(img);
            img.onerror = () => setLogoImg(null);
        } else {
            setLogoImg(null);
        }
    }, [job?.employer?.logo_url]);

    // Draw the flier onto the canvas
    const drawFlier = (canvas: HTMLCanvasElement) => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const width = 1080;
        const height = 1080;
        canvas.width = width;
        canvas.height = height;

        // Helper: Wrap Text
        const wrapText = (
            context: CanvasRenderingContext2D,
            text: string,
            x: number,
            y: number,
            maxWidth: number,
            lineHeight: number
        ): number => {
            const words = text.split(" ");
            let line = "";
            let currentY = y;

            for (let n = 0; n < words.length; n++) {
                const testLine = line + words[n] + " ";
                const metrics = context.measureText(testLine);
                const testWidth = metrics.width;
                if (testWidth > maxWidth && n > 0) {
                    context.fillText(line, x, currentY);
                    line = words[n] + " ";
                    currentY += lineHeight;
                } else {
                    line = testLine;
                }
            }
            context.fillText(line, x, currentY);
            return currentY + lineHeight;
        };

        // Helper: Draw Company Logo
        const drawLogo = (x: number, y: number, size: number) => {
            if (logoImg) {
                ctx.save();
                ctx.beginPath();
                ctx.arc(x + size/2, y + size/2, size/2, 0, Math.PI * 2);
                ctx.clip();
                ctx.drawImage(logoImg, x, y, size, size);
                ctx.restore();
            } else {
                ctx.fillStyle = theme === "minimalist-light" ? "#1C1917" : "#10B981";
                ctx.beginPath();
                ctx.arc(x + size/2, y + size/2, size/2, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = "#FFFFFF";
                ctx.font = `bold ${Math.round(size * 0.5)}px Inter, sans-serif`;
                ctx.textAlign = "center";
                ctx.fillText(companyName.charAt(0).toUpperCase(), x + size/2, y + size/2 + size*0.17);
                ctx.textAlign = "left";
            }
        };

        // Draw Common Footer (Contact Details)
        const drawFooterDetails = (color: string, secondaryColor: string) => {
            const footerY = 990;
            ctx.strokeStyle = secondaryColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(80, footerY - 40);
            ctx.lineTo(1000, footerY - 40);
            ctx.stroke();

            ctx.fillStyle = color;
            ctx.font = "bold 18px Inter, sans-serif";
            ctx.fillText("📧 " + contactEmail, 80, footerY);
            ctx.fillText("📞 " + contactPhone, 440, footerY);
            ctx.fillText("🌐 " + window.location.host, 800, footerY);
        };

        // Helper: Draw Faded Header Image
        const drawFadedHeaderImage = (opacity = 0.22) => {
            if (!featuredImg || !showFeaturedImage) return;

            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, width, 480);
            ctx.clip();

            ctx.globalAlpha = opacity;

            const imgRatio = featuredImg.width / featuredImg.height;
            const targetW = width;
            const targetH = 480;
            const targetRatio = targetW / targetH;
            
            let drawW = targetW;
            let drawH = targetH;
            let offsetX = 0;
            let offsetY = 0;

            if (imgRatio > targetRatio) {
                drawW = targetH * imgRatio;
                offsetX = -(drawW - targetW) / 2;
            } else {
                drawH = targetW / imgRatio;
                offsetY = -(drawH - targetH) / 2;
            }

            ctx.drawImage(featuredImg, offsetX, offsetY, drawW, drawH);
            ctx.restore();

            ctx.save();
            const overlayGrad = ctx.createLinearGradient(0, 0, 0, 480);
            if (theme === "minimalist-light") {
                overlayGrad.addColorStop(0, "rgba(250, 249, 246, 0.1)");
                overlayGrad.addColorStop(0.7, "rgba(250, 249, 246, 0.7)");
                overlayGrad.addColorStop(1, "#FAF9F6");
            } else if (theme === "modern-dark") {
                overlayGrad.addColorStop(0, "rgba(11, 15, 25, 0.1)");
                overlayGrad.addColorStop(0.7, "rgba(11, 15, 25, 0.8)");
                overlayGrad.addColorStop(1, "#0B0F19");
            } else {
                overlayGrad.addColorStop(0, "rgba(0,0,0,0.15)");
                overlayGrad.addColorStop(1, "rgba(0,0,0,0.0)");
            }
            ctx.fillStyle = overlayGrad;
            ctx.fillRect(0, 0, width, 480);
            ctx.restore();
        };

        // ----------------------------------------------------
        // Theme: Modern Dark (Default Tech Style)
        // ----------------------------------------------------
        if (theme === "modern-dark") {
            const bgGrad = ctx.createLinearGradient(0, 0, width, height);
            bgGrad.addColorStop(0, "#0B0F19");
            bgGrad.addColorStop(1, "#111827");
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, width, height);

            // Draw faded featured image at top half
            drawFadedHeaderImage(0.24);

            // Neon Border
            const borderGrad = ctx.createLinearGradient(0, 0, width, height);
            borderGrad.addColorStop(0, "#10B981");
            borderGrad.addColorStop(0.5, "#3B82F6");
            borderGrad.addColorStop(1, "#8B5CF6");
            ctx.strokeStyle = borderGrad;
            ctx.lineWidth = 16;
            ctx.strokeRect(8, 8, width - 16, height - 16);

            // Header Section
            drawLogo(80, 80, 70);
            ctx.fillStyle = "#FFFFFF";
            ctx.font = "bold 32px Inter, sans-serif";
            ctx.fillText(companyName, 170, 115);
            ctx.fillStyle = "#10B981";
            ctx.font = "bold 16px Inter, sans-serif";
            ctx.fillText("WE ARE HIRING", 170, 140);

            // Job Title
            ctx.fillStyle = "#FFFFFF";
            ctx.font = "900 68px Inter, sans-serif";
            const endY = wrapText(ctx, jobTitle, 80, 240, 920, 80);

            const leftColX = 80;
            let detailsY = endY + 30;
            ctx.fillStyle = "#FFFFFF";
            ctx.font = "bold 22px Inter, sans-serif";
            
            ctx.fillText("📍 Location: " + jobLocation, leftColX, detailsY);
            detailsY += 35;
            
            if (showSalary && salaryText) {
                ctx.fillText("💰 Salary: " + salaryText + " Monthly", leftColX, detailsY);
                detailsY += 35;
            }
            
            ctx.fillText("💼 Employment Type: " + jobType, leftColX, detailsY);
            detailsY += 35;

            // Optional Gender check from description / requirements
            const genderMatch = job.requirements?.match(/gender:\s*([a-z\-]+)/i);
            if (genderMatch && genderMatch[1]) {
                ctx.fillText("👤 Gender: " + genderMatch[1].charAt(0).toUpperCase() + genderMatch[1].slice(1), leftColX, detailsY);
                detailsY += 35;
            }

            const contentY = detailsY + 20;

            // Requirements Section
            if (showRequirements && requirements.length > 0) {
                const reqY = contentY + 20;
                ctx.fillStyle = "#10B981";
                ctx.font = "bold 22px Inter, sans-serif";
                ctx.fillText("JOB REQUIREMENTS", leftColX, reqY);

                ctx.fillStyle = "#E5E7EB";
                ctx.font = "bold 23px Inter, sans-serif";
                requirements.forEach((req, idx) => {
                    ctx.fillText("✓  " + req, leftColX, reqY + 45 + (idx * 50));
                });
            }

            // QR Code
            const rightColX = 720;
            if (showQrCode && qrImage) {
                const qrY = contentY + 80;
                ctx.fillStyle = "#FFFFFF";
                ctx.beginPath();
                ctx.roundRect(rightColX, qrY, 180, 180, 16);
                ctx.fill();
                try {
                    ctx.drawImage(qrImage, rightColX + 15, qrY + 15, 150, 150);
                } catch (e) {}

                ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
                ctx.font = "bold 14px Inter, sans-serif";
                ctx.fillText("Scan to Apply", rightColX + 38, qrY + 215);
            }

            drawFooterDetails("rgba(255, 255, 255, 0.6)", "rgba(255, 255, 255, 0.1)");
        }
        // ----------------------------------------------------
        // Theme: Sunset Glow (Top Faded Image + Circles Layout)
        // ----------------------------------------------------
        else if (theme === "sunset-glow") {
            // Background is pure white on the bottom half
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, width, height);

            // Draw crisp featured image filling top half (0 to 460px)
            if (featuredImg && showFeaturedImage) {
                const imgRatio = featuredImg.width / featuredImg.height;
                const targetW = width;
                const targetH = 460;
                let drawW = targetW;
                let drawH = targetH;
                let offsetX = 0;
                let offsetY = 0;
                if (imgRatio > (targetW / targetH)) {
                    drawW = targetH * imgRatio;
                    offsetX = -(drawW - targetW) / 2;
                } else {
                    drawH = targetW / imgRatio;
                    offsetY = -(drawH - targetH) / 2;
                }
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, 0, width, 460);
                ctx.clip();
                ctx.drawImage(featuredImg, offsetX, offsetY, drawW, drawH);
                ctx.restore();
            } else {
                // Fallback gradient for top half
                const topGrad = ctx.createLinearGradient(0, 0, width, 460);
                topGrad.addColorStop(0, "#4F46E5");
                topGrad.addColorStop(1, "#EC4899");
                ctx.fillStyle = topGrad;
                ctx.fillRect(0, 0, width, 460);
            }

            // Draw a thin purple/blue divider bar below top half
            ctx.fillStyle = "#4F46E5";
            ctx.fillRect(0, 458, width, 4);

            // Draw bleeding circles on left and right edges
            // Deep purple circle on the left
            ctx.fillStyle = "#5B0631";
            ctx.beginPath();
            ctx.arc(-20, 680, 110, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(-20, 680, 70, 0, Math.PI * 2);
            ctx.fill();

            // Golden yellow circle on the right
            ctx.fillStyle = "#FFCC00";
            ctx.beginPath();
            ctx.arc(width + 20, 740, 120, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(width + 20, 740, 80, 0, Math.PI * 2);
            ctx.fill();

            // Job Title (Deep maroon)
            ctx.fillStyle = "#4A042E";
            ctx.font = "900 58px Inter, sans-serif";
            const endY = wrapText(ctx, jobTitle, 120, 540, 840, 70);

            const leftColX = 120;
            let detailsY = endY + 30;
            ctx.fillStyle = "#4A042E";
            ctx.font = "bold 22px Inter, sans-serif";
            
            ctx.fillText("📍 Location: " + jobLocation, leftColX, detailsY);
            detailsY += 35;
            
            if (showSalary && salaryText) {
                ctx.fillText("💰 Salary: " + salaryText + " Monthly", leftColX, detailsY);
                detailsY += 35;
            }
            
            ctx.fillText("💼 Employment Type: " + jobType, leftColX, detailsY);
            detailsY += 35;

            const genderMatch = job.requirements?.match(/gender:\s*([a-z\-]+)/i);
            if (genderMatch && genderMatch[1]) {
                ctx.fillText("👤 Gender: " + genderMatch[1].charAt(0).toUpperCase() + genderMatch[1].slice(1), leftColX, detailsY);
                detailsY += 35;
            }

            const contentY = detailsY + 20;

            // Requirements Section
            if (showRequirements && requirements.length > 0) {
                const reqY = contentY + 20;
                ctx.fillStyle = "#4A042E";
                ctx.font = "bold 22px Inter, sans-serif";
                ctx.fillText("REQUIREMENTS:", leftColX, reqY);

                ctx.fillStyle = "#4B5563";
                ctx.font = "bold 23px Inter, sans-serif";
                requirements.forEach((req, idx) => {
                    ctx.fillText((idx + 1) + " |  " + req, leftColX, reqY + 45 + (idx * 45));
                });
            }

            // QR Code
            const rightColX = 760;
            if (showQrCode && qrImage) {
                const qrY = contentY + 80;
                ctx.strokeStyle = "#4A042E";
                ctx.lineWidth = 1.5;
                ctx.strokeRect(rightColX, qrY, 150, 150);
                ctx.fillStyle = "#FFFFFF";
                ctx.fillRect(rightColX + 1, qrY + 1, 148, 148);
                try {
                    ctx.drawImage(qrImage, rightColX + 10, qrY + 10, 130, 130);
                } catch (e) {}
            }

            drawFooterDetails("#4A042E", "#E5E7EB");
        }
        // ----------------------------------------------------
        // Theme: Ocean Breeze (Studio Shodwe Clean Style)
        // ----------------------------------------------------
        else if (theme === "ocean-breeze") {
            // Light grey background
            ctx.fillStyle = "#ECEBE6";
            ctx.fillRect(0, 0, width, height);

            // Solid black thick border
            ctx.strokeStyle = "#000000";
            ctx.lineWidth = 14;
            ctx.strokeRect(7, 7, width - 14, height - 14);

            // Studio Shodwe Blue Pill Badge at top
            ctx.fillStyle = "#2B59C3";
            ctx.beginPath();
            ctx.roundRect((width - 260)/2, 50, 260, 46, 23);
            ctx.fill();

            ctx.fillStyle = "#FFFFFF";
            ctx.font = "black 16px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(companyName.toUpperCase(), width/2, 78);
            ctx.textAlign = "left"; // reset alignment

            // Big orange circle saying "WE'RE HIRING" on the left
            const circleX = 220;
            const circleY = 280;
            ctx.fillStyle = "#E0533C";
            ctx.beginPath();
            ctx.arc(circleX, circleY, 125, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "#2B59C3";
            ctx.lineWidth = 3;
            ctx.strokeRect(circleX - 95, circleY - 95, 190, 190);

            ctx.fillStyle = "#FFFFFF";
            ctx.font = "900 36px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("WE'RE", circleX, circleY - 12);
            ctx.fillText("HIRING", circleX, circleY + 32);
            ctx.textAlign = "left"; // reset

            // Giant Uppercase Job Title on the right of the circle
            ctx.fillStyle = "#000000";
            ctx.font = "900 64px Inter, sans-serif";
            const rightStartX = 390;
            const endY = wrapText(ctx, jobTitle.toUpperCase(), rightStartX, 235, 600, 72);

            let detailsY = endY + 30;
            ctx.fillStyle = "#000000";
            ctx.font = "bold 22px Inter, sans-serif";
            
            ctx.fillText("📍 Location: " + jobLocation, rightStartX, detailsY);
            detailsY += 35;
            
            if (showSalary && salaryText) {
                ctx.fillText("💰 Salary: " + salaryText + " Monthly", rightStartX, detailsY);
                detailsY += 35;
            }
            
            ctx.fillText("💼 Employment Type: " + jobType, rightStartX, detailsY);
            detailsY += 35;

            const genderMatch = job.requirements?.match(/gender:\s*([a-z\-]+)/i);
            if (genderMatch && genderMatch[1]) {
                ctx.fillText("👤 Gender: " + genderMatch[1].charAt(0).toUpperCase() + genderMatch[1].slice(1), rightStartX, detailsY);
                detailsY += 35;
            }

            const contentY = Math.max(detailsY + 20, 480);
            const leftColX = 90;

            // Requirements Section (1|, 2|, 3| Style)
            if (showRequirements && requirements.length > 0) {
                ctx.fillStyle = "#000000";
                ctx.font = "900 24px Inter, sans-serif";
                ctx.fillText("REQUIREMENTS:", leftColX, contentY);

                ctx.font = "900 24px Inter, sans-serif";
                requirements.forEach((req, idx) => {
                    ctx.fillStyle = "#000000";
                    ctx.fillText((idx + 1) + "| ", leftColX, contentY + 45 + (idx * 48));
                    ctx.fillStyle = "#111827";
                    ctx.fillText(req, leftColX + 32, contentY + 45 + (idx * 48));
                });
            }

            // Right Column: Featured Image vertical frame & QR Code
            const rightColX = 720;
            
            // Render featured image inside a vertical framed rectangular card
            if (featuredImg && showFeaturedImage) {
                const imgW = 270;
                const imgH = 210;
                ctx.strokeStyle = "#000000";
                ctx.lineWidth = 4;
                ctx.strokeRect(rightColX - 2, contentY - 2, imgW + 4, imgH + 4);
                
                ctx.save();
                ctx.beginPath();
                ctx.rect(rightColX, contentY, imgW, imgH);
                ctx.clip();
                const imgRatio = featuredImg.width / featuredImg.height;
                let drawW = imgW;
                let drawH = imgH;
                let offsetX = 0;
                let offsetY = 0;
                if (imgRatio > (imgW / imgH)) {
                    drawW = imgH * imgRatio;
                    offsetX = -(drawW - imgW) / 2;
                } else {
                    drawH = imgW / imgRatio;
                    offsetY = -(drawH - imgH) / 2;
                }
                ctx.drawImage(featuredImg, rightColX + offsetX, contentY + offsetY, drawW, drawH);
                ctx.restore();
            }

            // QR Code directly below the image frame
            if (showQrCode && qrImage) {
                const qrY = contentY + 240;
                ctx.fillStyle = "#FFFFFF";
                ctx.fillRect(rightColX + 60, qrY, 150, 150);
                ctx.strokeStyle = "#000000";
                ctx.lineWidth = 3;
                ctx.strokeRect(rightColX + 60, qrY, 150, 150);
                try {
                    ctx.drawImage(qrImage, rightColX + 70, qrY + 10, 130, 130);
                } catch (e) {}
            }

            // Location/Type details line
            ctx.fillStyle = "#000000";
            ctx.font = "bold 20px Inter, sans-serif";
            ctx.fillText("📍 " + jobLocation + "  •  💼 " + jobType, leftColX, contentY + 220);

            // Bottom Footer
            const footerY = 990;
            ctx.strokeStyle = "#000000";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(80, footerY - 40);
            ctx.lineTo(1000, footerY - 40);
            ctx.stroke();

            ctx.fillStyle = "#000000";
            ctx.font = "black 18px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("SEND YOUR CV TO: " + contactEmail.toUpperCase() + "  |  PHONE: " + contactPhone, width/2, footerY);
            ctx.textAlign = "left"; // reset
        }
        // ----------------------------------------------------
        // Theme: Minimalist Light
        // ----------------------------------------------------
        else if (theme === "minimalist-light") {
            ctx.fillStyle = "#FAF9F6";
            ctx.fillRect(0, 0, width, height);

            // Faded header image
            drawFadedHeaderImage(0.18);

            ctx.strokeStyle = "#1C1917";
            ctx.lineWidth = 3;
            ctx.strokeRect(40, 40, width - 80, height - 80);

            // Header Section
            drawLogo(80, 80, 70);
            ctx.fillStyle = "#1C1917";
            ctx.font = "bold 32px Georgia, serif";
            ctx.fillText(companyName, 170, 115);
            ctx.fillStyle = "#78716C";
            ctx.font = "600 16px Georgia, serif";
            ctx.fillText("WE ARE HIRING", 170, 140);

            // Job Title
            ctx.fillStyle = "#1C1917";
            ctx.font = "italic 68px Georgia, serif";
            const endY = wrapText(ctx, jobTitle, 80, 240, 920, 80);

            const leftColX = 80;
            let detailsY = endY + 30;
            ctx.fillStyle = "#1C1917";
            ctx.font = "bold 22px Inter, sans-serif";
            
            ctx.fillText("Location: " + jobLocation, leftColX, detailsY);
            detailsY += 35;
            
            if (showSalary && salaryText) {
                ctx.fillText("Salary: " + salaryText + " Monthly", leftColX, detailsY);
                detailsY += 35;
            }
            
            ctx.fillText("Employment Type: " + jobType, leftColX, detailsY);
            detailsY += 35;

            const genderMatch = job.requirements?.match(/gender:\s*([a-z\-]+)/i);
            if (genderMatch && genderMatch[1]) {
                ctx.fillText("Gender: " + genderMatch[1].charAt(0).toUpperCase() + genderMatch[1].slice(1), leftColX, detailsY);
                detailsY += 35;
            }

            const contentY = detailsY + 20;

            // Requirements
            if (showRequirements && requirements.length > 0) {
                const reqY = contentY + 20;
                ctx.fillStyle = "#78716C";
                ctx.font = "bold 20px Georgia, serif";
                ctx.fillText("Requirements:", leftColX, reqY);

                ctx.fillStyle = "#1C1917";
                ctx.font = "bold 23px Inter, sans-serif";
                requirements.forEach((req, idx) => {
                    ctx.fillText("*  " + req, leftColX, reqY + 45 + (idx * 45));
                });
            }

            // QR Code
            const rightColX = 720;
            if (showQrCode && qrImage) {
                const qrY = contentY + 80;
                ctx.strokeStyle = "#1C1917";
                ctx.lineWidth = 1;
                ctx.strokeRect(rightColX, qrY, 180, 180);
                ctx.fillStyle = "#FFFFFF";
                ctx.fillRect(rightColX + 1, qrY + 1, 178, 178);
                try {
                    ctx.drawImage(qrImage, rightColX + 15, qrY + 15, 150, 150);
                } catch (e) {}
            }

            drawFooterDetails("#1C1917", "#D6D3D1");
        }
    };

    // Trigger canvas draw when state changes
    useEffect(() => {
        if (canvasRef.current) {
            drawFlier(canvasRef.current);
            const timer = setTimeout(() => {
                if (canvasRef.current) drawFlier(canvasRef.current);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [theme, showSalary, showQrCode, showRequirements, showFeaturedImage, qrImage, featuredImg, logoImg, job]);

    const handleDownload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        try {
            const dataUrl = canvas.toDataURL("image/png");
            const link = document.createElement("a");
            link.download = `${jobTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-flier.png`;
            link.href = dataUrl;
            link.click();
            toast.success("Flier downloaded successfully!");
        } catch (error) {
            console.error("Canvas export failed", error);
            toast.error("Failed to generate and download PNG");
        }
    };

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(jobUrl);
            setIsCopied(true);
            toast.success("Job link copied to clipboard!");
            setTimeout(() => setIsCopied(false), 2000);
        } catch (e) {
            toast.error("Failed to copy link");
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
            {/* Preview Panel */}
            <div className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-950 p-4 border border-slate-800 rounded-xl">
                <span className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-widest text-center">Live Flier Preview</span>
                <div className="w-full max-w-[420px] aspect-square rounded-lg overflow-hidden shadow-2xl border border-slate-800/80">
                    <canvas
                        ref={canvasRef}
                        className="w-full h-full object-contain bg-slate-900"
                        style={{ display: "block" }}
                    />
                </div>
                <p className="text-[10px] text-slate-500 mt-2 text-center">
                    Standard square size (1080x1080px). Auto-includes logo, job details, requirements, and featured image.
                </p>
            </div>

            {/* Controls Panel */}
            <div className="lg:col-span-5 space-y-6">
                <div>
                    <h3 className="text-sm font-bold text-slate-300 mb-3">1. Select Template Theme</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { id: "modern-dark", name: "Modern Dark", colors: "bg-slate-800 border-emerald-500/50 text-white" },
                            { id: "sunset-glow", name: "Sunset Glow (Split Banner)", colors: "bg-gradient-to-b from-indigo-500 to-white text-slate-900 border-slate-200" },
                            { id: "ocean-breeze", name: "Ocean Breeze (Studio Style)", colors: "bg-[#ECEBE6] text-black border-black" },
                            { id: "minimalist-light", name: "Minimalist Light", colors: "bg-stone-100 text-stone-900 border-stone-300" }
                        ].map((t) => (
                            <button
                                type="button"
                                key={t.id}
                                onClick={() => setTheme(t.id as FlierTheme)}
                                className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 text-xs font-bold transition-all ${t.colors} ${
                                    theme === t.id
                                        ? "ring-2 ring-primary ring-offset-2 ring-offset-slate-900 scale-[1.02]"
                                        : "opacity-70 hover:opacity-100"
                                }`}
                            >
                                {t.name}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-300">2. Customize Content</h3>
                    
                    <div className="flex items-center space-x-3 bg-slate-950/40 p-3 rounded-lg border border-slate-800/60">
                        <Checkbox
                            id="showFeaturedImage"
                            checked={showFeaturedImage}
                            onCheckedChange={(checked) => setShowFeaturedImage(!!checked)}
                        />
                        <Label htmlFor="showFeaturedImage" className="text-xs font-medium text-slate-400 cursor-pointer">
                            Display Featured Image
                        </Label>
                    </div>

                    <div className="flex items-center space-x-3 bg-slate-950/40 p-3 rounded-lg border border-slate-800/60">
                        <Checkbox
                            id="showRequirements"
                            checked={showRequirements}
                            onCheckedChange={(checked) => setShowRequirements(!!checked)}
                        />
                        <Label htmlFor="showRequirements" className="text-xs font-medium text-slate-400 cursor-pointer">
                            Display Job Requirements
                        </Label>
                    </div>

                    <div className="flex items-center space-x-3 bg-slate-950/40 p-3 rounded-lg border border-slate-800/60">
                        <Checkbox
                            id="showSalary"
                            checked={showSalary}
                            onCheckedChange={(checked) => setShowSalary(!!checked)}
                        />
                        <Label htmlFor="showSalary" className="text-xs font-medium text-slate-400 cursor-pointer">
                            Display Salary Range ({salaryText || "No salary listed"})
                        </Label>
                    </div>
                </div>

                <div className="pt-2 space-y-3">
                    <Button
                        type="button"
                        onClick={handleDownload}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                    >
                        <Download size={18} /> Download PNG
                    </Button>

                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCopyLink}
                            className="flex-1 border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-bold"
                        >
                            {isCopied ? <Check size={14} className="mr-2 text-green-500" /> : <Copy size={14} className="mr-2" />}
                            Copy Link
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => window.open(jobUrl, "_blank")}
                            className="flex-1 border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-bold"
                        >
                            <Eye size={14} className="mr-2" /> View Live
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
