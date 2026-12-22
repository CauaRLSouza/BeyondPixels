import { useEffect, useRef } from "react";
import { subscribeCommand } from "../core/commands";
import type { Command } from "../core/commands";

export function useCommand(
    command: Command,
    callback: () => void,
    enabled = true
) {
    const callbackRef = useRef(callback);

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    useEffect(() => {
        if (!enabled) return;

        return subscribeCommand(command, () => {
            callbackRef.current();
        });
    }, [command, enabled]);
}