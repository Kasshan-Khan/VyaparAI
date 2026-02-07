import { ArrowRight, ScanLine, FileSearch, ShieldCheck, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth";
import DynamicBackground from "@/components/DynamicBackground";
import heroDashboard from "@/assets/hero-dashboard.jpg";

const HeroSection = () => {
  const { isLoggedIn } = useAuth();
  return (
    <section className="relative overflow-hidden pt-20 pb-20 lg:pb-32">
      {/* MindBridge Particle Network Background */}
      <DynamicBackground />

      {/* Overlay Gradient for readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/90 via-primary/80 to-primary/95 pointer-events-none" />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 z-10">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex justify-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
              Financial Risk Intelligence
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-8 text-5xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl drop-shadow-sm"
          >
            AI-Powered Financial Intelligence{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 block mt-2">
              for the Modern Enterprise.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-blue-100/80 sm:text-xl"
          >
            See 100% of your data. Detect fraud instantly. Ensure compliance with confidence using our autonomous auditing agent.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            {isLoggedIn ? (
              <Button size="lg" className="h-14 gap-2 rounded-full bg-accent px-8 text-base font-bold text-accent-foreground hover:bg-cyan-400 shadow-[0_0_30px_-5px_hsl(var(--accent)/0.5)] transition-all hover:scale-105" asChild>
                <Link to="/dashboard">
                  <LayoutDashboard className="h-5 w-5" />
                  Go to Dashboard
                </Link>
              </Button>
            ) : (
              <Button size="lg" className="h-14 gap-2 rounded-full bg-accent px-8 text-base font-bold text-accent-foreground hover:bg-cyan-400 shadow-[0_0_30px_-5px_hsl(var(--accent)/0.5)] transition-all hover:scale-105" asChild>
                <Link to="/signup">
                  Get Started
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            )}
            <Button size="lg" variant="outline" className="h-14 gap-2 rounded-full border-white/20 bg-white/5 px-8 text-base font-bold text-white hover:bg-white/10 hover:text-white backdrop-blur-sm transition-all hover:border-white/40" asChild>
              <a href="#features">See Features</a>
            </Button>
          </motion.div>
        </div>

        {/* Floating Dashboard Preview (MindBridge Style) */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-20 relative mx-auto max-w-5xl rounded-xl border border-white/10 bg-white/5 p-2 shadow-2xl backdrop-blur-xl ring-1 ring-white/10 lg:rounded-2xl lg:p-4"
        >
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-accent/20 via-primary/0 to-accent/20 blur-xl opacity-50" />
          <img
            src={heroDashboard}
            alt="Financial Audit Dashboard"
            className="relative rounded-lg shadow-inner border border-white/10 w-full h-auto"
          />

          {/* Floating Stats Cards */}
          <div className="absolute -left-4 top-1/4 hidden lg:block animate-bounce [animation-duration:3s]">
            <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-background/80 p-4 backdrop-blur-md shadow-xl">
              <div className="p-2 bg-green-500/20 rounded-md">
                <ShieldCheck className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Risk Score</p>
                <p className="text-lg font-bold text-foreground">Low Risk</p>
              </div>
            </div>
          </div>

          <div className="absolute -right-4 bottom-1/4 hidden lg:block animate-bounce [animation-duration:4s]">
            <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-background/80 p-4 backdrop-blur-md shadow-xl">
              <div className="p-2 bg-accent/20 rounded-md">
                <ScanLine className="h-6 w-6 text-accent" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Scanned</p>
                <p className="text-lg font-bold text-foreground">14,203 Invoices</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Section moved below image */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.7 }}
          className="mx-auto mt-20 grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3"
        >
          {[
            { icon: ScanLine, value: "99.9%", label: "Transaction Coverage" },
            { icon: FileSearch, value: "0.01%", label: "False Positive Rate" },
            { icon: ShieldCheck, value: "100%", label: "Audit Readiness" },
          ].map((stat) => (
            <div key={stat.label} className="group rounded-xl border border-white/10 bg-white/5 p-6 text-center backdrop-blur-sm transition-all hover:bg-white/10 hover:-translate-y-1">
              <div className="flex flex-col items-center justify-center gap-3">
                <stat.icon className="h-8 w-8 text-accent group-hover:drop-shadow-[0_0_8px_rgba(0,181,226,0.5)] transition-all" />
                <span className="text-4xl font-extrabold text-white tracking-tight">{stat.value}</span>
              </div>
              <p className="mt-2 text-sm font-semibold text-blue-200/70 uppercase tracking-wide">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
