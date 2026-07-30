import { MapPin, Mail, Phone, Globe } from "lucide-react";
import { format } from "date-fns";

interface ResumeData {
    title: string;
    bio?: string;
    skills?: string[];
    experience?: any[];
    education?: any[];
    social_links?: any;
    preferred_job_type?: string[];
    experience_level?: string;
    education_level?: string[];
    location?: string;
    user?: {
        name: string;
        email: string;
        phone?: string;
        avatar?: string;
    };
}

const MinimalTemplate = ({ data }: { data: ResumeData }) => {
    return (
        <div className="w-full h-full bg-white text-black p-12 max-w-[210mm] mx-auto min-h-[1100px] print:p-0 print:max-w-none">
            {/* Header */}
            <header className="border-b-2 border-black pb-6 mb-8">
                <h1 className="text-5xl font-serif font-bold tracking-tight mb-2">{data.user?.name}</h1>
                <p className="text-xl text-gray-600 italic font-serif mb-4">{data.title}</p>

                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600 font-medium">
                    {data.user?.email && (
                        <div className="flex items-center gap-1">
                            <Mail className="w-4 h-4" />
                            {data.user.email}
                        </div>
                    )}
                    {data.user?.phone && (
                        <div className="flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            {data.user.phone}
                        </div>
                    )}
                    {data.location && (
                        <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {data.location}
                        </div>
                    )}
                    {data.social_links?.portfolio && (
                        <div className="flex items-center gap-1">
                            <Globe className="w-4 h-4" />
                            Portfolio
                        </div>
                    )}
                </div>
            </header>

            <div className="grid gap-10">
                {/* Summary */}
                {data.bio && (
                    <section>
                        <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-200 pb-2 mb-4 text-gray-500">Profile</h2>
                        <p className="text-gray-800 leading-relaxed font-serif text-lg">{data.bio}</p>
                    </section>
                )}

                {/* Experience */}
                {data.experience && data.experience.length > 0 && (
                    <section>
                        <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-200 pb-2 mb-6 text-gray-500">Experience</h2>
                        <div className="space-y-8">
                            {data.experience.map((exp: any, i: number) => (
                                <div key={i}>
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h3 className="font-bold text-xl">{exp.company}</h3>
                                        <span className="text-sm text-gray-500 font-medium">
                                            {exp.start_date && format(new Date(exp.start_date), 'MMM yyyy')}
                                            {exp.current ? ' - Present' : exp.end_date ? ` - ${format(new Date(exp.end_date), 'MMM yyyy')}` : ''}
                                        </span>
                                    </div>
                                    <div className="text-gray-700 font-medium italic mb-2">{exp.title || exp.position}</div>
                                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{exp.description}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Education */}
                <section>
                    <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-200 pb-2 mb-6 text-gray-500">Education</h2>
                    {data.education && data.education.length > 0 ? (
                        <div className="grid gap-4">
                            {data.education.map((edu: any, i: number) => (
                                <div key={i} className="flex justify-between">
                                    <div>
                                        <div className="font-bold text-lg">{edu.institution}</div>
                                        <div className="text-gray-600">{edu.degree}{edu.field_of_study ? ` in ${edu.field_of_study}` : ''}</div>
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        {edu.start_date && format(new Date(edu.start_date), 'yyyy')}
                                        {edu.current ? ' - Present' : edu.end_date ? ` - ${format(new Date(edu.end_date), 'yyyy')}` : ''}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-400 italic">No education provided</p>
                    )}
                </section>

                {/* Skills */}
                {data.skills && data.skills.length > 0 && (
                    <section>
                        <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-200 pb-2 mb-4 text-gray-500">Skills</h2>
                        <div className="flex flex-wrap gap-x-2 gap-y-2">
                            {data.skills.map((skill, i) => (
                                <span key={i} className="text-gray-800 bg-gray-100 px-3 py-1 rounded text-sm print:border print:border-gray-200">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </section>
                )}

                {/* Preferences */}
                {(data.preferred_job_type || data.experience_level) && (
                    <section>
                        <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-200 pb-2 mb-4 text-gray-500">Preferences</h2>
                        <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                            {data.experience_level && (
                                <div>
                                    <span className="font-medium text-gray-900 mr-2">Experience Level:</span>
                                    <span className="capitalize">{data.experience_level.replace('-', ' ')}</span>
                                </div>
                            )}
                            {data.preferred_job_type && data.preferred_job_type.length > 0 && (
                                <div>
                                    <span className="font-medium text-gray-900 mr-2">Looking for:</span>
                                    <span className="capitalize">{data.preferred_job_type.map(t => t.replace('-', ' ')).join(', ')}</span>
                                </div>
                            )}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
};

export default MinimalTemplate;
