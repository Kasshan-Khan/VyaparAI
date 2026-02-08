import { motion } from "framer-motion";

const logos = [
  "Acme Corp",
  "Globex",
  "Soylent",
  "Initech",
  "Umbrella",
  "Hooli",
  "Massive Dynamic",
  "Cyberdyne",
];

const TrustSignals = () => {
  return (
    <section className="bg-transparent py-10 border-b border-border overflow-hidden">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="mb-8 text-center text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Trusted by leading audit firms
        </p>

        <div className="relative flex w-full overflow-hidden mask-gradient">
          {/* Gradient Masks for fading edges */}
          <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-20 bg-gradient-to-r from-background to-transparent" />
          <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-20 bg-gradient-to-l from-background to-transparent" />

          <motion.div
            className="flex min-w-full shrink-0 gap-16 py-4"
            animate={{ x: "-100%" }}
            transition={{
              repeat: Infinity,
              repeatType: "loop",
              duration: 30,
              ease: "linear",
            }}
          >
            {[...logos, ...logos, ...logos].map((name, index) => (
              <span
                key={`${name}-${index}`}
                className="whitespace-nowrap select-none text-xl font-bold tracking-tight text-muted-foreground/60 hover:text-primary transition-colors cursor-pointer"
              >
                {name}
              </span>
            ))}
          </motion.div>

          <motion.div
            className="flex min-w-full shrink-0 gap-16 py-4"
            animate={{ x: "-100%" }}
            transition={{
              repeat: Infinity,
              repeatType: "loop",
              duration: 30,
              ease: "linear",
            }}
          >
            {[...logos, ...logos, ...logos].map((name, index) => (
              <span
                key={`${name}-${index}-duplicate`}
                className="whitespace-nowrap select-none text-xl font-bold tracking-tight text-muted-foreground/60 hover:text-primary transition-colors cursor-pointer"
              >
                {name}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TrustSignals;
