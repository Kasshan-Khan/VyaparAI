import React, { useEffect, useRef, useMemo } from 'react';

// === Configuration ===
const PLANE_COUNT = 5;
const TRAIL_LENGTH = 150; // Increased to ensure long trail doesn't run out
const TRAIL_WIDTH = 2;
const TRAIL_FADE = true;

// === Geometry Constants ===
const OFFSET_RADIUS_PX = 0.0;
const TAIL_ANGLE_OFFSET_DEG = 135;

interface PlaneState {
    id: number;
    color: string;
    pathType: number;
    delay: number;
    duration: number;

    // Runtime
    iteration: number;
    startTime: number;
    isActive: boolean;

    // Physics
    x: number;
    y: number;
    rotation: number;
    opacity: number;

    // Trail
    trail: { x: number; y: number; time: number }[];
}

const generatePath = (type: number): SVGPathElement => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

    // SPREAD OUT: Use different 'cruising altitudes' (Y zones) to avoid clumping
    // MIX DIRECTIONS: Ensure some paths start from Left (-x) and some from Right (>100x)
    let d = "";
    switch (type) {
        case 0: // Top Zone Loop (Left -> Right)
            d = "M -10,20 C 30,0 70,40 110,20 S 150,0 190,20";
            break;
        case 1: // Bottom-Mid Arch (Right -> Left)
            // Start at 110 (Right), Curve to -20 (Left)
            d = "M 110,80 C 80,60 40,90 10,70 S -30,50 -60,80";
            break;
        case 2: // Vertical Sine (Top -> Bottom)
            d = "M 20,-10 C 10,20 40,50 20,80 S 10,120 40,140";
            break;
        case 3: // Wide Spiral Entry (Left -> Right Diagonal)
            d = "M -10,-10 Q 50,80 120,120";
            break;
        case 4: // Center Orbit (Right -> Left)
            // Start at 120 (Right), Orbit to -40 (Left)
            d = "M 120,30 C 90,60 90,0 50,30 S -10,60 -40,30";
            break;
        default:
            d = "M -10,50 L 110,50";
    }

    path.setAttribute("d", d);
    return path;
};

const FintechAirplane = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const requestRef = useRef<number>();
    const planesRef = useRef<PlaneState[]>([]);
    const initTimeRef = useRef<number | null>(null);

    const paths = useMemo(() => [0, 1, 2, 3, 4].map(i => generatePath(i)), []);

    useEffect(() => {
        const colors = ["#3b82f6", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b"]; // Blue, Violet, Cyan, Emerald, Amber

        planesRef.current = colors.map((color, i) => ({
            id: i,
            color,
            pathType: i % 5,
            delay: i * 8000,
            duration: 45000 + (Math.random() * 15000), // Variable duration 45-60s
            iteration: 0,
            startTime: 0,
            isActive: false,
            x: -100,
            y: -100,
            rotation: 0,
            opacity: 0,
            trail: []
        }));
    }, []);

    useEffect(() => {
        const animate = (time: number) => {
            if (initTimeRef.current === null) initTimeRef.current = time;
            const runtime = time - initTimeRef.current;

            const canvas = canvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Resize
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            planesRef.current.forEach(plane => {
                // Check Start
                if (!plane.isActive) {
                    if (runtime > plane.delay) {
                        plane.isActive = true;
                        plane.startTime = runtime;
                    } else {
                        return;
                    }
                }

                // Progress
                const elapsed = runtime - plane.startTime;
                let progress = elapsed / plane.duration;

                if (progress >= 1) {
                    plane.startTime = runtime;
                    plane.duration = 45000 + (Math.random() * 15000);
                    plane.trail = [];
                    progress = 0;
                }

                // Geometry
                const pathEl = paths[plane.pathType];
                const len = pathEl.getTotalLength();
                const t = progress;

                // Get Point
                const p = pathEl.getPointAtLength(t * len);

                // Get tangent for rotation
                const delta = 1.0;
                const p1 = pathEl.getPointAtLength(Math.max(0, t * len - delta));
                const p2 = pathEl.getPointAtLength(Math.min(len, t * len + delta));

                // SVG Coords -> Screen Coords
                const scaleX = window.innerWidth / 100;
                const scaleY = window.innerHeight / 100;

                const screenX = p.x * scaleX;
                const screenY = p.y * scaleY;

                // Rotation calculation
                const dx = (p2.x - p1.x) * scaleX;
                const dy = (p2.y - p1.y) * scaleY;
                const angleRad = Math.atan2(dy, dx);
                const angleDeg = angleRad * (180 / Math.PI);

                // Update Plane
                plane.x = screenX;
                plane.y = screenY;
                plane.rotation = angleDeg + 45;

                // Opacity
                if (progress < 0.1) plane.opacity = progress / 0.1;
                else if (progress > 0.9) plane.opacity = (1 - progress) / 0.1;
                else plane.opacity = 1;

                // --- TRAIL GENERATION ---
                const tailX = screenX;
                const tailY = screenY;

                if (plane.trail.length === 0) {
                    plane.trail.push({ x: tailX, y: tailY, time: runtime });
                } else {
                    plane.trail[0] = { x: tailX, y: tailY, time: runtime };

                    if (plane.trail.length === 1) {
                        plane.trail.push({ x: tailX, y: tailY, time: runtime });
                    } else {
                        const stable = plane.trail[1];
                        const distSq = (tailX - stable.x) ** 2 + (tailY - stable.y) ** 2;

                        // INTERPOLATION LOGIC (UPDATED: 6px Spacing)
                        // User says: "density is too much" -> Increase spacing.
                        // Threshold 36 = 6px spacing (Cleaner dotted line)

                        if (distSq > 36) {
                            // If gap is significant (e.g. > 144px sq => >12px), interpolate
                            // This prevents "cutting" while keeping density lower
                            if (distSq > 144) {
                                const dist = Math.sqrt(distSq);
                                const steps = Math.ceil(dist / 6); // maintain 6px spacing
                                for (let s = 1; s < steps; s++) {
                                    const ratio = s / steps;
                                    const interX = stable.x + (tailX - stable.x) * ratio;
                                    const interY = stable.y + (tailY - stable.y) * ratio;
                                    plane.trail.splice(1, 0, { x: interX, y: interY, time: runtime });
                                }
                            } else {
                                plane.trail.splice(1, 0, { x: tailX, y: tailY, time: runtime });
                            }

                            // Trim
                            while (plane.trail.length > TRAIL_LENGTH) {
                                plane.trail.pop();
                            }
                        }
                    }
                }

                // --- DRAW FULL CANVAS ---
                if (plane.opacity > 0) {

                    // 1. Draw Trail (Underneath)
                    if (plane.trail.length > 1) {
                        ctx.fillStyle = plane.color;
                        for (let i = 0; i < plane.trail.length; i++) {
                            const pt = plane.trail[i];
                            const alpha = (1 - i / TRAIL_LENGTH) * plane.opacity * 0.8;

                            if (alpha > 0.01) {
                                ctx.globalAlpha = alpha;
                                ctx.beginPath();
                                ctx.arc(pt.x, pt.y, TRAIL_WIDTH / 2, 0, Math.PI * 2);
                                ctx.fill();
                            }
                        }
                    }

                    // 2. Draw Plane (On Top)
                    ctx.save();
                    ctx.translate(plane.x, plane.y);
                    ctx.rotate(plane.rotation * Math.PI / 180);
                    // Balanced scale - visible but not too large
                    const scale = 2.0;
                    ctx.scale(scale, scale);
                    ctx.translate(-12, -12);

                    // Maximum visibility - highly visible airplanes
                    ctx.globalAlpha = plane.opacity * 0.95;

                    ctx.strokeStyle = plane.color;
                    ctx.lineWidth = 2.0;
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';

                    // Body
                    ctx.beginPath();
                    ctx.moveTo(22, 2);
                    ctx.lineTo(11, 13);
                    ctx.stroke();

                    // Wings
                    ctx.beginPath();
                    ctx.moveTo(22, 2);
                    ctx.lineTo(15, 22);
                    ctx.lineTo(11, 13);
                    ctx.lineTo(2, 9);
                    ctx.lineTo(22, 2);
                    ctx.closePath();

                    ctx.fillStyle = plane.color;
                    ctx.globalAlpha = plane.opacity * 0.3;
                    ctx.fill();

                    ctx.globalAlpha = plane.opacity * 0.95;
                    ctx.stroke();

                    ctx.restore();
                }
            });

            requestRef.current = requestAnimationFrame(animate);
        };

        requestRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef.current!);
    }, [paths]);

    return (
        <div className="fixed inset-0 pointer-events-none z-[-5] overflow-hidden">
            <canvas ref={canvasRef} className="absolute inset-0" />
        </div>
    );
};

export default FintechAirplane;
