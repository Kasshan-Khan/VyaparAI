import { useState, useEffect } from "react";
import { ArrowRight, ScanLine, FileSearch, ShieldCheck, LayoutDashboard, Brain, CheckCircle2, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth";

import InteractiveBackground from "@/components/InteractiveBackground";
import DashboardPreview from "@/components/DashboardPreview";

const Counter = ({ value, duration = 2000 }: { value: string, duration?: number }) => {
  const [count, setCount] = useState(0);

  // Clean the value string by removing commas before parsing
  const cleanedValue = value.replace(/,/g, '');
  const numericValue = parseFloat(cleanedValue.replace(/[^0-9.]/g, ""));
  const suffix = cleanedValue.replace(/[0-9.]/g, "");
  const decimals = cleanedValue.includes(".") ? cleanedValue.split(".")[1].replace(/[^0-9]/g, "").length : 0;

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);

      // Easing function (easeOutExpo)
      const ease = (x: number) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));

      setCount(numericValue * ease(percentage));

      if (progress < duration) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [numericValue, duration]);

  return (
    <span>
      {count.toFixed(decimals)}
      {suffix}
    </span>
  );
};

const HeroSection = () => {
  const { isLoggedIn } = useAuth();
  return (
    <section className="relative overflow-hidden pt-16 pb-12 lg:pb-20">
      {/* Premium Gradient Background */}
      <InteractiveBackground />

      {/* Overlay Gradient for readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background pointer-events-none" />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 z-10 flex flex-col items-center">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex justify-center mb-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary backdrop-blur-md shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              VyaparAI Intelligence Engine
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl font-extrabold leading-tight tracking-tight text-foreground sm:text-6xl lg:text-7xl drop-shadow-sm"
          >
            Financial Clarity. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 animate-gradient-x">
              Risk Control.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl"
          >
            Visualize 100% of your financial data in real-time. Detect anomalies instantly with our autonomous auditing agent.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            {isLoggedIn ? (
              <Button size="lg" className="h-12 min-w-[160px] gap-2 rounded-full text-base font-semibold shadow-lg shadow-primary/20 transition-all hover:scale-105" asChild>
                <Link to="/dashboard">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
              </Button>
            ) : (
              <Button size="lg" className="h-12 min-w-[160px] gap-2 rounded-full text-base font-semibold shadow-lg shadow-primary/20 transition-all hover:scale-105" asChild>
                <Link to="/signup">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            )}
            <Button size="lg" variant="outline" className="h-12 min-w-[160px] gap-2 rounded-full border-input bg-background/50 backdrop-blur-sm text-base font-semibold hover:bg-accent/5 transition-all" asChild>
              <a href="#features">See Features</a>
            </Button>
          </motion.div>
        </div>

        {/* 3D Dashboard Preview Container */}
        <motion.div
          initial={{ opacity: 0, y: 60, rotateX: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.4 }}
          style={{ perspective: "1000px" }}
          className="mt-12 relative w-full max-w-5xl group"
        >
          {/* Glowing Backlight */}
          <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500/30 to-blue-600/30 blur-3xl rounded-[3rem] opacity-40 group-hover:opacity-60 transition-opacity duration-1000" />

          <div className="relative rounded-2xl border border-white/10 bg-background/40 backdrop-blur-xl shadow-2xl overflow-hidden ring-1 ring-white/20 transition-transform duration-500 hover:scale-[1.01]">
            {/* The Dashboard Preview Component */}
            <div className="pointer-events-none select-none"> {/* Prevent interaction with preview, strictly visual */}
              <DashboardPreview />
            </div>

            {/* Reflection Overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none" />
          </div>

          {/* Floating Feature Badges */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-8 top-20 hidden lg:flex items-center gap-2 rounded-full border border-white/10 bg-background/80 p-2 pr-4 backdrop-blur-md shadow-lg"
          >
            <div className="rounded-full bg-green-500/10 p-1.5">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </div>
            <span className="text-sm font-semibold text-foreground">Audit Ready</span>
          </motion.div>

          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -left-8 bottom-32 hidden lg:flex items-center gap-2 rounded-full border border-white/10 bg-background/80 p-2 pr-4 backdrop-blur-md shadow-lg"
          >
            <div className="rounded-full bg-cyan-500/10 p-1.5">
              <Brain className="h-4 w-4 text-cyan-500" />
            </div>
            <span className="text-sm font-semibold text-foreground">AI Analysis</span>
          </motion.div>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-16 grid w-full max-w-5xl grid-cols-1 gap-8 sm:grid-cols-3 border-t border-border/40 pt-8"
        >
          {[
            { label: "Data Coverage", value: "100%", sub: "Full visibility across all sources", icon: ScanLine },
            { label: "False Positives", value: "<0.1%", sub: "Industry leading accuracy", icon: FileSearch },
            { label: "Processing Speed", value: "0.4s", sub: "Real-time anomaly detection", icon: TrendingUp },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center text-center">
              <div className="mb-4 rounded-2xl bg-primary/5 p-3 text-primary">
                <stat.icon className="h-6 w-6" />
              </div>
              <h3 className="text-3xl font-bold tracking-tight text-foreground">{stat.value}</h3>
              <p className="font-semibold text-foreground/80 mt-1">{stat.label}</p>
              <p className="text-sm text-muted-foreground mt-2 max-w-[200px]">{stat.sub}</p>
            </div>
          ))}
        </motion.div>

      </div>
    </section>
  );
};

export default HeroSection;
