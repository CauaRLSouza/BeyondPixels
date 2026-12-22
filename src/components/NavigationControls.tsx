import { useNavigation } from "../core/NavigationContext";
import { dispatchCommand } from "../core/commands";

export default function NavigationControls() {
    const {
        pageIndex,
        canGoNext,
        canGoPrevious
    } = useNavigation();

    if (pageIndex === 0) {
        return null;
    }

    return (
        <>
            <button
                className="navigation-arrow navigation-arrow-left"
                onClick={() => {
                    dispatchCommand("PREVIOUS_PAGE");
                }}
                disabled={!canGoPrevious}
                aria-label="Página anterior"
                title="Página anterior"
            >
                <svg viewBox="0 0 24 24" fill="none">
                    <path
                        d="M15 5L8 12L15 19"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </button>

            <button
                className="navigation-arrow navigation-arrow-right"
                onClick={() => {
                    dispatchCommand("NEXT_PAGE");
                }}
                disabled={!canGoNext}
                aria-label="Próxima página"
                title="Próxima página"
            >
                <svg viewBox="0 0 24 24" fill="none">
                    <path
                        d="M9 5L16 12L9 19"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </button>
        </>
    );
}