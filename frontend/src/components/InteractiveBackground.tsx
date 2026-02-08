import { useRef } from "react";
import { motion } from "framer-motion";

// Update Wave component to accept color prop
const Wave = ({
    delay = 0,
    opacity = 0.5,
    yOffset = 0,
    duration = 10,
    color = "from-blue-50/40"
}: {
    delay?: number,
    opacity?: number,
    yOffset?: number,
    duration?: number,
    color?: string
}) => (
    <motion.div
        className="absolute w-[200vw] h-[200vh] left-[-50vw] top-[-50vh]"
        style={{ opacity }}
        animate={{
            rotate: [0, 360],
        }}
        transition={{
            duration: duration,
            repeat: Infinity,
            ease: "linear",
            delay: delay
        }}
    >
        <div
            className={`w-full h-full rounded-[43%] bg-gradient-to-b ${color} to-white/0`}
            style={{
                transform: `translateY(${yOffset}%)`,
                filter: 'blur(30px)' // Soften edges for "light gradient" feel
            }}
        />
    </motion.div>
);

const InteractiveBackground = () => {
    // Mouse interaction removed as per request for "static" but dynamic looking background
    const containerRef = useRef<HTMLDivElement>(null);

    return (
        <div
            ref={containerRef}
            className="fixed inset-0 -z-20 overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-[#0B1121] pointer-events-none"
        >
            {/* Dynamic Multi-Color Wave Layers - Enhanced with more vibrant, distinct colors */}
            {/* Using mix-blend-multiply to create rich color overlaps */}
            <div className="absolute inset-0 overflow-hidden opacity-90 mix-blend-multiply">
                {/* Electric Blue - The Core */}
                <Wave delay={0} duration={35} opacity={0.5} yOffset={35} color="from-blue-600/20" />

                {/* Tech Violet - Innovation */}
                <Wave delay={-5} duration={45} opacity={0.4} yOffset={40} color="from-violet-600/15" />

                {/* Growth Emerald - Stability */}
                <Wave delay={-12} duration={40} opacity={0.35} yOffset={45} color="from-emerald-500/15" />

                {/* Future Cyan - Speed */}
                <Wave delay={-20} duration={50} opacity={0.35} yOffset={50} color="from-cyan-500/20" />
            </div>
        </div>
    );
};

export default InteractiveBackground;
