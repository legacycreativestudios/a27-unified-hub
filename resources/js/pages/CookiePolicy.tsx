import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/landing/Footer";
import BoxedLayout from "@/components/layout/BoxedLayout";
import { Cookie, Info, Settings, MousePointer2 } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";

const CookiePolicy = () => {
    useSEO({
        title: 'Cookie Policy',
        description: 'Learn about how A27 Global Services uses cookies and similar technologies. Manage your preferences and understand our cookie practices.',
        canonicalPath: '/cookies',
    });
    const sections = [
        {
            title: "What are cookies?",
            icon: Cookie,
            content: "Cookies are small text files that are stored on your device when you visit a website. They help us remember your preferences and improve your experience on the A27 platform."
        },
        {
            title: "How we use cookies",
            icon: Info,
            content: "We use cookies for essential site functions, such as authentication and session management. We also use analytics cookies to understand how users interact with our site, allowing us to optimize performance."
        },
        {
            title: "Managing your preferences",
            icon: Settings,
            content: "You can control or delete cookies through your browser settings. However, please note that disabling essential cookies may affect the functionality of the platform."
        },
        {
            title: "Third-party cookies",
            icon: MousePointer2,
            content: "Some of our services, such as payment processing and integrated analytics, may place their own cookies on your device. We encourage you to review their respective privacy policies."
        }
    ];

    return (
        <BoxedLayout>
            <Navbar />

            <div className="container mx-auto py-20 px-4 max-w-4xl">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-16"
                >
                    <div className="inline-block p-4 rounded-full bg-gold/10 text-gold mb-6">
                        <Cookie size={48} />
                    </div>
                    <h1 className="text-4xl md:text-6xl font-heading font-medium mb-6">Cookie <span className="text-plum">Policy</span></h1>
                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                        This policy explains how we use cookies and similar technologies to provide you with a high-definition experience on A27.
                    </p>
                    <p className="text-xs text-muted-foreground mt-4 uppercase tracking-widest">Last Updated: January 30, 2026</p>
                </motion.div>

                <div className="grid md:grid-cols-2 gap-8">
                    {sections.map((section, index) => (
                        <motion.section
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="p-8 border border-border/50 rounded-2xl bg-secondary/10 hover:bg-secondary/20 transition-all hover:shadow-lg hover:shadow-gold/5"
                        >
                            <div className="flex items-center gap-4 mb-4">
                                <div className="p-3 rounded-xl bg-plum/10 text-plum">
                                    <section.icon size={20} />
                                </div>
                                <h2 className="text-xl font-heading font-medium text-foreground">{section.title}</h2>
                            </div>
                            <p className="text-muted-foreground leading-relaxed">
                                {section.content}
                            </p>
                        </motion.section>
                    ))}
                </div>

                {/* Cookie Table Placeholder */}
                <div className="mt-16 overflow-x-auto rounded-2xl border border-border/50">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-secondary/30 border-b border-border/50">
                            <tr>
                                <th className="px-6 py-4 font-medium text-foreground">Cookie Name</th>
                                <th className="px-6 py-4 font-medium text-foreground">Type</th>
                                <th className="px-6 py-4 font-medium text-foreground">Purpose</th>
                                <th className="px-6 py-4 font-medium text-foreground">Duration</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                            <tr>
                                <td className="px-6 py-4 text-muted-foreground font-mono">a27_session</td>
                                <td className="px-6 py-4">Essential</td>
                                <td className="px-6 py-4">Maintains user session security and authentication.</td>
                                <td className="px-6 py-4">2 Hours</td>
                            </tr>
                            <tr>
                                <td className="px-6 py-4 text-muted-foreground font-mono">XSRF-TOKEN</td>
                                <td className="px-6 py-4">Essential</td>
                                <td className="px-6 py-4">Prevents Cross-Site Request Forgery attacks.</td>
                                <td className="px-6 py-4">1 Week</td>
                            </tr>
                            <tr>
                                <td className="px-6 py-4 text-muted-foreground font-mono">vite-ui-theme</td>
                                <td className="px-6 py-4">Functional</td>
                                <td className="px-6 py-4">Saves your preferred UI theme (Dark/Light).</td>
                                <td className="px-6 py-4">Persistent</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <Footer />
        </BoxedLayout>
    );
};

export default CookiePolicy;
