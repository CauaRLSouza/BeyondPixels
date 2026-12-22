import { useEffect, useRef, useState } from "react";
import {
    motion,
    useMotionValue,
    AnimatePresence
} from "motion/react";

type CursorState =
    | "normal"
    | "hover"
    | "click"
    | "drag";

const interactiveSelector = [
    "button:not(:disabled)",
    "a[href]",
    "input:not(:disabled)",
    "select:not(:disabled)",
    "textarea:not(:disabled)",
    "[role='button']",
    "[role='slider']",
    "[data-interactive]",
    "[data-draggable]"
].join(",");

const draggableSelector = [
    "input[type='range']:not(:disabled)",
    "[role='slider']",
    "[data-draggable]"
].join(",");

export default function CustomCursor() {
    const x = useMotionValue(-100);
    const y = useMotionValue(-100);

    const [visible, setVisible] = useState(false);
    const [state, setState] =
        useState<CursorState>("normal");

    const [pulse, setPulse] = useState(0);

    const pressed = useRef(false);
    const dragging = useRef(false);

    useEffect(() => {
        function getHoverState(
            target: Element | null
        ): CursorState {
            return target?.closest(interactiveSelector)
                ? "hover"
                : "normal";
        }

        function handleMove(event: PointerEvent) {
            if (event.pointerType === "touch") return;

            x.set(event.clientX);
            y.set(event.clientY);
            setVisible(true);

            if (dragging.current) {
                setState("drag");
                return;
            }

            if (pressed.current) {
                setState("click");
                return;
            }

            setState(
                getHoverState(
                    document.elementFromPoint(
                        event.clientX,
                        event.clientY
                    )
                )
            );
        }

        function handleDown(event: PointerEvent) {
            if (
                event.button !== 0 ||
                event.pointerType === "touch"
            ) return;

            pressed.current = true;

            const target =
                event.target instanceof Element
                    ? event.target
                    : null;

            dragging.current = Boolean(
                target?.closest(draggableSelector)
            );

            x.set(event.clientX);
            y.set(event.clientY);
            setVisible(true);

            if (dragging.current) {
                setState("drag");
            } else {
                setState("click");
                setPulse(current => current + 1);
            }
        }

        function handleUp(event: PointerEvent) {
            if (event.button !== 0) return;

            pressed.current = false;
            dragging.current = false;

            setState(
                getHoverState(
                    document.elementFromPoint(
                        event.clientX,
                        event.clientY
                    )
                )
            );
        }

        function handleLeave() {
            setVisible(false);
        }

        function handleBlur() {
            pressed.current = false;
            dragging.current = false;
            setState("normal");
            setVisible(false);
        }

        window.addEventListener("pointermove", handleMove);
        window.addEventListener("pointerdown", handleDown);
        window.addEventListener("pointerup", handleUp);
        window.addEventListener("pointercancel", handleBlur);
        window.addEventListener("blur", handleBlur);

        document.documentElement.addEventListener(
            "pointerleave",
            handleLeave
        );

        return () => {
            window.removeEventListener(
                "pointermove",
                handleMove
            );

            window.removeEventListener(
                "pointerdown",
                handleDown
            );

            window.removeEventListener(
                "pointerup",
                handleUp
            );

            window.removeEventListener(
                "pointercancel",
                handleBlur
            );

            window.removeEventListener(
                "blur",
                handleBlur
            );

            document.documentElement.removeEventListener(
                "pointerleave",
                handleLeave
            );
        };
    }, [x, y]);

    const isHover = state === "hover";
    const isClick = state === "click";
    const isDrag = state === "drag";

    const color = isDrag
        ? "var(--color-highlight)"
        : "var(--color-primary)";

    return (
        <motion.div
            className="custom-cursor-position"
            style={{ x, y }}
            animate={{ opacity: visible ? 1 : 0 }}
            transition={{ duration: 0.12 }}
            aria-hidden="true"
        >
            <div className="custom-cursor-center">
                <motion.svg
                    className="custom-cursor-graphic"
                    viewBox="0 0 64 64"
                    animate={{ color }}
                    transition={{ duration: 0.15 }}
                >
                    <motion.circle
                        cx="32"
                        cy="32"
                        fill="currentColor"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        animate={{
                            r: isHover ? 19 : isDrag ? 15 : 13,
                            fillOpacity: isHover
                                ? 0.07
                                : isDrag
                                    ? 0.09
                                    : 0
                        }}
                        transition={{
                            duration: 0.18,
                            ease: "easeOut"
                        }}
                    />

                    <AnimatePresence>
                        {isHover && (
                            <motion.path
                                d="M32 7V13 M32 51V57 M7 32H13 M51 32H57"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                fill="none"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            />
                        )}
                    </AnimatePresence>

                    {!isDrag && (
                        <motion.circle
                            cx="32"
                            cy="32"
                            fill="currentColor"
                            animate={{
                                r: isClick ? 8.5 : 2.5
                            }}
                            transition={{ duration: 0.12 }}
                        />
                    )}

                    {isDrag && (
                        <motion.path
                            d="M32 22V42 M22 32H42 M27 27L32 22L37 27 M27 37L32 42L37 37 M27 27L22 32L27 37 M37 27L42 32L37 37"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        />
                    )}

                    {pulse > 0 && (
                        <motion.g key={pulse}>
                            <motion.circle
                                cx="32"
                                cy="32"
                                fill="none"
                                stroke="var(--color-primary)"
                                strokeWidth="1"
                                initial={{
                                    r: 12,
                                    opacity: 0.8
                                }}
                                animate={{
                                    r: 25,
                                    opacity: 0
                                }}
                                transition={{
                                    duration: 0.45,
                                    ease: "easeOut"
                                }}
                            />

                            <motion.circle
                                cx="32"
                                cy="32"
                                fill="none"
                                stroke="var(--color-primary)"
                                strokeWidth="1"
                                initial={{
                                    r: 16,
                                    opacity: 0.45
                                }}
                                animate={{
                                    r: 31,
                                    opacity: 0
                                }}
                                transition={{
                                    duration: 0.6,
                                    ease: "easeOut"
                                }}
                            />
                        </motion.g>
                    )}
                </motion.svg>
            </div>
        </motion.div>
    );
}