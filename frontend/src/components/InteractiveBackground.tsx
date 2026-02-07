import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useTheme } from "./theme-provider";

const InteractiveBackground = () => {
    const { theme } = useTheme();
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollY } = useScroll();
    const y1 = useTransform(scrollY, [0, 1000], [0, 200]);
    const y2 = useTransform(scrollY, [0, 1000], [0, -150]);

    return (
        <div ref={containerRef} className="fixed inset-0 -z-50 overflow-hidden pointer-events-none">
            {/* Base Background Color */}
            <div className={`absolute inset-0 transition-colors duration-1000 ${theme === 'dark' ? 'bg-[#000510]' : 'bg-slate-50'}`} />

            {/* Mesh Gradient Orbs */}
            <motion.div
                animate={{
                    x: [0, 100, 0],
                    y: [0, 50, 0],
                    scale: [1, 1.2, 1]
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className={`absolute -top-[20%] -left-[10%] w-[70vw] h-[70vw] rounded-full blur-[120px] opacity-40 mix-blend-screen ${theme === 'dark' ? 'bg-indigo-900/40' : 'bg-blue-200/60'}`}
            />

            <motion.div
                animate={{
                    x: [0, -100, 0],
                    y: [0, 100, 0],
                    scale: [1, 1.5, 1]
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear", delay: 2 }}
                style={{ y: y1 }}
                className={`absolute top-[10%] -right-[20%] w-[60vw] h-[60vw] rounded-full blur-[100px] opacity-30 mix-blend-screen ${theme === 'dark' ? 'bg-cyan-900/30' : 'bg-cyan-100/60'}`}
            />

            <motion.div
                animate={{
                    x: [0, 50, -50, 0],
                    y: [0, -50, 50, 0],
                }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear", delay: 5 }}
                style={{ y: y2 }}
                className={`absolute -bottom-[20%] left-[20%] w-[50vw] h-[50vw] rounded-full blur-[100px] opacity-30 mix-blend-screen ${theme === 'dark' ? 'bg-blue-800/20' : 'bg-indigo-100/60'}`}
            />

            {/* Grid Overlay */}
            <div className={`absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-[0.03] ${theme === 'dark' ? 'invert' : ''}`}
                style={{ backgroundSize: '50px 50px' }}
            />

            {/* Noise Texture for that premium feel */}
            <div className="absolute inset-0 opacity-[0.015] mix-blend-overlay"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}
            />
        </div>
    );
};

export default InteractiveBackground;
