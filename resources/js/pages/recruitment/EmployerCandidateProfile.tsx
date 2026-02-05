import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
    ArrowLeft,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Briefcase,
    FileText,
    Activity,
    Building2
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import axios from "axios";
import { toast } from "sonner";
import { format } from "date-fns";

const EmployerCandidateProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCandidate = async () => {
            try {
                const response = await axios.get(`/jobs/candidates/${id}`);
                setData(response.data);
            } catch (error: any) {
                const message = error.response?.data?.message || "Failed to fetch candidate profile";
                toast.error(message);
                navigate("/dashboard/recruitment/employer/applications");
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchCandidate();
    }, [id, navigate]);

    if (loading) {
        return (
            <DashboardLayout>
                <div className="max-w-5xl mx-auto space-y-6 p-6">
                    <Skeleton className="h-40 w-full rounded-xl" />
                    <Skeleton className="h-96 w-full rounded-xl" />
                </div>
            </DashboardLayout>
        );
    }

    if (!data || !data.user) return null;

    const { user, applications } = data;
    const primaryResume = user.resumes?.find((r: any) => r.is_primary) || user.resumes?.[0];

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto space-y-8 p-6 pb-20">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
                        <ArrowLeft size={20} />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Candidate Profile</h1>
                        <p className="text-sm text-muted-foreground">View professional details and application history</p>
                    </div>
                </div>

                {/* Header Card */}
                <Card className="overflow-hidden border-none shadow-lg bg-gradient-to-br from-slate-900 to-slate-800 text-white">
                    <CardContent className="p-8">
                        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                            <Avatar className="h-32 w-32 border-4 border-white/10 shadow-2xl">
                                <AvatarImage src={user.avatar} />
                                <AvatarFallback className="text-4xl bg-white/5 text-white font-bold">
                                    {user.name.substring(0, 2).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>

                            <div className="flex-1 text-center md:text-left space-y-4">
                                <div>
                                    <h2 className="text-3xl font-bold tracking-tight">{user.name}</h2>
                                    <p className="text-slate-300 font-medium">{primaryResume?.title || "Professional Candidate"}</p>
                                </div>

                                <div className="flex flex-wrap justify-center md:justify-start gap-6 text-sm text-slate-300 pt-2">
                                    <div className="flex items-center gap-2">
                                        <Mail size={16} className="text-primary" />
                                        <a href={`mailto:${user.email}`} className="hover:text-white transition-colors">{user.email}</a>
                                    </div>
                                    {user.profile?.phone && (
                                        <div className="flex items-center gap-2">
                                            <Phone size={16} className="text-primary" />
                                            <a href={`tel:${user.profile.phone}`} className="hover:text-white transition-colors">{user.profile.phone}</a>
                                        </div>
                                    )}
                                    {(user.profile?.city || user.profile?.state) && (
                                        <div className="flex items-center gap-2">
                                            <MapPin size={16} className="text-primary" /> {user.profile?.city}, {user.profile?.state}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 min-w-[200px] w-full md:w-auto">
                                <Button className="w-full gap-2 bg-white text-slate-900 hover:bg-slate-100" asChild>
                                    <a href={`mailto:${user.email}`}>
                                        <Mail size={16} /> Contact Candidate
                                    </a>
                                </Button>
                                {primaryResume && (
                                    <Button variant="outline" className="w-full gap-2 border-white/20 hover:bg-white/10 text-white" asChild>
                                        <Link to={`/dashboard/recruitment/employer/applications/${applications[0]?.id}/cv`}>
                                            <FileText size={16} /> View Digital CV
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Left Column - Professional Info */}
                    <div className="md:col-span-2 space-y-8">
                        {/* Bio / Summary */}
                        {primaryResume?.bio && (
                            <section className="space-y-4">
                                <h3 className="text-lg font-bold flex items-center gap-2">
                                    <Activity className="h-5 w-5 text-primary" /> Professional Summary
                                </h3>
                                <Card>
                                    <CardContent className="p-6">
                                        <p className="text-muted-foreground leading-relaxed italic">
                                            "{primaryResume.bio}"
                                        </p>
                                    </CardContent>
                                </Card>
                            </section>
                        )}

                        {/* Experience */}
                        {primaryResume?.experience && primaryResume.experience.length > 0 && (
                            <section className="space-y-4">
                                <h3 className="text-lg font-bold flex items-center gap-2">
                                    <Briefcase className="h-5 w-5 text-primary" /> Work Experience
                                </h3>
                                <div className="space-y-4">
                                    {primaryResume.experience.map((exp: any, i: number) => (
                                        <Card key={i}>
                                            <CardContent className="p-6">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <h4 className="font-bold text-lg">{exp.position}</h4>
                                                        <p className="text-primary font-medium">{exp.company}</p>
                                                    </div>
                                                    <Badge variant="secondary">
                                                        {exp.start_date ? format(new Date(exp.start_date), 'MMM yyyy') : ''} -
                                                        {exp.current ? ' Present' : exp.end_date ? format(new Date(exp.end_date), 'MMM yyyy') : ''}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{exp.description}</p>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Education */}
                        {primaryResume?.education && primaryResume.education.length > 0 && (
                            <section className="space-y-4">
                                <h3 className="text-lg font-bold flex items-center gap-2">
                                    <Calendar className="h-5 w-5 text-primary" /> Education
                                </h3>
                                <div className="space-y-4">
                                    {primaryResume.education.map((edu: any, i: number) => (
                                        <Card key={i}>
                                            <CardContent className="p-6">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <h4 className="font-bold">{edu.institution}</h4>
                                                        <p className="text-sm text-muted-foreground">{edu.degree}{edu.field_of_study ? ` in ${edu.field_of_study}` : ''}</p>
                                                    </div>
                                                    <span className="text-xs text-muted-foreground">
                                                        {edu.start_date ? format(new Date(edu.start_date), 'yyyy') : ''} -
                                                        {edu.current ? ' Present' : edu.end_date ? format(new Date(edu.end_date), 'yyyy') : ''}
                                                    </span>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>

                    {/* Right Column - Side Info */}
                    <div className="space-y-8">
                        {/* Application History with this employer */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Building2 className="h-5 w-5 text-primary" /> Your Interactions
                                </CardTitle>
                                <CardDescription>History with your company</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {applications && applications.length > 0 ? (
                                    <div className="space-y-4">
                                        {applications.map((app: any) => (
                                            <div key={app.id} className="border-l-2 border-primary/20 pl-4 py-1 space-y-1">
                                                <Link
                                                    to={`/dashboard/recruitment/employer/applications/${app.id}`}
                                                    className="font-medium text-sm hover:text-primary transition-colors block"
                                                >
                                                    {app.job?.title}
                                                </Link>
                                                <div className="flex items-center justify-between">
                                                    <Badge variant="outline" className="text-[10px] uppercase py-0">{app.status}</Badge>
                                                    <span className="text-[10px] text-muted-foreground">{format(new Date(app.created_at), 'MMM d, yyyy')}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic text-center py-4">No application history found.</p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Skills */}
                        {primaryResume?.skills && primaryResume.skills.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Skills</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-wrap gap-2">
                                        {primaryResume.skills.map((skill: string, i: number) => (
                                            <Badge key={i} variant="secondary" className="bg-primary/5 text-primary border-primary/10">
                                                {skill}
                                            </Badge>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default EmployerCandidateProfile;
