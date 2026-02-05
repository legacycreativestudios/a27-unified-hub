import { motion } from "framer-motion";

const ValueSection = () => {
    return (
        <section className="py-24 md:py-32 bg-background relative border-y border-border/50">
            <div className="max-w-4xl mx-auto px-4 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="space-y-8"
                >
                    <span className="text-sm font-medium tracking-widest uppercase">
                        Why A27 Exists
                    </span>

                    <h2 className="text-3xl md:text-5xl font-heading font-medium text-foreground leading-tight text-balance">
                        Built for Clients Who Expect Things Done <span className="italic font-serif text-muted-foreground/80">Properly</span>
                    </h2>

                    <div className="w-16 h-[1px] bg-gold/50 mx-auto my-8" />

                    <p className="text-lg md:text-xl text-muted-foreground leading-relaxed text-balance max-w-2xl mx-auto">
                        Most service companies focus on speed. We focus on <span className="text-foreground font-medium">precision</span>, <span className="text-foreground font-medium">accountability</span>, and <span className="text-foreground font-medium">outcomes</span>.
                    </p>

                    <p className="text-lg md:text-xl text-muted-foreground leading-relaxed text-balance max-w-2xl mx-auto">
                        A27 Global Services was created for individuals and organizations who do not want trial-and-error — they want experienced professionals who understand responsibility.
                    </p>
                </motion.div>
            </div>
        </section>
    );
};

export default ValueSection;
