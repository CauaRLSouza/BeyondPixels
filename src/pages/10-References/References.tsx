
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import "./References.css";

type ReferenceCategory = "theory" | "technology";

const theoreticalReferences = [
    {
        category: "Aprendizado profundo",
        title: "Deep Learning",
        authors: "LeCun, Bengio e Hinton",
        publication: "Nature, 2015.",
        url: "https://doi.org/10.1038/nature14539"
    },
    {
        category: "Detecção de objetos",
        title: "Object Detection in 20 Years: A Survey",
        authors: "Zou et al.",
        publication: "Proceedings of the IEEE, 2023.",
        url: "https://arxiv.org/abs/1905.05055"
    },
    {
        category: "Reconhecimento gestual",
        title: "MediaPipe Hands: On-device Real-time Hand Tracking",
        authors: "Zhang et al.",
        publication: "Preprint científico, 2020.",
        url: "https://arxiv.org/abs/2006.10214"
    },
    {
        category: "Fundamentos de IA",
        title: "Deep Learning, Machine Learning & AI",
        authors: "Cornell University",
        publication: "Material didático universitário.",
        url: "https://cvw.cac.cornell.edu/DeepLearning/intro/dl-ml-ai"
    },
    {
        category: "Representação e processamento de imagens",
        title: "CS50 AI — Lecture 5: Neural Networks",
        authors: "Harvard University",
        publication: "Material didático universitário, 2026.",
        url: "https://cs50.harvard.edu/summer/ai/2026/notes/5/"
    },
    {
        category: "Inteligência artificial e redes neurais",
        title: "AI Fundamentals & Technical Concepts",
        authors: "University of Iowa",
        publication: "Material acadêmico introdutório.",
        url: "https://guides.lib.uiowa.edu/c.php?g=1456354&p=10827964"
    },
    {
        category: "Redes neurais convolucionais",
        title: "Convolutional Neural Networks (CNNs / ConvNets)",
        authors: "Stanford University",
        publication: "CS231n — Material didático.",
        url: "https://cs231n.github.io/convolutional-networks/"
    }
];

const technicalReferences = [
    {
        category: "Processamento de imagens",
        title: "OpenCV-Python Tutorials",
        authors: "OpenCV",
        publication: "Documentação oficial.",
        url: "https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html"
    },
    {
        category: "Reconhecimento corporal e gestual",
        title: "MediaPipe",
        authors: "Google AI Edge",
        publication: "Documentação oficial.",
        url: "https://ai.google.dev/edge/mediapipe/solutions/guide"
    },
    {
        category: "Detecção de objetos",
        title: "YOLO",
        authors: "Ultralytics",
        publication: "Documentação oficial.",
        url: "https://docs.ultralytics.com/"
    },
    {
        category: "Redes neurais e aprendizado profundo",
        title: "PyTorch",
        authors: "PyTorch Foundation",
        publication: "Documentação oficial.",
        url: "https://docs.pytorch.org/"
    },
    {
        category: "Machine Learning e Deep Learning",
        title: "TensorFlow",
        authors: "TensorFlow",
        publication: "Documentação oficial.",
        url: "https://www.tensorflow.org/learn"
    }
];

const neuralNodes = [
    [25, 130],
    [70, 250],
    [35, 410],
    [110, 90],
    [145, 200],
    [120, 350],
    [160, 490],
    [230, 145],
    [250, 285],
    [220, 420],
    [310, 220],
    [300, 365]
];

const neuralConnections = [
    [0, 3],
    [0, 4],
    [1, 3],
    [1, 4],
    [1, 5],
    [2, 5],
    [2, 6],
    [3, 7],
    [3, 8],
    [4, 7],
    [4, 8],
    [4, 9],
    [5, 8],
    [5, 9],
    [6, 9],
    [7, 10],
    [8, 10],
    [8, 11],
    [9, 11]
];

const pixels = Array.from({ length: 24 }, (_, index) => ({
    x: (index * 137 + 43) % 1440,
    y: (index * 83 + 29) % 900,
    size: 2 + (index % 3),
    delay: (index * 0.73) % 8
}));

function NeuralNetwork() {
    return (
        <svg
            className="references-neural-network"
            viewBox="0 0 340 580"
            aria-hidden="true"
        >
            {neuralConnections.map(([from, to], index) => {
                const [x1, y1] = neuralNodes[from];
                const [x2, y2] = neuralNodes[to];

                return (
                    <g key={index}>
                        <line
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            className="references-neural-connection"
                        />

                        {index % 3 === 0 && (
                            <line
                                x1={x1}
                                y1={y1}
                                x2={x2}
                                y2={y2}
                                pathLength="100"
                                className="references-neural-signal"
                                style={{
                                    animationDelay: `${index * 0.65}s`
                                }}
                            />
                        )}
                    </g>
                );
            })}

            {neuralNodes.map(([x, y], index) => (
                <circle
                    key={index}
                    cx={x}
                    cy={y}
                    r={index % 3 === 0 ? 3.5 : 2.5}
                    className="references-neural-node"
                    style={{
                        animationDelay: `${index * 0.45}s`
                    }}
                />
            ))}
        </svg>
    );
}

function DetectionFrame({ label }: { label: string }) {
    return (
        <div className="references-detection-frame">
            <span className="references-detection-label">
                {label}
            </span>

            <span className="references-corner top-left" />
            <span className="references-corner top-right" />
            <span className="references-corner bottom-left" />
            <span className="references-corner bottom-right" />

            <span className="references-detection-center" />
            <span className="references-detection-scan" />
        </div>
    );
}

function ReferencesBackground() {
    return (
        <div className="references-background" aria-hidden="true">
            <div className="references-network-left">
                <NeuralNetwork />
            </div>

            <div className="references-network-right">
                <NeuralNetwork />
            </div>

            <div className="references-detection references-detection-one">
                <DetectionFrame label="ROI_01" />
            </div>

            <div className="references-detection references-detection-two">
                <DetectionFrame label="ROI_02" />
            </div>

            <svg
                className="references-pixels"
                viewBox="0 0 1440 900"
                preserveAspectRatio="xMidYMid slice"
            >
                {pixels.map((pixel, index) => (
                    <rect
                        key={index}
                        x={pixel.x}
                        y={pixel.y}
                        width={pixel.size}
                        height={pixel.size}
                        className="references-pixel"
                        style={{
                            animationDelay: `${pixel.delay}s`
                        }}
                    />
                ))}
            </svg>
        </div>
    );
}

export default function References() {
    const [activeCategory, setActiveCategory] =
        useState<ReferenceCategory>("theory");

    const references =
        activeCategory === "theory"
            ? theoreticalReferences
            : technicalReferences;

    return (
        <main className="references-page">
            <ReferencesBackground />

            <div className="references-content">
                <header className="references-heading">
                    <span>
                        BEYOND PIXELS / REFERÊNCIAS
                    </span>

                    <h1>Referências</h1>

                    <p>
                        A ciência por trás da experiência.
                    </p>
                </header>

                <nav
                    className="references-tabs"
                    aria-label="Categorias de referências"
                >
                    <button
                        type="button"
                        className={`references-tab ${
                            activeCategory === "theory" ? "active" : ""
                        }`}
                        aria-pressed={activeCategory === "theory"}
                        onClick={() => setActiveCategory("theory")}
                    >
                        {activeCategory === "theory" && (
                            <motion.span
                                className="references-tab-indicator"
                                layoutId="references-tab-indicator"
                                transition={{
                                    type: "spring",
                                    stiffness: 350,
                                    damping: 32
                                }}
                            />
                        )}

                        <span className="references-tab-label">
                            Fundamentação teórica
                        </span>

                        <span className="references-tab-count">
                            {theoreticalReferences.length}
                        </span>
                    </button>

                    <button
                        type="button"
                        className={`references-tab ${
                            activeCategory === "technology" ? "active" : ""
                        }`}
                        aria-pressed={activeCategory === "technology"}
                        onClick={() => setActiveCategory("technology")}
                    >
                        {activeCategory === "technology" && (
                            <motion.span
                                className="references-tab-indicator"
                                layoutId="references-tab-indicator"
                                transition={{
                                    type: "spring",
                                    stiffness: 350,
                                    damping: 32
                                }}
                            />
                        )}

                        <span className="references-tab-label">
                            Documentação técnica
                        </span>

                        <span className="references-tab-count">
                            {technicalReferences.length}
                        </span>
                    </button>
                </nav>

                <div className="references-list-container">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.section
                            key={activeCategory}
                            className={`references-grid references-grid-${activeCategory}`}
                            aria-label={
                                activeCategory === "theory"
                                    ? "Fundamentação teórica"
                                    : "Documentação técnica"
                            }
                            initial={{
                                opacity: 0,
                                y: 8
                            }}
                            animate={{
                                opacity: 1,
                                y: 0
                            }}
                            exit={{
                                opacity: 0,
                                y: -8
                            }}
                            transition={{
                                duration: 0.2,
                                ease: "easeOut"
                            }}
                        >
                            {references.map((reference, index) => (
                                <a
                                    key={reference.title}
                                    className="references-card"
                                    href={reference.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Consultar ${reference.title} em uma nova aba`}
                                    style={{
                                        animationDelay: `${index * 0.045}s`
                                    }}
                                >
                                    <div className="references-card-header">
                                        <span className="references-card-category">
                                            <span className="references-card-number">
                                                {String(index + 1).padStart(2, "0")}
                                            </span>

                                            <span className="references-card-separator">
                                                /
                                            </span>

                                            {reference.category}
                                        </span>

                                        <svg
                                            className="references-external-icon"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden="true"
                                        >
                                            <path d="M7 17 17 7" />
                                            <path d="M7 7h10v10" />
                                        </svg>
                                    </div>

                                    <h2>{reference.title}</h2>

                                    <div className="references-card-details">
                                        <p className="references-card-authors">
                                            {reference.authors}
                                        </p>

                                        <p className="references-card-publication">
                                            {reference.publication}
                                        </p>
                                    </div>
                                </a>
                            ))}
                        </motion.section>
                    </AnimatePresence>
                </div>

                <footer className="references-footer">
                    <div className="references-footer-line" />

                    <span className="references-footer-label">
                        DESENVOLVIDO POR
                    </span>

                    <div className="references-authors">
                        <span>CAUÃ RODRIGO LIMA DE SOUZA</span>
                        <span>MATHEUS DA SILVA CASTRO</span>
                    </div>
                </footer>
            </div>
        </main>
    );
}
