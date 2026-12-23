import { useEffect, useState } from "react";
import { motion } from "motion/react";

import {
    initialParameters,
    evaluate,
    train,
    createTrainingStep
} from "./learningMath";

import type {
    TrainingParameters,
    TrainingStep
} from "./learningMath";

import "./Learning.css";

type Mode = "training" | "inference";

const format = (value: number, digits = 2) =>
    value.toFixed(digits).replace(".", ",");

function LossChart({
    history
}: {
    history: TrainingStep[];
}) {
    const width = 760;
    const height = 126;

    const left = 62;
    const right = 24;
    const top = 14;
    const bottom = 28;

    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;

    const maximum = Math.max(
        0.5,
        ...history.map(step => step.loss)
    );

    const iterations = Math.max(
        10,
        history[history.length - 1].iteration
    );

    const points = history.map(step => ({
        x: left + step.iteration / iterations * plotWidth,
        y: top + (1 - step.loss / maximum) * plotHeight
    }));

    const line = points
        .map((point, index) =>
            `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
        )
        .join(" ");

    const last = points[points.length - 1];

    const area = `${line} L ${last.x} ${height - bottom} L ${left} ${height - bottom} Z`;

    return (
        <div className="learning-chart">
            <div className="learning-chart-header">
                <span>EVOLUÇÃO DA PERDA</span>
                <strong>
                    {format(history[history.length - 1].loss, 4)}
                </strong>
            </div>

            <svg viewBox={`0 0 ${width} ${height}`}>
                <defs>
                    <linearGradient
                        id="learning-loss-gradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop
                            offset="0%"
                            stopColor="#FF757B"
                            stopOpacity="0.22"
                        />

                        <stop
                            offset="100%"
                            stopColor="#FF757B"
                            stopOpacity="0"
                        />
                    </linearGradient>
                </defs>

                {[0, 0.25, 0.5, 0.75, 1].map(value => {
                    const y = top + value * plotHeight;

                    return (
                        <g key={value}>
                            <line
                                x1={left}
                                y1={y}
                                x2={width - right}
                                y2={y}
                                stroke="rgba(168,191,205,0.24)"
                                strokeDasharray="4 5"
                            />

                            <text
                                x={left - 10}
                                y={y + 4}
                                textAnchor="end"
                                className="learning-chart-label"
                            >
                                {format(maximum * (1 - value))}
                            </text>
                        </g>
                    );
                })}

                {[0, 0.25, 0.5, 0.75, 1].map(value => {
                    const x = left + value * plotWidth;

                    return (
                        <g key={value}>
                            <line
                                x1={x}
                                y1={top}
                                x2={x}
                                y2={height - bottom}
                                stroke="rgba(168,191,205,0.16)"
                            />

                            <text
                                x={x}
                                y={height - 7}
                                textAnchor="middle"
                                className="learning-chart-label"
                            >
                                {Math.round(iterations * value)}
                            </text>
                        </g>
                    );
                })}

                <path
                    d={area}
                    fill="url(#learning-loss-gradient)"
                />

                <motion.path
                    d={line}
                    fill="none"
                    stroke="#FF757B"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                <motion.circle
                    cx={last.x}
                    cy={last.y}
                    r="4"
                    fill="#FF757B"
                    stroke="#091523"
                    strokeWidth="2"
                />
            </svg>
        </div>
    );
}

export default function Learning() {
    const [parameters, setParameters] =
        useState<TrainingParameters>({
            ...initialParameters
        });

    const [history, setHistory] = useState<TrainingStep[]>([
        createTrainingStep(initialParameters, 0)
    ]);

    const [mode, setMode] = useState<Mode>("training");

    const [running, setRunning] = useState(false);

    const [phase, setPhase] = useState(-1);

    const [iteration, setIteration] = useState(0);

    const [inferenceInput, setInferenceInput] = useState(0.5);

    const [previousWeight, setPreviousWeight] =
        useState(initialParameters.weight);

    const result = evaluate(parameters);

    const displayedInput =
        mode === "training"
            ? parameters.input
            : inferenceInput;

    const displayedPrediction =
        displayedInput * parameters.weight + parameters.bias;

    const busy = phase !== -1;

    function startStep() {
        if (busy || mode !== "training") return;

        setPhase(0);
    }

    useEffect(() => {
        if (phase === -1) return;

        const timer = window.setTimeout(() => {
            if (phase < 2) {
                setPhase(phase + 1);
                return;
            }

            const next = train(parameters);
            const nextIteration = iteration + 1;

            setPreviousWeight(parameters.weight);
            setParameters(next);
            setIteration(nextIteration);

            setHistory(current => [
                ...current,
                createTrainingStep(next, nextIteration)
            ]);

            setPhase(-1);
        }, 300);

        return () => window.clearTimeout(timer);
    }, [phase, parameters, iteration]);

    useEffect(() => {
        if (
            !running ||
            busy ||
            mode !== "training"
        ) return;

        if (
            result.loss < 0.000001 ||
            iteration >= 300
        ) {
            setRunning(false);
            return;
        }

        const timer = window.setTimeout(() => {
            setPhase(0);
        }, 180);

        return () => window.clearTimeout(timer);
    }, [
        running,
        busy,
        mode,
        result.loss,
        iteration
    ]);

    function reset() {
        setRunning(false);
        setPhase(-1);
        setIteration(0);
        setMode("training");
        setInferenceInput(initialParameters.input);
        setPreviousWeight(initialParameters.weight);

        setParameters({
            ...initialParameters
        });

        setHistory([
            createTrainingStep(initialParameters, 0)
        ]);
    }

    function changeMode(nextMode: Mode) {
        if (busy) return;

        setRunning(false);
        setMode(nextMode);
    }

    const phases = [
        "Previsão",
        "Cálculo da perda",
        "Ajuste do peso"
    ];

    return (
        <main className="learning-page">
            <header className="learning-heading">
                <span className="learning-eyebrow">
                    APRENDIZADO DE MÁQUINA
                </span>

                <h1>
                    Como uma máquina <em>aprende?</em>
                </h1>
            </header>

            <div className="learning-content">
                <section className="learning-theory">
                    <div className="learning-topic">
                        <h2>Predição</h2>

                        <p>
                            O modelo utiliza suas entradas e
                            parâmetros para produzir uma previsão.
                        </p>
                    </div>

                    <div className="learning-topic">
                        <h2>Função de perda</h2>

                        <p>
                            Quantifica a diferença entre o resultado
                            previsto e o resultado esperado.
                        </p>
                    </div>

                    <div className="learning-topic">
                        <h2>Gradiente descendente</h2>

                        <p>
                            Ajusta os parâmetros na direção que
                            reduz a função de perda.
                        </p>
                    </div>

                    <div className="learning-topic">
                        <h2>Treinamento e inferência</h2>

                        <p>
                            No treinamento, os parâmetros são
                            ajustados. Na inferência, são utilizados
                            para realizar novas previsões.
                        </p>
                    </div>

                    <div className="learning-formula">
                        <span>ATUALIZAÇÃO DO PESO</span>

                        <strong>
                            w<sub>novo</sub> = w − η × ∂L/∂w
                        </strong>

                        <p>
                            η representa a taxa de aprendizado.
                        </p>
                    </div>
                </section>

                <section className="learning-experiment">
                    <div className="learning-mode">
                        <button
                            className={
                                mode === "training"
                                    ? "active"
                                    : ""
                            }
                            disabled={busy}
                            onClick={() => changeMode("training")}
                        >
                            Treinamento
                        </button>

                        <button
                            className={
                                mode === "inference"
                                    ? "active"
                                    : ""
                            }
                            disabled={busy}
                            onClick={() => changeMode("inference")}
                        >
                            Inferência
                        </button>
                    </div>

                    <div className="learning-diagram">
                        <svg viewBox="0 0 760 132">
                            <motion.path
                                d="M122 46 H339"
                                stroke={
                                    phase === 0
                                        ? "#4DE3E4"
                                        : "#5388FB"
                                }
                                strokeWidth={
                                    2 + Math.abs(parameters.weight)
                                }
                                fill="none"
                            />

                            <motion.path
                                d="M421 46 H638"
                                stroke="#4DE3E4"
                                strokeWidth="2"
                                fill="none"
                            />

                            {phase === 0 && (
                                <>
                                    <motion.circle
                                        r="5"
                                        cy="46"
                                        fill="#4DE3E4"
                                        initial={{ cx: 122 }}
                                        animate={{ cx: 339 }}
                                        transition={{
                                            duration: 0.14
                                        }}
                                    />

                                    <motion.circle
                                        r="5"
                                        cy="46"
                                        fill="#4DE3E4"
                                        initial={{ cx: 421 }}
                                        animate={{ cx: 638 }}
                                        transition={{
                                            duration: 0.14,
                                            delay: 0.14
                                        }}
                                    />
                                </>
                            )}

                            <circle
                                cx="86"
                                cy="46"
                                r="36"
                                fill="#132B3D"
                                stroke="#5388FB"
                                strokeWidth="1.5"
                            />

                            <motion.circle
                                cx="380"
                                cy="46"
                                r="41"
                                fill="#132B3D"
                                stroke={
                                    phase === 2
                                        ? "#FFD174"
                                        : "#4DE3E4"
                                }
                                strokeWidth="2"
                                animate={{
                                    scale: phase === 2 ? 1.08 : 1
                                }}
                            />

                            <motion.circle
                                cx="674"
                                cy="46"
                                r="36"
                                fill="#132B3D"
                                stroke={
                                    phase === 1
                                        ? "#FF757B"
                                        : "#4DE3E4"
                                }
                                strokeWidth="1.5"
                            />

                            <text
                                x="86"
                                y="53"
                                className="learning-node-value"
                            >
                                {format(displayedInput)}
                            </text>

                            <text
                                x="380"
                                y="43"
                                className="learning-node-sigma"
                            >
                                Σ
                            </text>

                            <text
                                x="380"
                                y="65"
                                className="learning-node-small"
                            >
                                b = {format(parameters.bias)}
                            </text>

                            <text
                                x="674"
                                y="53"
                                className="learning-node-value"
                            >
                                {format(displayedPrediction, 3)}
                            </text>

                            <text
                                x="230"
                                y="31"
                                className="learning-weight-value"
                                fill={
                                    phase === 2
                                        ? "#FFD174"
                                        : "#5DE1A2"
                                }
                            >
                                w = {format(parameters.weight, 3)}
                            </text>

                            <text
                                x="86"
                                y="105"
                                className="learning-node-label"
                            >
                                ENTRADA
                            </text>

                            <text
                                x="380"
                                y="105"
                                className="learning-node-label"
                            >
                                NEURÔNIO
                            </text>

                            <text
                                x="674"
                                y="105"
                                className="learning-node-label"
                            >
                                PREVISÃO
                            </text>

                            {mode === "training" && (
                                <text
                                    x="674"
                                    y="125"
                                    className="learning-target"
                                >
                                    Alvo: {format(parameters.target)}
                                </text>
                            )}
                        </svg>
                    </div>

                    {mode === "training" ? (
                        <>
                            <div className="learning-metrics">
                                <div className="learning-metric">
                                    <span>PREVISÃO</span>

                                    <strong>
                                        {format(result.prediction, 4)}
                                    </strong>
                                </div>

                                <div className="learning-metric loss">
                                    <span>PERDA</span>

                                    <strong>
                                        {format(result.loss, 4)}
                                    </strong>
                                </div>

                                <div className="learning-metric">
                                    <span>ITERAÇÕES</span>

                                    <strong>{iteration}</strong>
                                </div>
                            </div>

                            <LossChart history={history} />

                            <div className="learning-cycle">
                                {phases.map((label, index) => (
                                    <div
                                        key={label}
                                        className={
                                            phase === index
                                                ? "active"
                                                : ""
                                        }
                                    >
                                        <span>0{index + 1}</span>
                                        {label}
                                    </div>
                                ))}
                            </div>

                            <div className="learning-rate">
                                <div>
                                    <span>
                                        TAXA DE APRENDIZADO
                                    </span>

                                    <strong>
                                        {format(parameters.learningRate)}
                                    </strong>
                                </div>

                                <input
                                    type="range"
                                    min="0.01"
                                    max="1"
                                    step="0.01"
                                    value={parameters.learningRate}
                                    disabled={busy || running}
                                    aria-label="Taxa de aprendizado"
                                    onChange={event =>
                                        setParameters(current => ({
                                            ...current,
                                            learningRate: Number(
                                                event.target.value
                                            )
                                        }))
                                    }
                                />

                                <div className="learning-range-labels">
                                    <span>0,01</span>
                                    <span>1,00</span>
                                </div>
                            </div>

                            <div className="learning-weight-update">
                                <span>ÚLTIMO AJUSTE</span>

                                <strong>
                                    {format(previousWeight, 4)}
                                </strong>

                                <span>→</span>

                                <strong>
                                    {format(parameters.weight, 4)}
                                </strong>
                            </div>

                            <div className="learning-actions">
                                <button
                                    className="learning-primary"
                                    disabled={busy || running}
                                    onClick={startStep}
                                >
                                    Treinar uma vez
                                </button>

                                <button
                                    className={
                                        running
                                            ? "learning-stop"
                                            : ""
                                    }
                                    onClick={() =>
                                        setRunning(current => !current)
                                    }
                                >
                                    {running
                                        ? "Pausar treinamento"
                                        : "Treinamento contínuo"}
                                </button>

                                <button onClick={reset}>
                                    Restaurar
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="learning-inference">
                            <div className="learning-inference-status">
                                <span />

                                PARÂMETROS CONGELADOS
                            </div>

                            <h2>Utilizando o modelo.</h2>

                            <p>
                                Altere a entrada para realizar novas
                                previsões sem modificar os parâmetros
                                aprendidos.
                            </p>

                            <div className="learning-inference-values">
                                <div>
                                    <span>PESO</span>

                                    <strong>
                                        {format(parameters.weight, 4)}
                                    </strong>
                                </div>

                                <div>
                                    <span>VIÉS</span>

                                    <strong>
                                        {format(parameters.bias)}
                                    </strong>
                                </div>
                            </div>

                            <div className="learning-rate">
                                <div>
                                    <span>VALOR DA ENTRADA</span>

                                    <strong>
                                        {format(inferenceInput)}
                                    </strong>
                                </div>

                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.01"
                                    value={inferenceInput}
                                    aria-label="Entrada de inferência"
                                    onChange={event =>
                                        setInferenceInput(
                                            Number(event.target.value)
                                        )
                                    }
                                />

                                <div className="learning-range-labels">
                                    <span>0,00</span>
                                    <span>1,00</span>
                                </div>
                            </div>

                            <div className="learning-inference-result">
                                <span>RESULTADO DA INFERÊNCIA</span>

                                <strong>
                                    {format(displayedPrediction, 4)}
                                </strong>

                                <p>
                                    ŷ = {format(inferenceInput)} ×{" "}
                                    {format(parameters.weight, 4)} +{" "}
                                    {format(parameters.bias)}
                                </p>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}