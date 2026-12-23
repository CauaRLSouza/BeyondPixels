import { useEffect } from "react";
import { dispatchCommand } from "../core/commands";

export function useMouseCommands() {
    useEffect(() => {
        let lastCommand = 0;

        function handleWheel(event: WheelEvent) {
            if (event.ctrlKey || event.metaKey) {
                return;
            }

            const target = event.target;

            if (!(target instanceof Element)) {
                return;
            }

            if (
                target.closest(
                    "input, select, textarea, [data-scrollable]"
                )
            ) {
                return;
            }

            const viewport = target.closest(
                ".presentation-viewport"
            );

            if (
                viewport &&
                viewport.scrollHeight >
                    viewport.clientHeight + 2
            ) {
                const overflowY =
                    getComputedStyle(viewport).overflowY;

                if (
                    overflowY === "auto" ||
                    overflowY === "scroll"
                ) {
                    return;
                }
            }

            if (Math.abs(event.deltaY) < 4) {
                return;
            }

            event.preventDefault();

            const now = performance.now();

            if (now - lastCommand < 650) {
                return;
            }

            lastCommand = now;

            dispatchCommand(
                event.deltaY < 0
                    ? "ZOOM_IN"
                    : "ZOOM_OUT"
            );
        }

        window.addEventListener(
            "wheel",
            handleWheel,
            { passive: false }
        );

        return () => {
            window.removeEventListener(
                "wheel",
                handleWheel
            );
        };
    }, []);
}