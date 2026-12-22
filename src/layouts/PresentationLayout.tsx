import type { ReactNode } from "react";
import { useNavigation } from "../core/NavigationContext";
import NavigationControls from "../components/NavigationControls";

export default function PresentationLayout({
    children
}: {
    children: ReactNode;
}) {
    const {
        page,
        pageIndex,
        totalPages,
        mode
    } = useNavigation();

    const isNormal = mode === "normal";
    const isExploration = mode === "exploration";
    const isImmersive = mode === "immersive";

    const progress =
        (pageIndex / (totalPages - 1)) * 100;

    return (
        <div className={`presentation mode-${mode}`}>
            {isNormal && (
                <header className="presentation-header">
                    <div className="presentation-brand">
                        BEYOND <span>PIXELS</span>
                    </div>

                    <div className="presentation-module">
                        <span className="module-number">
                            {String(page.id).padStart(2, "0")}
                        </span>
                        <span className="module-divider" />
                        {page.module}
                    </div>
                </header>
            )}

            <div className="presentation-viewport">
                {children}
            </div>

            {!isExploration && (
                <NavigationControls />
            )}

            {isNormal && (
                <footer className="presentation-footer">
                    <div className="footer-status">
                        <span className="footer-status-dot" />
                        CONTROLE MANUAL
                    </div>

                    <div className="presentation-progress">
                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{
                                    width: `${progress}%`
                                }}
                            />
                        </div>

                        <span className="progress-number">
                            {String(pageIndex + 1).padStart(2, "0")}
                            {" / "}
                            {String(totalPages).padStart(2, "0")}
                        </span>
                    </div>

                    <div className="footer-version">
                        BEYOND PIXELS 1.0
                    </div>
                </footer>
            )}

            {isExploration && (
                <div className="exploration-indicator">
                    <span />
                    MODO EXPLORAÇÃO
                </div>
            )}

            {isImmersive && (
                <div className="immersive-indicator">
                    {String(pageIndex + 1).padStart(2, "0")}
                    {" / "}
                    {String(totalPages).padStart(2, "0")}
                </div>
            )}
        </div>
    );
}