import {
    createContext,
    useCallback,
    useContext,
    useState
} from "react";

import type { ReactNode } from "react";
import type {
    InterfaceMode,
    NavigationDirection,
    PageDefinition
} from "../types/navigation";

import { pages } from "./pages";

interface NavigationState {
    pageIndex: number;
    direction: NavigationDirection;
    mode: InterfaceMode;
}

interface NavigationContextValue extends NavigationState {
    page: PageDefinition;
    totalPages: number;
    canGoNext: boolean;
    canGoPrevious: boolean;
    nextPage: () => void;
    previousPage: () => void;
    setMode: (mode: InterfaceMode) => void;
}

const NavigationContext =
    createContext<NavigationContextValue | null>(null);

export function NavigationProvider({
    children
}: {
    children: ReactNode;
}) {
    const [state, setState] = useState<NavigationState>({
        pageIndex: 0,
        direction: 1,
        mode: pages[0].mode
    });

    const navigate = useCallback(
        (direction: NavigationDirection) => {
            setState(current => {
                if (current.mode === "exploration") {
                    return current;
                }

                const target = current.pageIndex + direction;

                if (target < 0 || target >= pages.length) {
                    return current;
                }

                return {
                    pageIndex: target,
                    direction,
                    mode: pages[target].mode
                };
            });
        },
        []
    );

    const nextPage = useCallback(() => {
        navigate(1);
    }, [navigate]);

    const previousPage = useCallback(() => {
        navigate(-1);
    }, [navigate]);

    const setMode = useCallback((mode: InterfaceMode) => {
        setState(current => ({
            ...current,
            mode
        }));
    }, []);

    const value: NavigationContextValue = {
        ...state,
        page: pages[state.pageIndex],
        totalPages: pages.length,
        canGoNext:
            state.pageIndex < pages.length - 1 &&
            state.mode !== "exploration",
        canGoPrevious:
            state.pageIndex > 0 &&
            state.mode !== "exploration",
        nextPage,
        previousPage,
        setMode
    };

    return (
        <NavigationContext.Provider value={value}>
            {children}
        </NavigationContext.Provider>
    );
}

export function useNavigation() {
    const context = useContext(NavigationContext);

    if (!context) {
        throw new Error(
            "NavigationProvider não encontrado."
        );
    }

    return context;
}