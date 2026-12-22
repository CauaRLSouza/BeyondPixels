import { useState } from "react";
import { useIsPresent } from "motion/react";
import type { PageDefinition } from "../types/navigation";
import { useExploration } from "../hooks/useExploration";
import ExplorationTransition from "../transitions/ExplorationTransition";
import { dispatchCommand } from "../core/commands";

interface PlaceholderPageProps {
    page: PageDefinition;
}

const levelNames = [
    "VISÃO GERAL",
    "EXPLORAÇÃO",
    "ANÁLISE DETALHADA"
];

export default function PlaceholderPage({
    page
}: PlaceholderPageProps) {
    const isPresent = useIsPresent();

    const {
        level,
        canZoomIn,
        canZoomOut,
        isExploring
    } = useExploration({
        maxLevel: 2,
        enabled: page.mode === "normal" && isPresent
    });

    const [previousLevel, setPreviousLevel] = useState(level);
    const [direction, setDirection] = useState(1);
    const [value, setValue] = useState(50);

    if (previousLevel !== level) {
        setDirection(level > previousLevel ? 1 : -1);
        setPreviousLevel(level);
    }

    return (
        <section className="placeholder-page">
            <ExplorationTransition
                level={level}
                direction={direction}
            >
                <div className="placeholder-content">
                    <span className="placeholder-index">
                        {String(page.id).padStart(2, "0")}
                    </span>

                    <span className="placeholder-module">
                        {page.module.toUpperCase()}
                    </span>

                    <h1>
                        {isExploring
                            ? levelNames[level]
                            : page.title}
                    </h1>

                    <div className="placeholder-line" />

                    <p>
                        {isExploring
                            ? `Nível de exploração ${level} de 2`
                            : page.description}
                    </p>

                    {isExploring && (
                        <div className="test-slider">
                            <label htmlFor="test-range">
                                PARÂMETRO DE TESTE
                            </label>

                            <span className="test-slider-value">
                                {value}
                            </span>

                            <input
                                id="test-range"
                                type="range"
                                min="0"
                                max="100"
                                value={value}
                                onChange={event => {
                                    setValue(
                                        Number(event.target.value)
                                    );
                                }}
                            />
                        </div>
                    )}

                    <span className="placeholder-status">
                        PÁGINA EM DESENVOLVIMENTO
                    </span>

                    {page.mode === "normal" && (
                        <div className="exploration-controls">
                            <button
                                className="test-mode-button"
                                disabled={!canZoomOut}
                                onClick={() => {
                                    dispatchCommand("ZOOM_OUT");
                                }}
                            >
                                − Zoom out
                            </button>

                            <span className="exploration-level">
                                {level} / 2
                            </span>

                            <button
                                className="test-mode-button"
                                disabled={!canZoomIn}
                                onClick={() => {
                                    dispatchCommand("ZOOM_IN");
                                }}
                            >
                                + Zoom in
                            </button>
                        </div>
                    )}
                </div>
            </ExplorationTransition>
        </section>
    );
}