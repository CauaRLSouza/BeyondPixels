import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { NavigationDirection } from "../types/navigation";

const variants = {
    enter: (direction: NavigationDirection) => ({
        x: direction * 70,
        opacity: 0
    }),
    center: {
        x: 0,
        opacity: 1
    },
    exit: (direction: NavigationDirection) => ({
        x: direction * -70,
        opacity: 0
    })
};

export default function PageTransition({
    children,
    direction
}: {
    children: ReactNode;
    direction: NavigationDirection;
}) {
    return (
        <motion.div
            className="page-transition"
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
                duration: 0.45,
                ease: [0.22, 1, 0.36, 1]
            }}
        >
            {children}
        </motion.div>
    );
}