import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useIsPresent } from "motion/react";
import { useCommand } from "../../hooks/useCommand";
import {
    calculateNeuron,
    createNetwork,
    forwardPropagation
} from "./neuralNetwork";
import "./NeuralNetworks.css";

const ease = [0.22, 1, 0.36, 1] as const;

const positions = [
    [{ x: 80, y: 160 }, { x: 80, y: 340 }],
    [
        { x: 300, y: 70 },
        { x: 300, y: 210 },
        { x: 300, y: 350 },
        { x: 300, y: 490 }
    ],
    [
        { x: 530, y: 110 },
        { x: 530, y: 280 },
        { x: 530, y: 450 }
    ],
    [{ x: 760, y: 160 }, { x: 760, y: 340 }]
];

const topics = {
    neuron: [
        {
            title: "Entradas",
            description:
                "Valores numéricos recebidos pelo neurônio para realizar seu processamento."
        },
        {
            title: "Pesos e viés",
            description:
                "Parâmetros que determinam a influência das entradas e ajustam a soma ponderada."
        },
        {
            title: "Função de ativação",
            description:
                "Transforma o resultado da soma ponderada, permitindo representar relações não lineares."
        }
    ],
    network: [
        {
            title: "Camada de entrada",
            description:
                "Recebe os dados numéricos que serão processados pela rede."
        },
        {
            title: "Camadas ocultas",
            description:
                "Combinam e transformam informações por meio de neurônios interconectados."
        },
        {
            title: "Camada de saída",
            description:
                "Produz os valores resultantes do processamento realizado pela rede."
        }
    ]
};

function format(value: number) {
    return value.toFixed(2).replace(".", ",");
}

function ZoomIcon({ out = false }: { out?: boolean }) {
    return (
        <svg viewBox="0 0 24 24" fill="none">
            <circle
                cx="10"
                cy="10"
                r="6.5"
                stroke="currentColor"
                strokeWidth="1.5"
            />
            <path
                d="M15 15L21 21M7 10H13"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            {!out && (
                <path
                    d="M10 7V13"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
            )}
        </svg>
    );
}

function Parameter({
    label,
    value,
    min = -1,
    color,
    onChange
}: {
    label: string;
    value: number;
    min?: number;
    color: string;
    onChange: (value: number) => void;
}) {
    return (
        <div className="neural-parameter">
            <div className="neural-parameter-heading">
                <span>{label}</span>
                <strong style={{ color }}>{format(value)}</strong>
            </div>

            <input
                type="range"
                min={min}
                max={1}
                step={0.01}
                value={value}
                aria-label={label}
                style={{ accentColor: color }}
                onChange={event =>
                    onChange(Number(event.target.value))
                }
            />

            <div className="neural-parameter-limits">
                <span>{min}</span>
                <span>1</span>
            </div>
        </div>
    );
}

export default function NeuralNetworks() {
    const isPresent = useIsPresent();

    const [level, setLevel] = useState(0);
    const macro = level > 0;
    const deep = level === 2;
    const [deepStep, setDeepStep] = useState(0);

    const [x1, setX1] = useState(0.8);
    const [x2, setX2] = useState(0.4);

    const [w1, setW1] = useState(0.7);
    const [w2, setW2] = useState(-0.5);

    const [bias, setBias] = useState(0.1);

    const [stage, setStage] = useState(-1);
    const [running, setRunning] = useState(false);

    const inputs = useMemo(
        () => [x1, x2],
        [x1, x2]
    );

    const weights = useMemo(
        () => [w1, w2],
        [w1, w2]
    );

    const neuron = useMemo(
        () => calculateNeuron(inputs, weights, bias),
        [inputs, weights, bias]
    );

    const network = useMemo(
        () => createNetwork(weights, bias),
        [weights, bias]
    );

    const results = useMemo(
        () => forwardPropagation(inputs, network),
        [inputs, network]
    );

    const layerValues = [
        inputs,
        ...results.map(layer =>
            layer.map(item => item.activation)
        )
    ];

    function zoomOut() {
        if (level === 2) return;

        setLevel(value => Math.min(2, value + 1));
        setDeepStep(0);
        setStage(-1);
        setRunning(false);
    }

    function zoomIn() {
        if (level === 0) return;

        setLevel(value => Math.max(0, value - 1));
        setStage(-1);
        setRunning(false);
    }

    useCommand("ZOOM_OUT", zoomOut, isPresent);
    useCommand("ZOOM_IN", zoomIn, isPresent);
    useCommand("BACK", zoomIn, isPresent);

    useEffect(() => {
        if (!running) return;

        const timeout = window.setTimeout(() => {
            if (stage >= 3) {
                setRunning(false);
                return;
            }

            setStage(previous => previous + 1);
        }, 900);

        return () => window.clearTimeout(timeout);
    }, [stage, running]);

    function propagate() {
        setStage(0);
        setRunning(true);
    }

    function restore() {
        setX1(0.8);
        setX2(0.4);
        setW1(0.7);
        setW2(-0.5);
        setBias(0.1);
        setStage(-1);
        setRunning(false);
    }

    const currentTopics = deep ? [
        { title: "Profundidade", description: "Múltiplas camadas ocultas compõem transformações sucessivas dos dados." },
        { title: "Representações hierárquicas", description: "Em modelos de visão, camadas podem aprender características simples e combiná-las em padrões mais complexos." },
        { title: "Predição", description: "A representação final alimenta a saída do modelo, como uma classificação." }
    ] : macro
        ? topics.network
        : topics.neuron;

    return (
        <main className="neural-screen">
            <header className="neural-heading">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={level}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25, ease }}
                    >
                        <span className="neural-breadcrumb">
                            REDES NEURAIS
                            {!macro && " / NEURÔNIO ARTIFICIAL"}
                        </span>

                        <h1>
                            {deep ? <>Da rede ao <span>aprendizado profundo.</span></> : macro ? (
                                <>
                                    De um neurônio a uma{" "}
                                    <span>rede.</span>
                                </>
                            ) : (
                                <>
                                    A unidade fundamental de uma{" "}
                                    <span>rede neural.</span>
                                </>
                            )}
                        </h1>
                    </motion.div>
                </AnimatePresence>
            </header>

            <div className="neural-body">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={level}
                        className="neural-theory"
                        initial={{ opacity: 0, x: -15 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.25, ease }}
                    >
                        {currentTopics.map((topic, index) => (
                            <motion.article
                                key={topic.title}
                                className="neural-topic"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.35,
                                    delay: index * 0.08
                                }}
                            >
                                <span className="neural-topic-marker" />

                                <div>
                                    <h2>{topic.title}</h2>
                                    <p>{topic.description}</p>
                                </div>
                            </motion.article>
                        ))}

                        <div className="neural-formula">
                            <span>
                                {deep ? "DEEP LEARNING" : macro
                                    ? "ARQUITETURA DA REDE"
                                    : "MODELO MATEMÁTICO"}
                            </span>

                            <strong>
                                {deep ? "fₙ(…f₂(f₁(x)))" : macro
                                    ? "2 → 4 → 3 → 2"
                                    : "z = Σ(xᵢ × wᵢ) + b"}
                            </strong>

                            <p>
                                {deep ? "Composição de transformações" : macro
                                    ? "Entrada → camadas ocultas → saída"
                                    : "ReLU(z) = max(0, z)"}
                            </p>
                        </div>
                    </motion.div>
                </AnimatePresence>

                <div className="neural-demonstration">
                    <div className="neural-demo-heading">
                        <span>
                            {deep ? "REPRESENTAÇÕES HIERÁRQUICAS" : macro
                                ? "REDE NEURAL ARTIFICIAL"
                                : "MODELO INTERATIVO"}
                        </span>

                        <strong>
                            {deep ? "EXEMPLO CONCEITUAL" : macro
                                ? "9 NEURÔNIOS"
                                : "NEURÔNIO H₁,₂"}
                        </strong>
                    </div>

                    <div
                        className={`neural-diagram ${
                            macro ? "neural-diagram-macro" : ""
                        }`}
                    >
                        {deep ? <motion.svg key="deep" viewBox="0 0 840 300" initial={{opacity:0, scale:1.12}} animate={{opacity:1, scale:1}} transition={{duration:0.6}} >
                            {["Pixels", "Bordas", "Formas", "Partes", "Objeto"].map((label, i) => (
                                <g key={label} opacity={i <= deepStep ? 1 : 0.35} onClick={() => setDeepStep(i)} data-interactive="true">
                                    {i < 4 && <path d={`M${145+i*165} 135h28l-7 -7m7 7l-7 7`} fill="none" stroke="#4DE3E4" strokeWidth="2"/>}
                                    <rect x={15+i*165} y="55" width="130" height="160" rx="8" fill="#132B3D" stroke={i === deepStep ? "#FFD174" : "#5388FB"}/>
                                    {i === 0 ? Array.from({length:36}, (_, j) => <rect key={j} x={35+j%6*15} y={85+Math.floor(j/6)*15} width="13" height="13" fill={(j%6>=1 && j%6<=4 && Math.floor(j/6)>=1 && Math.floor(j/6)<=4) ? "#4DE3E4" : "#29495C"}/>) : i === 1 ? <path d="M200 170V95H285V170Z" fill="none" stroke="#4DE3E4" strokeWidth="5" strokeDasharray="15 5"/> : i === 2 ? <rect x="370" y="90" width="80" height="80" rx="3" fill="none" stroke="#4DE3E4" strokeWidth="5"/> : i === 3 ? <g fill="none" stroke="#4DE3E4" strokeWidth="4"><rect x="535" y="95" width="80" height="75"/><path d="M535 95l40 -30 40 30M565 170v-35h20v35"/></g> : <g fill="none" stroke="#5DE1A2" strokeWidth="4"><path d="M700 120l45 -40 45 40M710 113v65h70v-65M735 178v-38h20v38"/></g>}
                                    <text x={80+i*165} y="245" textAnchor="middle" fill="#F1F7FA" fontSize="20">{label}</text>
                                </g>
                            ))}
                        </motion.svg> : <motion.svg
                            viewBox="0 0 520 380"
                            initial={false}
                            animate={{
                                viewBox: macro
                                    ? "0 0 840 570"
                                    : "0 0 520 380"
                            }}
                            transition={{
                                duration: 0.85,
                                ease
                            }}
                            preserveAspectRatio="xMidYMid meet"
                        >
                            <defs>
                                <filter
                                    id="neural-glow"
                                    x="-100%"
                                    y="-100%"
                                    width="300%"
                                    height="300%"
                                >
                                    <feGaussianBlur
                                        stdDeviation="4"
                                        result="blur"
                                    />
                                    <feMerge>
                                        <feMergeNode in="blur" />
                                        <feMergeNode in="SourceGraphic" />
                                    </feMerge>
                                </filter>
                            </defs>

                            {network.map((layer, layerIndex) =>
                                layer.map((target, targetIndex) =>
                                    target.weights.map((weight, sourceIndex) => {
                                        const start =
                                            positions[layerIndex][sourceIndex];

                                        const end =
                                            positions[layerIndex + 1][targetIndex];

                                        const selected =
                                            layerIndex === 0 &&
                                            targetIndex === 1;

                                        const visible = macro || selected;

                                        const active =
                                            macro &&
                                            stage >= layerIndex + 1;

                                        const propagating =
                                            macro &&
                                            running &&
                                            stage === layerIndex;

                                        const color =
                                            weight >= 0
                                                ? "#5DE1A2"
                                                : "#FF757B";

                                        return (
                                            <motion.g
                                                key={`${layerIndex}-${targetIndex}-${sourceIndex}`}
                                                initial={false}
                                                animate={{
                                                    opacity: visible ? 1 : 0
                                                }}
                                                transition={{
                                                    duration: 0.45,
                                                    delay:
                                                        macro && !selected
                                                            ? 0.15
                                                            : 0
                                                }}
                                            >
                                                <motion.line
                                                    x1={start.x}
                                                    y1={start.y}
                                                    x2={end.x}
                                                    y2={end.y}
                                                    stroke={color}
                                                    strokeWidth={
                                                        selected
                                                            ? 1.5 + Math.abs(weight) * 5
                                                            : 1 + Math.abs(weight) * 2
                                                    }
                                                    strokeOpacity={
                                                        !macro
                                                            ? 0.9
                                                            : active
                                                                ? 0.8
                                                                : selected
                                                                    ? 0.7
                                                                    : 0.2
                                                    }
                                                />

                                                {propagating && (
                                                    <motion.circle
                                                        r="4"
                                                        fill={color}
                                                        filter="url(#neural-glow)"
                                                        initial={{
                                                            cx: start.x,
                                                            cy: start.y,
                                                            opacity: 0
                                                        }}
                                                        animate={{
                                                            cx: end.x,
                                                            cy: end.y,
                                                            opacity: [0, 1, 1, 0]
                                                        }}
                                                        transition={{
                                                            duration: 0.85,
                                                            ease: "linear"
                                                        }}
                                                    />
                                                )}
                                            </motion.g>
                                        );
                                    })
                                )
                            )}

                            {positions.map((layer, layerIndex) =>
                                layer.map((point, index) => {
                                    const selected =
                                        layerIndex === 1 && index === 1;

                                    const visible =
                                        macro ||
                                        layerIndex === 0 ||
                                        selected;

                                    const active =
                                        macro && stage >= layerIndex;

                                    const radius = macro
                                        ? selected ? 30 : 26
                                        : selected ? 49 : 34;

                                    return (
                                        <motion.g
                                            key={`${layerIndex}-${index}`}
                                            initial={false}
                                            animate={{
                                                opacity: visible ? 1 : 0
                                            }}
                                            transition={{ duration: 0.4 }}
                                            onClick={
                                                macro && selected
                                                    ? zoomIn
                                                    : undefined
                                            }
                                            data-interactive={
                                                macro && selected
                                                    ? "true"
                                                    : undefined
                                            }
                                            style={{
                                                pointerEvents:
                                                    visible ? "auto" : "none"
                                            }}
                                        >
                                            {selected && macro && (
                                                <motion.circle
                                                    cx={point.x}
                                                    cy={point.y}
                                                    r="40"
                                                    fill="none"
                                                    stroke="#4DE3E4"
                                                    strokeWidth="1.5"
                                                    strokeDasharray="5 5"
                                                    animate={{
                                                        opacity: [0.4, 1, 0.4]
                                                    }}
                                                    transition={{
                                                        duration: 2,
                                                        repeat: Infinity
                                                    }}
                                                />
                                            )}

                                            <motion.circle
                                                cx={point.x}
                                                cy={point.y}
                                                animate={{ r: radius }}
                                                transition={{
                                                    duration: 0.7,
                                                    ease
                                                }}
                                                fill={
                                                    active
                                                        ? "#204C50"
                                                        : "#132B3D"
                                                }
                                                stroke={
                                                    selected || active
                                                        ? "#4DE3E4"
                                                        : "#5388FB"
                                                }
                                                strokeWidth={
                                                    selected ? 2.5 : 1.5
                                                }
                                                filter={
                                                    active
                                                        ? "url(#neural-glow)"
                                                        : undefined
                                                }
                                            />

                                            <text
                                                x={point.x}
                                                y={point.y + 5}
                                                textAnchor="middle"
                                                fill={
                                                    selected || active
                                                        ? "#4DE3E4"
                                                        : "#F1F7FA"
                                                }
                                                fontSize={macro ? 14 : 18}
                                                fontFamily="JetBrains Mono"
                                            >
                                                {macro
                                                    ? active
                                                        ? format(layerValues[layerIndex][index])
                                                        : selected
                                                            ? "H₁,₂"
                                                            : layerIndex === 0
                                                                ? `x${index + 1}`
                                                                : layerIndex === 3
                                                                    ? `y${index + 1}`
                                                                    : "Σ"
                                                    : selected
                                                        ? "Σ"
                                                        : layerIndex === 0 ? format(inputs[index]) : ""}
                                            </text>
                                        </motion.g>
                                    );
                                })
                            )}

                            <motion.g
                                initial={false}
                                animate={{ opacity: macro ? 0 : 1 }}
                                transition={{ duration: 0.25 }}
                                pointerEvents="none"
                            >
                                <text
                                    x="80"
                                    y="112"
                                    textAnchor="middle"
                                    className="neural-svg-label"
                                >
                                    ENTRADA 1
                                </text>

                                <text
                                    x="80"
                                    y="292"
                                    textAnchor="middle"
                                    className="neural-svg-label"
                                >
                                    ENTRADA 2
                                </text>

                                {[
                                    { y: 182, value: w1 },
                                    { y: 273, value: w2 }
                                ].map((item, index) => (
                                    <g key={index}>
                                        <rect
                                            x="151"
                                            y={item.y - 16}
                                            width="77"
                                            height="29"
                                            rx="5"
                                            fill="#091523"
                                            stroke={
                                                item.value >= 0
                                                    ? "#5DE1A2"
                                                    : "#FF757B"
                                            }
                                            strokeOpacity="0.5"
                                        />

                                        <text
                                            x="189"
                                            y={item.y + 3}
                                            textAnchor="middle"
                                            fill={
                                                item.value >= 0
                                                    ? "#5DE1A2"
                                                    : "#FF757B"
                                            }
                                            fontSize="13"
                                            fontFamily="JetBrains Mono"
                                        >
                                            {`w${index + 1}: ${format(item.value)}`}
                                        </text>
                                    </g>
                                ))}

                                <line
                                    x1="300"
                                    y1="105"
                                    x2="300"
                                    y2="159"
                                    stroke="#FFD174"
                                    strokeDasharray="5 4"
                                    strokeWidth="1.5"
                                />

                                <rect
                                    x="249"
                                    y="68"
                                    width="102"
                                    height="36"
                                    rx="5"
                                    fill="#132B3D"
                                    stroke="#FFD174"
                                />

                                <text
                                    x="300"
                                    y="90"
                                    textAnchor="middle"
                                    fill="#FFD174"
                                    fontSize="14"
                                    fontFamily="JetBrains Mono"
                                >
                                    b = {format(bias)}
                                </text>

                                <text
                                    x="300"
                                    y="237"
                                    textAnchor="middle"
                                    fill="#F1F7FA"
                                    fontSize="13"
                                    fontFamily="JetBrains Mono"
                                >
                                    {format(neuron.sum)}
                                </text>

                                <line
                                    x1="349"
                                    y1="210"
                                    x2="397"
                                    y2="210"
                                    stroke="#4DE3E4"
                                    strokeWidth="2"
                                />

                                <path
                                    d="M390 204L398 210L390 216"
                                    fill="none"
                                    stroke="#4DE3E4"
                                    strokeWidth="2"
                                />

                                <rect
                                    x="399"
                                    y="173"
                                    width="102"
                                    height="74"
                                    rx="7"
                                    fill="#132B3D"
                                    stroke="#4DE3E4"
                                />

                                <text
                                    x="450"
                                    y="195"
                                    textAnchor="middle"
                                    className="neural-svg-label"
                                >
                                    ReLU
                                </text>

                                <text
                                    x="450"
                                    y="226"
                                    textAnchor="middle"
                                    fill="#4DE3E4"
                                    fontSize="24"
                                    fontFamily="JetBrains Mono"
                                >
                                    {format(neuron.activation)}
                                </text>
                            </motion.g>

                            <motion.g
                                initial={false}
                                animate={{ opacity: macro ? 1 : 0 }}
                                transition={{ duration: 0.4 }}
                                pointerEvents="none"
                            >
                                {[
                                    { x: 80, label: "ENTRADA" },
                                    { x: 300, label: "OCULTA 1" },
                                    { x: 530, label: "OCULTA 2" },
                                    { x: 760, label: "SAÍDA" }
                                ].map(item => (
                                    <text
                                        key={item.label}
                                        x={item.x}
                                        y="550"
                                        textAnchor="middle"
                                        className="neural-svg-label"
                                    >
                                        {item.label}
                                    </text>
                                ))}
                            </motion.g>
                        </motion.svg>}
                    </div>

                    <AnimatePresence mode="wait">
                        {deep ? (
                            <motion.div key="deep-controls" className="neural-propagation" initial={{opacity:0}} animate={{opacity:1}}>
                                <div className="neural-propagation-result"><div><span>ETAPA {deepStep + 1} / 5</span><strong>{["Pixels", "Bordas", "Formas", "Partes", "Objeto"][deepStep]}</strong></div><button className="neural-button neural-propagate-button" onClick={() => setDeepStep(value => (value + 1) % 5)}>{deepStep === 4 ? "REINICIAR" : "PRÓXIMA REPRESENTAÇÃO"}</button></div>
                                <p className="neural-propagation-note">À medida que a informação atravessa as camadas da rede, características simples, como bordas e contornos, são combinadas para formar representações mais complexas.</p>
                            </motion.div>
                        ) : !macro ? (
                            <motion.div
                                key="parameters"
                                className="neural-parameters"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                            >
                                <Parameter
                                    label="Entrada x₁"
                                    value={x1}
                                    min={0}
                                    color="#5388FB"
                                    onChange={setX1}
                                />

                                <Parameter
                                    label="Peso w₁"
                                    value={w1}
                                    color={w1 >= 0 ? "#5DE1A2" : "#FF757B"}
                                    onChange={setW1}
                                />

                                <Parameter
                                    label="Entrada x₂"
                                    value={x2}
                                    min={0}
                                    color="#5388FB"
                                    onChange={setX2}
                                />

                                <Parameter
                                    label="Peso w₂"
                                    value={w2}
                                    color={w2 >= 0 ? "#5DE1A2" : "#FF757B"}
                                    onChange={setW2}
                                />

                                <Parameter
                                    label="Viés b"
                                    value={bias}
                                    color="#FFD174"
                                    onChange={setBias}
                                />

                                <div className="neural-reset-container">
                                    <button
                                        className="neural-button"
                                        onClick={restore}
                                    >
                                        Restaurar valores
                                    </button>
                                </div>

                                <div className="neural-calculation">
                                    <span>
                                        ({format(x1)} × {format(w1)}) + (
                                        {format(x2)} × {format(w2)}) + (
                                        {format(bias)})
                                    </span>

                                    <strong>
                                        z = {format(neuron.sum)}
                                    </strong>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="propagation"
                                className="neural-propagation"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                            >
                                <div className="neural-propagation-stages">
                                    {[
                                        "Entrada",
                                        "Oculta 1",
                                        "Oculta 2",
                                        "Saída"
                                    ].map((label, index) => (
                                        <div
                                            key={label}
                                            className={
                                                stage >= index
                                                    ? "neural-stage-active"
                                                    : ""
                                            }
                                        >
                                            <span>{`0${index + 1}`}</span>
                                            {label}
                                        </div>
                                    ))}
                                </div>

                                <div className="neural-propagation-result">
                                    <div>
                                        <span>SAÍDA DA REDE</span>

                                        <strong>
                                            {stage >= 3
                                                ? `[${results[2].map(item =>
                                                    format(item.activation)
                                                ).join("; ")}]`
                                                : "[ — ; — ]"}
                                        </strong>
                                    </div>

                                    <button
                                        className="neural-button neural-propagate-button"
                                        onClick={propagate}
                                        disabled={running}
                                    >
                                        {running
                                            ? "PROPAGANDO..."
                                            : "PROPAGAR ENTRADAS"}
                                    </button>
                                </div>

                                <p className="neural-propagation-note">
                                    Selecione o neurônio destacado para
                                    explorar novamente seus parâmetros.
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <footer className="neural-controls">
                <div className="neural-depth">
                    <span>
                        {deep ? "VISÃO PROFUNDA" : macro
                            ? "VISÃO DA REDE"
                            : "VISÃO DO NEURÔNIO"}
                    </span>

                    <div className="neural-depth-bars">
                        {[0, 1, 2].map(index => (
                            <div key={index} className={index <= 2 - level ? "neural-depth-active" : ""} />
                        ))}
                    </div>
                </div>

                <div className="neural-zoom-controls">
                    <button
                        className="neural-action"
                        onClick={zoomOut}
                        disabled={level === 2}
                    >
                        <ZoomIcon out />
                        AFASTAR
                    </button>

                    <button
                        className="neural-action"
                        onClick={zoomIn}
                        disabled={level === 0}
                    >
                        <ZoomIcon />
                        APROXIMAR
                    </button>
                </div>
            </footer>
        </main>
    );
}

