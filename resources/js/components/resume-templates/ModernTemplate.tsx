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

const ModernTemplate = ({ data }: { data: ResumeData }) => {
    return (
        <div className="w-full h-full bg-white text-slate-800 flex flex-col min-h-[1100px] font-sans">
            {/* Header Section */}
            <div className="bg-slate-900 text-white p-12 flex justify-between items-start print:bg-slate-900 print:text-white">
                <div className="space-y-4">
                    <div>
                        <h1 className="text-4xl font-bold uppercase tracking-widest leading-none">{data.user?.name}</h1>
                        <p className="text-sm uppercase tracking-[0.2em] text-gray-400 mt-2">{data.title}</p>
                    </div>

                    <div className="flex flex-col gap-1 text-xs text-gray-400 font-light mt-4">
                        {data.user?.phone && (
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-500 w-12 uppercase">Phone:</span>
                                <span>{data.user.phone}</span>
                            </div>
                        )}
                        {data.user?.email && (
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-500 w-12 uppercase">Email:</span>
                                <span>{data.user.email}</span>
                            </div>
                        )}
                        {data.location && (
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-500 w-12 uppercase">Home:</span>
                                <span>{data.location}</span>
                            </div>
                        )}
                    </div>
                </div>

                {data.user?.avatar && (
                    <div className="border-2 border-white/20 rounded-full p-1">
                        <img
                            src={data.user.avatar}
                            alt={data.user.name}
                            className="w-20 h-20 rounded-full object-cover grayscale"
                        />
                    </div>
                )}
            </div>

            {/* Main Content Grid */}
            <div className="flex-1 grid grid-cols-12">
                {/* Left Column (Narrow) */}
                <div className="col-span-4 bg-gray-50/50 p-10 border-r border-gray-100 flex flex-col gap-10">

                    {/* Objective / Profile */}
                    {data.bio && (
                        <div className="space-y-4">
                            <h3 className="uppercase tracking-widest text-sm font-bold text-slate-800 border-b border-slate-200 pb-2">Profile</h3>
                            <p className="text-xs text-slate-600 leading-relaxed text-justify">
                                {data.bio}
                            </p>
                        </div>
                    )}

                    {/* Skills */}
                    <div className="space-y-4">
                        <h3 className="uppercase tracking-widest text-sm font-bold text-slate-800 border-b border-slate-200 pb-2">Skills</h3>
                        {data.skills && data.skills.length > 0 ? (
                            <div className="grid grid-cols-1 gap-2">
                                {data.skills.map((skill, i) => (
                                    <div key={i} className="text-xs font-medium text-slate-600 flex items-center gap-2">
                                        <div className="w-1 h-1 bg-slate-400 rounded-full"></div>
                                        {skill}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400 italic">No skills listed</p>
                        )}
                    </div>


                </div>

                {/* Right Column (Wide) */}
                <div className="col-span-8 p-10 flex flex-col gap-10">

                    {/* Experience */}
                    <div className="space-y-6">
                        <h3 className="uppercase tracking-widest text-sm font-bold text-slate-800 border-b border-slate-200 pb-2">Experience</h3>
                        {data.experience && data.experience.length > 0 ? (
                            <div className="space-y-8">
                                {data.experience.map((exp: any, i: number) => (
                                    <div key={i} className="space-y-2">
                                        <div className="flex justify-between items-baseline border-b border-gray-50 pb-1 mb-2">
                                            <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wide">{exp.title || exp.position}</h4>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                                {exp.start_date && format(new Date(exp.start_date), 'MMM yyyy').toUpperCase()}
                                                {exp.current ? ' - PRESENT' : exp.end_date ? ` - ${format(new Date(exp.end_date), 'MMM yyyy').toUpperCase()}` : ''}
                                            </span>
                                        </div>

                                        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{exp.company}</div>

                                        <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap text-justify">
                                            {exp.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400 italic">No experience listed</p>
                        )}
                    </div>

                    {/* Education */}
                    <div className="space-y-6">
                        <h3 className="uppercase tracking-widest text-sm font-bold text-slate-800 border-b border-slate-200 pb-2">Education</h3>
                        {data.education && data.education.length > 0 ? (
                            <div className="space-y-6">
                                {data.education.map((edu: any, i: number) => (
                                    <div key={i} className="space-y-1">
                                        <div className="flex justify-between items-baseline">
                                            <h4 className="font-bold text-sm text-slate-800 uppercase">{edu.institution}</h4>
                                            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                                                {edu.start_date && format(new Date(edu.start_date), 'MMM yyyy')}
                                                {edu.current ? ' - Present' : edu.end_date ? ` - ${format(new Date(edu.end_date), 'MMM yyyy')}` : ''}
                                            </div>
                                        </div>
                                        <p className="text-xs text-slate-600 mt-1 font-medium">
                                            {edu.degree}{edu.field_of_study ? ` in ${edu.field_of_study}` : ''}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400 italic">No education provided</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ModernTemplate;
