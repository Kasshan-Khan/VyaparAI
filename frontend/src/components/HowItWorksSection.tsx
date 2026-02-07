import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import AITribunalVisualizer from "./AITribunalVisualizer";

const HowItWorksSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="how-it-works" className="relative py-10 sm:py-16 overflow-hidden bg-background">
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center mb-12">
          <span className="inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            VyaparAI Methodology
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            A unique <span className="text-primary">ensemble AI</span> approach
          </h2>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
            VyaparAI combines rules-based tests, statistical modeling, and machine learning algorithms to produce a single, holistic risk score for every transaction.
          </p>
        </div>

        <div ref={ref} className="w-full">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <AITribunalVisualizer />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
