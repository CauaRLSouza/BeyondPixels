import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useCommand } from "../../hooks/useCommand";
import "./Fundamentals.css";

const concepts = [
    {
        abbreviation: "IA",
        title: "Inteligência Artificial",
        description:
            "Sistemas capazes de executar tarefas associadas à inteligência humana.",
        color: "#5388FB"
    },
    {
        abbreviation: "ML",
        title: "Machine Learning",
        description:
            "Algoritmos que aprendem padrões a partir de dados.",
        color: "#4DE3E4"
    },
    {
        abbreviation: "DL",
        title: "Deep Learning",
        description:
            "Aprendizado por meio de redes neurais com múltiplas camadas.",
        color: "#5DE1A2"
    },
    {
        abbreviation: "CV",
        title: "Visão Computacional",
        description:
            "Área dedicada à extração e interpretação de informações de imagens e vídeos.",
        color: "#FFD174"
    }
];

const ease = [0.22, 1, 0.36, 1] as const;

function NeuralNetwork() {
    const layers = [3, 4, 3];

    const positions = layers.map((count, layer) =>
        Array.from({ length: count }, (_, node) => ({
            x: 96 + layer * 67,
            y: 232 + (node - (count - 1) / 2) * 24
        }))
    );

    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
        >
            {positions.slice(0, -1).flatMap(
                (layer, index) =>
                    layer.flatMap((source, a) =>
                        positions[index + 1].map(
                            (target, b) => (
                                <motion.line
                                    key={`${index}-${a}-${b}`}
                                    x1={source.x}
                                    y1={source.y}
                                    x2={target.x}
                                    y2={target.y}
                                    stroke="#5DE1A2"
                                    strokeWidth="1"
                                    initial={{
                                        pathLength: 0,
                                        opacity: 0
                                    }}
                                    animate={{
                                        pathLength: 1,
                                        opacity: 0.35
                                    }}
                                    transition={{
                                        duration: 0.65,
                                        delay: (a + b) * 0.035
                                    }}
                                />
                            )
                        )
                    )
            )}

            {positions.flatMap((layer, index) =>
                layer.map((node, i) => (
                    <motion.circle
                        key={`${index}-${i}`}
                        cx={node.x}
                        cy={node.y}
                        r="5"
                        fill="#5DE1A2"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                            delay: index * 0.15 + i * 0.04
                        }}
                    />
                ))
            )}
        </motion.g>
    );
}

function ConceptDiagram({ stage }: { stage: number }) {
    return (
        <svg
            className="fundamentals-diagram"
            viewBox="0 0 560 370"
            aria-label="Relação entre IA, ML, DL e visão computacional"
        >
            <defs>
                <pattern
                    id="fundamental-grid"
                    width="18"
                    height="18"
                    patternUnits="userSpaceOnUse"
                >
                    <circle
                        cx="1"
                        cy="1"
                        r="0.7"
                        fill="#A8BFCD"
                        opacity="0.13"
                    />
                </pattern>

                <linearGradient id="ai-surface">
                    <stop
                        offset="0%"
                        stopColor="#5388FB"
                        stopOpacity="0.12"
                    />
                    <stop
                        offset="100%"
                        stopColor="#5388FB"
                        stopOpacity="0.02"
                    />
                </linearGradient>
            </defs>

            <rect
                width="560"
                height="370"
                fill="url(#fundamental-grid)"
            />

            <motion.g
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, ease }}
                style={{ transformOrigin: "center" }}
            >
                <rect
                    x="15"
                    y="15"
                    width="530"
                    height="340"
                    rx="18"
                    fill="url(#ai-surface)"
                    stroke="#5388FB"
                    strokeOpacity="0.8"
                />

                <text
                    x="35"
                    y="45"
                    className="fundamentals-svg-index"
                    fill="#5388FB"
                >
                    01
                </text>

                <text
                    x="67"
                    y="45"
                    className="fundamentals-svg-label"
                    fill="#F1F7FA"
                >
                    INTELIGÊNCIA ARTIFICIAL
                </text>
            </motion.g>

            <AnimatePresence>
                {stage >= 1 && (
                    <motion.g
                        key="ml"
                        initial={{
                            opacity: 0,
                            scale: 0.85
                        }}
                        animate={{
                            opacity: 1,
                            scale: 1
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                            duration: 0.55,
                            ease
                        }}
                        style={{
                            transformOrigin: "190px 200px"
                        }}
                    >
                        <rect
                            x="37"
                            y="66"
                            width="324"
                            height="266"
                            rx="14"
                            fill="#4DE3E4"
                            fillOpacity="0.055"
                            stroke="#4DE3E4"
                            strokeOpacity="0.8"
                        />

                        <text
                            x="55"
                            y="94"
                            className="fundamentals-svg-index"
                            fill="#4DE3E4"
                        >
                            02
                        </text>

                        <text
                            x="87"
                            y="94"
                            className="fundamentals-svg-label"
                            fill="#4DE3E4"
                        >
                            MACHINE LEARNING
                        </text>
                    </motion.g>
                )}

                {stage >= 2 && (
                    <motion.g
                        key="dl"
                        initial={{
                            opacity: 0,
                            scale: 0.85
                        }}
                        animate={{
                            opacity: 1,
                            scale: 1
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                            duration: 0.55,
                            ease
                        }}
                        style={{
                            transformOrigin: "170px 220px"
                        }}
                    >
                        <rect
                            x="59"
                            y="120"
                            width="251"
                            height="190"
                            rx="12"
                            fill="#5DE1A2"
                            fillOpacity="0.055"
                            stroke="#5DE1A2"
                        />

                        <text
                            x="77"
                            y="148"
                            className="fundamentals-svg-index"
                            fill="#5DE1A2"
                        >
                            03
                        </text>

                        <text
                            x="109"
                            y="148"
                            className="fundamentals-svg-label"
                            fill="#5DE1A2"
                        >
                            DEEP LEARNING
                        </text>

                        <NeuralNetwork />
                    </motion.g>
                )}

                {stage >= 3 && (
                    <motion.g
                        key="cv"
                        initial={{
                            opacity: 0,
                            x: 25
                        }}
                        animate={{
                            opacity: 1,
                            x: 0
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                            duration: 0.6,
                            ease
                        }}
                    >
                        <rect
                            x="268"
                            y="110"
                            width="265"
                            height="166"
                            rx="13"
                            fill="#FFD174"
                            fillOpacity="0.07"
                            stroke="#FFD174"
                            strokeDasharray="6 5"
                        />

                        <rect
                            x="379"
                            y="143"
                            width="125"
                            height="73"
                            rx="8"
                            fill="#091523"
                            fillOpacity="0.92"
                        />

                        <text
                            x="441"
                            y="168"
                            textAnchor="middle"
                            className="fundamentals-svg-label"
                            fill="#FFD174"
                        >
                            VISÃO
                        </text>

                        <text
                            x="441"
                            y="188"
                            textAnchor="middle"
                            className="fundamentals-svg-label"
                            fill="#FFD174"
                        >
                            COMPUTACIONAL
                        </text>

                        <text
                            x="441"
                            y="238"
                            textAnchor="middle"
                            fontSize="10"
                            fill="#A8BFCD"
                        >
                            Métodos clássicos e
                        </text>

                        <text
                            x="441"
                            y="252"
                            textAnchor="middle"
                            fontSize="10"
                            fill="#A8BFCD"
                        >
                            aprendizado de máquina
                        </text>
                    </motion.g>
                )}
            </AnimatePresence>
        </svg>
    );
}

function Landscape({
    id,
    pixelated = false
}: {
    id: string;
    pixelated?: boolean;
}) {
    return (
        <svg
            viewBox="0 0 320 200"
            className="fundamentals-landscape"
            aria-hidden="true"
        >
            <defs>
                <linearGradient
                    id={`${id}-sky`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#173E59"
                    />
                    <stop
                        offset="100%"
                        stopColor="#73B9C5"
                    />
                </linearGradient>

                <linearGradient
                    id={`${id}-ground`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#468E76"
                    />
                    <stop
                        offset="100%"
                        stopColor="#163F40"
                    />
                </linearGradient>

                <clipPath id={`${id}-clip`}>
                    <rect
                        width="320"
                        height="200"
                        rx="8"
                    />
                </clipPath>
            </defs>

            <g clipPath={`url(#${id}-clip)`}>
                {pixelated ? (
                    Array.from(
                        { length: 400 },
                        (_, i) => {
                            const col = i % 25;
                            const row = Math.floor(i / 25);
                            const x = col * 12.8;
                            const y = row * 12.5;
                            const cx = x + 6.4;
                            const cy = y + 6.25;

                            const mountainA =
                                35 +
                                Math.abs(cx - 105) * 0.85;

                            const mountainB =
                                53 +
                                Math.abs(cx - 230) * 0.7;

                            let color =
                                row < 4
                                    ? "#24536D"
                                    : "#5799AC";

                            if (
                                Math.hypot(
                                    cx - 252,
                                    cy - 42
                                ) < 23
                            ) {
                                color = "#FFD174";
                            }

                            if (cy > mountainA) {
                                color =
                                    cy < mountainA + 15
                                        ? "#D4E5E5"
                                        : "#426778";
                            }

                            if (cy > mountainB) {
                                color = "#305362";
                            }

                            if (cy > 145) {
                                color =
                                    row > 13
                                        ? "#24584F"
                                        : "#468E76";
                            }

                            if (
                                cx > 134 -
                                    (cy - 145) * 0.6 &&
                                cx < 166 +
                                    (cy - 145) * 0.6 &&
                                cy > 145
                            ) {
                                color = "#77A9B8";
                            }

                            return (
                                <motion.rect
                                    key={i}
                                    x={x}
                                    y={y}
                                    width="12.8"
                                    height="12.5"
                                    fill={color}
                                    stroke="#091523"
                                    strokeOpacity="0.24"
                                    strokeWidth="0.6"
                                    initial={{
                                        opacity: 0,
                                        scale: 0.6
                                    }}
                                    animate={{
                                        opacity: 1,
                                        scale: 1
                                    }}
                                    transition={{
                                        duration: 0.25,
                                        delay:
                                            col * 0.025 +
                                            row * 0.008
                                    }}
                                />
                            );
                        }
                    )
                ) : (
                    <>
                        <rect
                            width="320"
                            height="200"
                            fill={`url(#${id}-sky)`}
                        />

                        <circle
                            cx="252"
                            cy="42"
                            r="23"
                            fill="#FFD174"
                        />

                        <path
                            d="M-25 155L105 35L235 155Z"
                            fill="#426778"
                        />

                        <path
                            d="M67 70L105 35L145 72L120 65L105 80L90 65Z"
                            fill="#D4E5E5"
                        />

                        <path
                            d="M110 155L230 53L350 155Z"
                            fill="#305362"
                        />

                        <rect
                            y="145"
                            width="320"
                            height="55"
                            fill={`url(#${id}-ground)`}
                        />

                        <path
                            d="M134 145H166L200 200H101Z"
                            fill="#77A9B8"
                        />
                    </>
                )}
            </g>
        </svg>
    );
}

function PerceptionComparison() {
    return (
        <motion.div
            className="fundamentals-comparison"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease }}
        >
            <div className="fundamentals-perception-panel">
                <span className="fundamentals-panel-label">
                    01 / PERCEPÇÃO HUMANA
                </span>

                <Landscape id="human-landscape" />

                <div className="fundamentals-perception-caption">
                    <strong>Uma paisagem</strong>
                    <span>
                        Montanhas, céu, sol e um rio.
                    </span>
                </div>
            </div>

            <motion.div
                className="fundamentals-comparison-arrow"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 }}
            >
                <svg viewBox="0 0 48 48" fill="none">
                    <path
                        d="M5 24H43M29 10L43 24L29 38"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </motion.div>

            <div className="fundamentals-perception-panel">
                <span className="fundamentals-panel-label">
                    02 / ENTRADA COMPUTACIONAL
                </span>

                <Landscape
                    id="machine-landscape"
                    pixelated
                />

                <div className="fundamentals-perception-caption">
                    <strong>Uma matriz de números</strong>
                    <span>
                        Valores que representam cores e posições.
                    </span>
                </div>
            </div>

            <motion.div
                className="fundamentals-comparison-conclusion"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    duration: 0.5,
                    delay: 0.9
                }}
            >
                <span>PRÓXIMA QUESTÃO</span>

                <h3>
                    Como uma imagem se transforma em números?
                </h3>
            </motion.div>
        </motion.div>
    );
}

export default function Fundamentals() {
    const [stage, setStage] = useState(0);

    const revealNext = () => {
        setStage(current =>
            Math.min(current + 1, 4)
        );
    };

    const revealPrevious = () => {
        setStage(current =>
            Math.max(current - 1, 0)
        );
    };

    useCommand("SELECT", revealNext);

    useCommand("BACK", revealPrevious);

    return (
        <main className="fundamentals-screen">
            <motion.header
                className="fundamentals-heading"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    duration: 0.6,
                    ease
                }}
            >
                <span className="fundamentals-kicker">
                    01 — FUNDAMENTOS
                </span>

                <h1>
                    O que significa uma máquina{" "}
                    <span>enxergar?</span>
                </h1>

                <p>
                    Receber uma imagem não é o mesmo
                    que interpretá-la.
                </p>
            </motion.header>

            <div className="fundamentals-body">
                <AnimatePresence mode="wait">
                    {stage < 4 ? (
                        <motion.div
                            key="concepts"
                            className="fundamentals-concepts"
                            initial={{
                                opacity: 0,
                                y: 12
                            }}
                            animate={{
                                opacity: 1,
                                y: 0
                            }}
                            exit={{
                                opacity: 0,
                                scale: 0.97
                            }}
                            transition={{
                                duration: 0.4,
                                ease
                            }}
                        >
                            <div className="fundamentals-visual">
                                <ConceptDiagram stage={stage} />

                                <span className="fundamentals-visual-caption">
                                    RELAÇÃO ENTRE OS CONCEITOS
                                </span>
                            </div>

                            <div className="fundamentals-definitions">
                                {concepts.map(
                                    (concept, index) => (
                                        <motion.div
                                            key={concept.abbreviation}
                                            className={
                                                `fundamentals-definition ${
                                                    index === stage
                                                        ? "fundamentals-definition-active"
                                                        : ""
                                                }`
                                            }
                                            initial={false}
                                            animate={{
                                                opacity:
                                                    index <= stage
                                                        ? 1
                                                        : 0,
                                                x:
                                                    index <= stage
                                                        ? 0
                                                        : 15
                                            }}
                                            transition={{
                                                duration: 0.4,
                                                ease
                                            }}
                                            aria-hidden={index > stage}
                                            style={{
                                                borderLeftColor:
                                                    concept.color
                                            }}
                                        >
                                            <div className="fundamentals-definition-top">
                                                <span
                                                    style={{
                                                        color: concept.color
                                                    }}
                                                >
                                                    {concept.abbreviation}
                                                </span>

                                                <h2>
                                                    {concept.title}
                                                </h2>
                                            </div>

                                            <p>
                                                {concept.description}
                                            </p>
                                        </motion.div>
                                    )
                                )}
                            </div>
                        </motion.div>
                    ) : (
                        <PerceptionComparison
                            key="perception"
                        />
                    )}
                </AnimatePresence>
            </div>

            <div className="fundamentals-controls">
                <div className="fundamentals-step-indicator">
                    <span>
                        {String(stage + 1).padStart(2, "0")}
                        {" / 05"}
                    </span>

                    <div className="fundamentals-step-dots">
                        {Array.from(
                            { length: 5 },
                            (_, index) => (
                                <button
                                    key={index}
                                    className={
                                        index === stage
                                            ? "fundamentals-dot-active"
                                            : ""
                                    }
                                    onClick={() =>
                                        setStage(index)
                                    }
                                    aria-label={
                                        `Etapa ${index + 1}`
                                    }
                                    aria-current={
                                        index === stage
                                            ? "step"
                                            : undefined
                                    }
                                />
                            )
                        )}
                    </div>
                </div>

                <div className="fundamentals-control-buttons">
                    <button
                        className="fundamentals-back"
                        disabled={stage === 0}
                        onClick={revealPrevious}
                    >
                        <svg viewBox="0 0 24 24" fill="none">
                            <path
                                d="M15 5L8 12L15 19"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>

                    <button
                        className="fundamentals-reveal"
                        disabled={stage === 4}
                        onClick={revealNext}
                    >
                        <span>
                            {stage === 4
                                ? "EXPLORAÇÃO CONCLUÍDA"
                                : stage === 3
                                    ? "COMPARAR PERCEPÇÕES"
                                    : "REVELAR CONCEITO"}
                        </span>

                        <svg viewBox="0 0 24 24" fill="none">
                            <path
                                d="M4 12H20M13 5L20 12L13 19"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>
                </div>
            </div>
        </main>
    );
}