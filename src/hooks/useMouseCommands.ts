import { useEffect } from "react";
import { dispatchCommand } from "../core/commands";

export function useMouseCommands() {
    useEffect(() => {
        let lastZoom = 0;

        function handleWheel(event: WheelEvent) {
            if (event.ctrlKey || event.metaKey) {
                return;
            }

            const target = event.target;

            if (
                target instanceof Element &&
                target.closest(
                    "input, select, textarea, [data-scrollable]"
                )
            ) {
                return;
            }

            event.preventDefault();

            if (Math.abs(event.deltaY) < 4) {
                return;
            }

            const now = performance.now();

            if (now - lastZoom < 650) {
                return;
            }

            lastZoom = now;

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