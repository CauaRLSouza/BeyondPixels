import { useState, useCallback } from "react";
import { useNavigation } from "../core/NavigationContext";
import { useCommand } from "./useCommand";

interface ExplorationOptions {
    minLevel?: number;
    maxLevel: number;
    initialLevel?: number;
    baseLevel?: number;
    enabled?: boolean;
}

export function useExploration({
    minLevel = 0,
    maxLevel,
    initialLevel = 0,
    baseLevel = initialLevel,
    enabled = true
}: ExplorationOptions) {
    const { setMode, page } = useNavigation();

    const [level, setLevel] = useState(initialLevel);

    const goToLevel = useCallback(
        (target: number) => {
            if (!enabled) return;

            const next = Math.max(
                minLevel,
                Math.min(maxLevel, target)
            );

            if (next === level) return;

            setLevel(next);

            setMode(
                next === baseLevel
                    ? page.mode
                    : "exploration"
            );
        },
        [
            enabled,
            minLevel,
            maxLevel,
            level,
            baseLevel,
            page.mode,
            setMode
        ]
    );

    const zoomIn = useCallback(() => {
        goToLevel(level + 1);
    }, [goToLevel, level]);

    const zoomOut = useCallback(() => {
        goToLevel(level - 1);
    }, [goToLevel, level]);

    const reset = useCallback(() => {
        goToLevel(baseLevel);
    }, [goToLevel, baseLevel]);

    useCommand("ZOOM_IN", zoomIn, enabled);
    useCommand("ZOOM_OUT", zoomOut, enabled);
    useCommand("BACK", reset, enabled);

    return {
        level,
        zoomIn,
        zoomOut,
        reset,
        goToLevel,
        canZoomIn: level < maxLevel,
        canZoomOut: level > minLevel,
        isExploring: level !== baseLevel
    };
}