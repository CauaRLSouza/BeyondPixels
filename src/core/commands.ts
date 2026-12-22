export type Command =
    | "NEXT_PAGE"
    | "PREVIOUS_PAGE"
    | "ZOOM_IN"
    | "ZOOM_OUT"
    | "BACK"
    | "SELECT";

type CommandListener = () => void;

const listeners = new Map<
    Command,
    Set<CommandListener>
>();

export function dispatchCommand(command: Command) {
    listeners.get(command)?.forEach(listener => {
        listener();
    });
}

export function subscribeCommand(
    command: Command,
    listener: CommandListener
) {
    if (!listeners.has(command)) {
        listeners.set(command, new Set());
    }

    listeners.get(command)!.add(listener);

    return () => {
        listeners.get(command)?.delete(listener);
    };
}