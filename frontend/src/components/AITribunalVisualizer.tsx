"use client"
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText,
    Activity,
    Brain,
    ShieldCheck
} from 'lucide-react';
import { useTheme } from "./theme-provider";

const EnsembledAIHub = () => {
    const { theme } = useTheme();
    const [activeStep, setActiveStep] = useState(0); // 0: Idle, 1: Rules, 2: Stats, 3: ML, 4: Consensus
    const [isPaused, setIsPaused] = useState(false);

    // Animation Loop
    useEffect(() => {
        if (isPaused) return;

        const interval = setInterval(() => {
            setActiveStep((prev) => (prev + 1) % 5);
        }, 1800);

        return () => clearInterval(interval);
    }, [isPaused]);

    return (
        <div className="relative w-full py-16 md:py-24 bg-background overflow-hidden flex items-center justify-center min-h-[700px]"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Background Grid Pattern - Theme Aware */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05]"
                style={{
                    backgroundImage: `linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)`,
                    backgroundSize: '50px 50px',
                }}
            />

            {/* Glowing Center Effect */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 dark:bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

            <div className="relative w-full max-w-5xl px-4 flex items-center justify-center">

                {/* --- MAIN ORBIT & CORE --- */}
                <div className="relative w-[340px] h-[340px] md:w-[550px] md:h-[550px] flex items-center justify-center">

                    {/* 1. Orbit Rings (Static Visuals) */}
                    <div className="absolute inset-0 rounded-full border border-dashed border-primary/20" />
                    <div className="absolute inset-12 md:inset-20 rounded-full border border-dashed border-primary/10" />

                    {/* 2. CENTRAL CORE (The Invoice Processing Unit) */}
                    <div className="relative w-[180px] h-[180px] md:w-[280px] md:h-[280px] flex items-center justify-center z-10">
                        {/* Rotating Background Sector Effect */}
                        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/5 to-transparent animate-spin-slow duration-[20s]" />
                        <div className="absolute inset-2 md:inset-4 rounded-full bg-card/80 backdrop-blur-md border border-border/50 shadow-2xl flex items-center justify-center overflow-hidden">

                            {/* THE INVOICE CARD */}
                            <motion.div
                                className="relative w-24 h-32 md:w-32 md:h-44 bg-background border border-border rounded-lg shadow-md flex flex-col items-center p-3 gap-2"
                                animate={activeStep === 4 ? { scale: 1.05, borderColor: '#10B981', boxShadow: '0 0 20px rgba(16,185,129,0.2)' } : {}}
                            >
                                {/* Invoice Header */}
                                <div className="w-full h-8 bg-muted/50 rounded flex items-center px-2 gap-1 mb-1">
                                    <div className="w-2 h-2 rounded-full bg-red-400/50" />
                                    <div className="w-2 h-2 rounded-full bg-yellow-400/50" />
                                    <div className="w-2 h-2 rounded-full bg-green-400/50" />
                                </div>
                                {/* Invoice Lines */}
                                <div className="w-full space-y-1.5">
                                    <div className="w-3/4 h-1.5 bg-muted rounded" />
                                    <div className="w-1/2 h-1.5 bg-muted rounded" />
                                    <div className="w-full h-1.5 bg-muted rounded" />
                                    <div className="w-5/6 h-1.5 bg-muted rounded" />
                                </div>

                                {/* Scanning Laser */}
                                <motion.div
                                    className="absolute left-0 w-full h-[2px] bg-primary shadow-[0_0_10px_rgba(var(--primary),0.8)] z-20"
                                    animate={{ top: ["5%", "95%", "5%"], opacity: activeStep === 4 ? 0 : 1 }}
                                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                />

                                {/* CONSENSUS SHIELD OVERLAY */}
                                <AnimatePresence>
                                    {activeStep === 4 && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.5 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="absolute inset-0 bg-background/90 backdrop-blur-[1px] flex flex-col items-center justify-center text-center z-30"
                                        >
                                            <ShieldCheck className="w-8 h-8 md:w-12 md:h-12 text-emerald-500 mb-1" />
                                            <span className="text-[10px] md:text-xs font-bold text-emerald-600">99.8% SAFE</span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>

                        </div>
                    </div>

                    {/* 3. SATELLITE NODES (The 3 Ensembles) */}

                    {/* Node 1: Rules (Top Left - 135deg) */}
                    <MethodologyNode
                        active={activeStep === 1 || activeStep === 4}
                        icon={<FileText className="w-5 h-5 md:w-6 md:h-6" />}
                        title="Rules Engine"
                        desc="Compliance Check"
                        details="Checks invoice against 50+ global compliance frameworks."
                        position="top-left"
                        color="text-blue-500"
                    />

                    {/* Node 2: Stats (Top Right - 45deg) */}
                    <MethodologyNode
                        active={activeStep === 2 || activeStep === 4}
                        icon={<Activity className="w-5 h-5 md:w-6 md:h-6" />}
                        title="Statistical"
                        desc="Anomaly Detection"
                        details="Detects price anomalies, volume spikes, and outliers."
                        position="top-right"
                        color="text-purple-500"
                    />

                    {/* Node 3: ML (Bottom - 270deg) */}
                    <MethodologyNode
                        active={activeStep === 3 || activeStep === 4}
                        icon={<Brain className="w-5 h-5 md:w-6 md:h-6" />}
                        title="Machine Learning"
                        desc="Pattern Recognition"
                        details="Predicts fraud probability using historical vendor patterns."
                        position="bottom"
                        color="text-orange-500"
                    />

                </div>

            </div>
        </div>
    );
};

// Sub-component
const MethodologyNode = ({ active, icon, title, desc, details, position, color }: any) => {
    const [isHovered, setIsHovered] = useState(false);

    const posClasses = {
        'top-left': 'top-[15%] left-[15%] md:top-[12%] md:left-[12%]',
        'top-right': 'top-[15%] right-[15%] md:top-[12%] md:right-[12%]',
        'bottom': 'bottom-[5%] left-1/2 -translate-x-1/2 md:bottom-[5%]'
    };

    const textClasses = {
        'top-left': 'text-right right-full mr-4',
        'top-right': 'text-left left-full ml-4',
        'bottom': 'text-center top-full mt-4'
    };

    // Tooltip positioning
    const tooltipClasses = {
        'top-left': 'right-full mr-4 bottom-full mb-2',
        'top-right': 'left-full ml-4 bottom-full mb-2',
        'bottom': 'bottom-full mb-4 left-1/2 -translate-x-1/2'
    };

    return (
        <div className={`absolute ${posClasses[position as keyof typeof posClasses]} z-30`}>
            <motion.div
                className={`relative group flex items-center justify-center cursor-pointer`}
                animate={active || isHovered ? { scale: 1.15 } : { scale: 1 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* Node Circle */}
                <div
                    className={`w-16 h-16 md:w-20 md:h-20 rounded-full bg-card border-2 flex items-center justify-center shadow-lg transition-colors duration-500 z-20 relative ${active || isHovered ? `border-current ${color} shadow-[0_0_20px_rgba(0,0,0,0.2)]` : 'border-border text-muted-foreground'}`}
                >
                    {icon}

                    {/* Active Ripple */}
                    {(active || isHovered) && (
                        <div className={`absolute inset-0 rounded-full border-2 border-current opacity-50 animate-ping ${color}`} />
                    )}
                </div>

                {/* Text Label (Standard) */}
                <div className={`absolute w-32 md:w-40 ${textClasses[position as keyof typeof textClasses]} transition-opacity duration-300 ${isHovered ? 'opacity-0' : 'opacity-100'}`}>
                    <h3 className={`font-bold text-sm md:text-base leading-tight ${active ? 'text-foreground' : 'text-muted-foreground'}`}>{title}</h3>
                    <p className="text-[10px] md:text-xs text-muted-foreground leading-tight">{desc}</p>
                </div>

                {/* Expanded Tooltip on Hover */}
                <AnimatePresence>
                    {isHovered && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.9 }}
                            className={`absolute w-48 p-3 rounded-xl bg-popover border border-border shadow-xl z-50 pointer-events-none ${tooltipClasses[position as keyof typeof tooltipClasses]}`}
                        >
                            <h4 className={`font-bold text-sm mb-1 ${color}`}>{title}</h4>
                            <p className="text-xs text-popover-foreground leading-snug">{details}</p>
                        </motion.div>
                    )}
                </AnimatePresence>

            </motion.div>
        </div>
    );
};

export default EnsembledAIHub;
