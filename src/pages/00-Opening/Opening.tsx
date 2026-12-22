import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "motion/react";
import { dispatchCommand } from "../../core/commands";
import "./Opening.css";

interface Particle {
    startX: number;
    startY: number;
    gridX: number;
    gridY: number;
    targetX: number;
    targetY: number;
    exitX: number;
    exitY: number;
    size: number;
    delay: number;
    color: number[];
    targetColor: number[];
}

const clamp = (value: number) =>
    Math.max(0, Math.min(1, value));

const lerp = (a: number, b: number, t: number) =>
    a + (b - a) * t;

const ease = (t: number) =>
    1 - Math.pow(1 - clamp(t), 3);

const smooth = (t: number) => {
    const v = clamp(t);
    return v * v * (3 - 2 * v);
};

const rgbColors = [
    [255, 76, 100],
    [70, 235, 140],
    [65, 130, 255]
];

export default function Opening() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const beyondRef = useRef<HTMLSpanElement>(null);
    const pixelsRef = useRef<HTMLSpanElement>(null);
    const leaving = useRef(false);
    const exitTime = useRef<number | null>(null);

    const [ready, setReady] = useState(false);
    const [exiting, setExiting] = useState(false);

    const startExperience = useCallback(() => {
        if (leaving.current) return;

        leaving.current = true;
        exitTime.current = performance.now();
        setExiting(true);
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        const title = titleRef.current;

        if (!canvas || !title) return;

        const ctx = canvas.getContext("2d");

        if (!ctx) return;

        let frame = 0;
        let cancelled = false;
        let width = 0;
        let height = 0;
        let dpr = 1;
        let elapsedTime = 0;
        let exitElapsedTime = 0;
        let lastFrameTime: number | null = null;
        let particles: Particle[] = [];
        let completed = false;
        let initialized = false;
        let started = false;
        let fontsReady = false;
        let interactionReceived = false;

        function buildParticles() {
            if (!canvas || !ctx || !title) return;

            const rect = canvas.getBoundingClientRect();

            width = rect.width;
            height = rect.height;
            dpr = Math.min(window.devicePixelRatio || 1, 2);

            if (width <= 0 || height <= 0) return;

            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const buffer = document.createElement("canvas");

            buffer.width = Math.ceil(width);
            buffer.height = Math.ceil(height);

            const bufferCtx = buffer.getContext("2d", {
                willReadFrequently: true
            });

            if (!bufferCtx) return;

            const words = [
                {
                    element: beyondRef.current,
                    text: "BEYOND",
                    color: "#F1F7FA"
                },
                {
                    element: pixelsRef.current,
                    text: "PIXELS",
                    color: "#4DE3E4"
                }
            ];

            words.forEach(word => {
                if (!word.element) return;

                const bounds =
                    word.element.getBoundingClientRect();

                const style =
                    getComputedStyle(word.element);

                const fontSize =
                    parseFloat(style.fontSize);

                const spacing =
                    parseFloat(style.letterSpacing) || 0;

                bufferCtx.font =
                    `${style.fontWeight} ${fontSize}px "Space Grotesk"`;

                bufferCtx.textAlign = "left";
                bufferCtx.textBaseline = "alphabetic";
                bufferCtx.fillStyle = word.color;

                const letters = word.text.split("");

                const totalWidth = letters.reduce(
                    (sum, letter) =>
                        sum +
                        bufferCtx.measureText(letter).width +
                        spacing,
                    0
                );

                let x =
                    bounds.left -
                    rect.left +
                    (bounds.width - totalWidth) / 2;

                const metrics =
                    bufferCtx.measureText(word.text);

                const y =
                    bounds.top -
                    rect.top +
                    bounds.height / 2 +
                    (
                        metrics.actualBoundingBoxAscent -
                        metrics.actualBoundingBoxDescent
                    ) / 2;

                letters.forEach(letter => {
                    bufferCtx.fillText(letter, x, y);

                    x +=
                        bufferCtx.measureText(letter).width +
                        spacing;
                });
            });

            const image = bufferCtx.getImageData(
                0,
                0,
                buffer.width,
                buffer.height
            );

            const targets: {
                x: number;
                y: number;
                color: number[];
            }[] = [];

            const step = Math.max(
                3,
                Math.round(width / 420)
            );

            for (
                let y = 0;
                y < buffer.height;
                y += step
            ) {
                for (
                    let x = 0;
                    x < buffer.width;
                    x += step
                ) {
                    const index =
                        (y * buffer.width + x) * 4;

                    if (image.data[index + 3] < 150) {
                        continue;
                    }

                    targets.push({
                        x,
                        y,
                        color: [
                            image.data[index],
                            image.data[index + 1],
                            image.data[index + 2]
                        ]
                    });
                }
            }

            const columns = Math.max(
                1,
                Math.ceil(
                    Math.sqrt(
                        targets.length * width / height
                    )
                )
            );

            const rows = Math.max(
                1,
                Math.ceil(targets.length / columns)
            );

            const gridSpacing = Math.min(
                width * 0.72 / columns,
                height * 0.46 / rows
            );

            const gridWidth =
                (columns - 1) * gridSpacing;

            const gridHeight =
                (rows - 1) * gridSpacing;

            particles = targets.map((target, index) => {
                const angle =
                    Math.random() * Math.PI * 2;

                const radius =
                    Math.max(width, height) *
                    (0.45 + Math.random() * 0.55);

                return {
                    startX: Math.random() * width,
                    startY: Math.random() * height,

                    gridX:
                        width / 2 -
                        gridWidth / 2 +
                        (index % columns) * gridSpacing,

                    gridY:
                        height / 2 -
                        gridHeight / 2 +
                        Math.floor(index / columns) *
                        gridSpacing,

                    targetX: target.x,
                    targetY: target.y,

                    exitX:
                        target.x +
                        Math.cos(angle) * radius,

                    exitY:
                        target.y +
                        Math.sin(angle) * radius,

                    size: step * 0.83,
                    delay: Math.random() * 0.45,

                    color:
                        rgbColors[
                            Math.floor(
                                Math.random() *
                                rgbColors.length
                            )
                        ],

                    targetColor: target.color
                };
            });
        }

        function draw(now: number) {
            if (!ctx || cancelled) return;

            if (document.hidden || !document.hasFocus()) {
                lastFrameTime = null;
                frame = requestAnimationFrame(draw);
                return;
            }

            if (lastFrameTime === null) {
                lastFrameTime = now;
            }

            const delta = Math.min(
                Math.max(now - lastFrameTime, 0),
                50
            );

            lastFrameTime = now;

            ctx.clearRect(0, 0, width, height);

            if (exitTime.current !== null) {
                exitElapsedTime += delta;

                const progress = clamp(
                    exitElapsedTime / 1150
                );

                particles.forEach(particle => {
                    const t = ease(
                        (progress - particle.delay * 0.3) /
                        0.85
                    );

                    const x = lerp(
                        particle.targetX,
                        particle.exitX,
                        t
                    );

                    const y = lerp(
                        particle.targetY,
                        particle.exitY,
                        t
                    );

                    const alpha =
                        1 - smooth(progress);

                    const [r, g, b] =
                        particle.targetColor;

                    ctx.fillStyle =
                        `rgba(${r},${g},${b},${alpha})`;

                    ctx.fillRect(
                        x,
                        y,
                        particle.size * (1 - t * 0.5),
                        particle.size * (1 - t * 0.5)
                    );
                });

                if (progress >= 1) {
                    dispatchCommand("NEXT_PAGE");
                    return;
                }

                frame = requestAnimationFrame(draw);
                return;
            }

            elapsedTime += delta;

            const elapsed = elapsedTime / 1000;

            if (elapsed < 3.8) {
                particles.forEach(particle => {
                    const appear = smooth(
                        (elapsed - particle.delay) / 0.65
                    );

                    const organize = smooth(
                        (
                            elapsed -
                            0.75 -
                            particle.delay
                        ) / 1.05
                    );

                    const form = ease(
                        (
                            elapsed -
                            2.05 -
                            particle.delay
                        ) / 1.05
                    );

                    const drift =
                        Math.sin(
                            elapsed * 2 +
                            particle.startX * 0.02
                        ) *
                        12 *
                        (1 - organize);

                    let x = lerp(
                        particle.startX + drift,
                        particle.gridX,
                        organize
                    );

                    let y = lerp(
                        particle.startY + drift,
                        particle.gridY,
                        organize
                    );

                    x = lerp(
                        x,
                        particle.targetX,
                        form
                    );

                    y = lerp(
                        y,
                        particle.targetY,
                        form
                    );

                    const colorProgress = smooth(
                        (elapsed - 1.8) / 1.1
                    );

                    const r = Math.round(
                        lerp(
                            particle.color[0],
                            particle.targetColor[0],
                            colorProgress
                        )
                    );

                    const g = Math.round(
                        lerp(
                            particle.color[1],
                            particle.targetColor[1],
                            colorProgress
                        )
                    );

                    const b = Math.round(
                        lerp(
                            particle.color[2],
                            particle.targetColor[2],
                            colorProgress
                        )
                    );

                    const fade =
                        1 - smooth(
                            (elapsed - 3.35) / 0.45
                        );

                    const alpha =
                        appear *
                        fade *
                        lerp(0.55, 1, form);

                    const size = lerp(
                        particle.size * 0.65,
                        particle.size,
                        organize
                    );

                    ctx.fillStyle =
                        `rgba(${r},${g},${b},${alpha})`;

                    ctx.fillRect(
                        x,
                        y,
                        size,
                        size
                    );
                });

                if (
                    elapsed > 1.45 &&
                    elapsed < 2.25
                ) {
                    const scan =
                        clamp(
                            (elapsed - 1.45) / 0.8
                        );

                    const scanY =
                        height * (0.22 + scan * 0.56);

                    const gradient =
                        ctx.createLinearGradient(
                            0,
                            scanY - 24,
                            0,
                            scanY + 24
                        );

                    gradient.addColorStop(
                        0,
                        "rgba(77,227,228,0)"
                    );

                    gradient.addColorStop(
                        0.5,
                        "rgba(77,227,228,0.13)"
                    );

                    gradient.addColorStop(
                        1,
                        "rgba(77,227,228,0)"
                    );

                    ctx.fillStyle = gradient;

                    ctx.fillRect(
                        width * 0.14,
                        scanY - 24,
                        width * 0.72,
                        48
                    );
                }
            }

            if (elapsed >= 3.35 && !completed) {
                completed = true;
                setReady(true);
            }

            if (elapsed < 3.8) {
                frame = requestAnimationFrame(draw);
            }
        }

        function beginAnimation() {
            if (
                cancelled ||
                started ||
                !fontsReady ||
                !interactionReceived ||
                document.hidden ||
                !document.hasFocus()
            ) {
                return;
            }

            started = true;

            frame = requestAnimationFrame(() => {
                if (cancelled) return;

                buildParticles();

                initialized = true;
                elapsedTime = 0;
                lastFrameTime = null;

                frame = requestAnimationFrame(draw);
            });
        }

        function handleInteraction(event: Event) {
            if (
                started ||
                !event.isTrusted ||
                document.hidden ||
                !document.hasFocus()
            ) {
                return;
            }

            interactionReceived = true;
            beginAnimation();
        }

        function resize() {
            if (!initialized) return;

            buildParticles();

            if (completed && ctx) {
                ctx.clearRect(0, 0, width, height);
            }
        }

        function handleExit() {
            cancelAnimationFrame(frame);

            exitElapsedTime = 0;
            lastFrameTime = null;

            frame = requestAnimationFrame(draw);
        }

        function handleKeyboard(event: KeyboardEvent) {
            if (!started) {
                if (
                    event.key === "ArrowRight" ||
                    event.key === "Enter"
                ) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                }

                handleInteraction(event);
                return;
            }

            if (
                event.key !== "ArrowRight" &&
                event.key !== "Enter"
            ) {
                return;
            }

            event.preventDefault();
            event.stopImmediatePropagation();

            if (!event.repeat && completed) {
                startExperience();
            }
        }

        function handleVisibilityChange() {
            lastFrameTime = null;

            if (!started) {
                beginAnimation();
            }
        }

        function handleFocusChange() {
            lastFrameTime = null;

            if (!started) {
                beginAnimation();
            }
        }

        async function initialize() {
            await document.fonts.ready;

            if (cancelled) return;

            fontsReady = true;

            beginAnimation();
        }

        window.addEventListener(
            "pointermove",
            handleInteraction
        );

        window.addEventListener(
            "pointerdown",
            handleInteraction
        );

        window.addEventListener(
            "resize",
            resize
        );

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );

        window.addEventListener(
            "focus",
            handleFocusChange
        );

        window.addEventListener(
            "blur",
            handleFocusChange
        );

        window.addEventListener(
            "keydown",
            handleKeyboard,
            true
        );

        window.addEventListener(
            "beyond-opening-exit",
            handleExit
        );

        void initialize();

        return () => {
            cancelled = true;
            cancelAnimationFrame(frame);

            window.removeEventListener(
                "pointermove",
                handleInteraction
            );

            window.removeEventListener(
                "pointerdown",
                handleInteraction
            );

            window.removeEventListener(
                "resize",
                resize
            );

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );

            window.removeEventListener(
                "focus",
                handleFocusChange
            );

            window.removeEventListener(
                "blur",
                handleFocusChange
            );

            window.removeEventListener(
                "keydown",
                handleKeyboard,
                true
            );

            window.removeEventListener(
                "beyond-opening-exit",
                handleExit
            );
        };
    }, [startExperience]);

    useEffect(() => {
        if (exiting) {
            window.dispatchEvent(
                new Event("beyond-opening-exit")
            );
        }
    }, [exiting]);

    const revealed = ready && !exiting;

    return (
        <main
            className={
                `opening-screen ${exiting ? "opening-exiting" : ""}`
            }
        >
            <div className="opening-grid" />
            <div className="opening-atmosphere" />

            <canvas
                ref={canvasRef}
                className="opening-canvas"
                aria-hidden="true"
            />

            <div className="opening-content">
                <motion.div
                    className="opening-eyebrow"
                    initial={false}
                    animate={{
                        opacity: revealed ? 1 : 0,
                        y: revealed ? 0 : -12
                    }}
                    transition={{
                        duration: 0.65,
                        delay: revealed ? 0.1 : 0
                    }}
                >
                    VISÃO COMPUTACIONAL E REDES NEURAIS
                </motion.div>

                <h1
                    ref={titleRef}
                    className="opening-title"
                    aria-label="Beyond Pixels"
                >
                    <span
                        ref={beyondRef}
                        className={
                            `opening-beyond ${revealed ? "opening-word-visible" : ""}`
                        }
                    >
                        BEYOND
                    </span>

                    <span
                        ref={pixelsRef}
                        className={
                            `opening-pixels-word ${revealed ? "opening-word-visible" : ""}`
                        }
                    >
                        PIXELS
                    </span>
                </h1>

                <motion.div
                    className="opening-line"
                    initial={false}
                    animate={{
                        scaleX: revealed ? 1 : 0,
                        opacity: revealed ? 1 : 0
                    }}
                    transition={{
                        duration: 0.65,
                        delay: revealed ? 0.15 : 0
                    }}
                />

                <motion.p
                    className="opening-subtitle"
                    initial={false}
                    animate={{
                        opacity: revealed ? 1 : 0,
                        y: revealed ? 0 : 10
                    }}
                    transition={{
                        duration: 0.6,
                        delay: revealed ? 0.25 : 0
                    }}
                >
                    Dos pixels à música
                </motion.p>

                <div className="opening-authors">
                    <motion.span
                        initial={false}
                        animate={{
                            opacity: revealed ? 1 : 0,
                            y: revealed ? 0 : 8
                        }}
                        transition={{
                            duration: 0.5,
                            delay: revealed ? 0.4 : 0
                        }}
                    >
                        CAUÃ RODRIGO LIMA DE SOUZA
                    </motion.span>

                    <motion.span
                        initial={false}
                        animate={{
                            opacity: revealed ? 1 : 0,
                            y: revealed ? 0 : 8
                        }}
                        transition={{
                            duration: 0.5,
                            delay: revealed ? 0.55 : 0
                        }}
                    >
                        MATHEUS DA SILVA CASTRO
                    </motion.span>
                </div>

                <motion.button
                    className="opening-start"
                    initial={false}
                    animate={{
                        opacity: revealed ? 1 : 0,
                        y: revealed ? 0 : 10
                    }}
                    transition={{
                        duration: 0.6,
                        delay: revealed ? 0.7 : 0
                    }}
                    disabled={!revealed}
                    onClick={startExperience}
                >
                    <span>INICIAR EXPERIÊNCIA</span>

                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M4 12H20M13 5L20 12L13 19"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </motion.button>
            </div>

            <motion.footer
                className="opening-footer"
                initial={false}
                animate={{
                    opacity: revealed ? 1 : 0
                }}
                transition={{
                    duration: 0.5,
                    delay: revealed ? 0.8 : 0
                }}
            >
                BEYOND PIXELS — V1.0
            </motion.footer>
        </main>
    );
}