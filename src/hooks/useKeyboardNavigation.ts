import { useEffect } from "react";
import { useNavigation } from "../core/NavigationContext";
import { dispatchCommand } from "../core/commands";
import type { Command } from "../core/commands";
import { useCommand } from "./useCommand";

const keyCommands: Record<string, Command> = {
    ArrowRight: "NEXT_PAGE",
    ArrowLeft: "PREVIOUS_PAGE",
    "+": "ZOOM_IN",
    "=": "ZOOM_IN",
    "-": "ZOOM_OUT",
    Escape: "BACK",
    Enter: "SELECT"
};

export function useKeyboardNavigation() {
    const { nextPage, previousPage } = useNavigation();

    useCommand("NEXT_PAGE", nextPage);
    useCommand("PREVIOUS_PAGE", previousPage);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (
                event.repeat ||
                event.ctrlKey ||
                event.altKey ||
                event.metaKey
            ) {
                return;
            }

            const target = event.target;

            if (
                target instanceof HTMLElement &&
                target.closest(
                    "input, textarea, select, button, [contenteditable='true'], [role='slider'], [data-keyboard-local]"
                ) &&
                event.key !== "Escape"
            ) {
                return;
            }

            const command = keyCommands[event.key];

            if (!command) return;

            event.preventDefault();
            dispatchCommand(command);
        }

        window.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {
            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };
    }, []);
}