import {
    AnimatePresence,
    motion
} from "motion/react";

import type { ReactNode } from "react";

interface ExplorationTransitionProps {
    level: number;
    direction: number;
    children: ReactNode;
}

const variants = {
    enter: (direction: number) => ({
        scale: direction > 0 ? 0.75 : 1.3,
        opacity: 0,
        filter: "blur(6px)"
    }),
    center: {
        scale: 1,
        opacity: 1,
        filter: "blur(0px)"
    },
    exit: (direction: number) => ({
        scale: direction > 0 ? 1.3 : 0.75,
        opacity: 0,
        filter: "blur(6px)"
    })
};

export default function ExplorationTransition({
    level,
    direction,
    children
}: ExplorationTransitionProps) {
    return (
        <div className="exploration-transition-container">
            <AnimatePresence
                mode="wait"
                initial={false}
                custom={direction}
            >
                <motion.div
                    key={level}
                    className="exploration-transition-content"
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                        duration: 0.35,
                        ease: [0.22, 1, 0.36, 1]
                    }}
                >
                    {children}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}