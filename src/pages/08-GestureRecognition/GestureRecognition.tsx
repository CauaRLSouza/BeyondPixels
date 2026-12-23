import { useCallback, useEffect, useRef, useState } from "react";
import {
    FilesetResolver,
    GestureRecognizer,
    ObjectDetector,
    PoseLandmarker
} from "@mediapipe/tasks-vision";
import type {
    GestureRecognizerResult,
    ObjectDetectorResult,
    PoseLandmarkerResult
} from "@mediapipe/tasks-vision";

import { useCamera } from "../../core/CameraContext";
import "./GestureRecognition.css";

const root = `${import.meta.env.BASE_URL}mediapipe/`;

const stages = [
    {
        label: "Imagem original",
        title: "Captura da imagem",
        description: "A câmera transforma a luz em quadros de pixels. Neste estado, ainda não existe uma interpretação do conteúdo."
    },
    {
        label: "Detecção",
        title: "Detecção de pessoas",
        description: "O modelo localiza pessoas no quadro e associa cada detecção à classe Pessoa, com uma pontuação de confiança."
    },
    {
        label: "Landmarks",
        title: "Pontos de referência",
        description: "Modelos estimam as posições de pontos anatômicos do corpo e das mãos, representando-os por coordenadas."
    },
    {
        label: "Estrutura",
        title: "Representação estrutural",
        description: "A imagem original é ocultada. Restam as posições e conexões estimadas, que representam a postura e a configuração das mãos."
    },
    {
        label: "Interpretação",
        title: "Reconhecimento gestual",
        description: "Um classificador interpreta a configuração da mão e associa os pontos a uma categoria de gesto."
    }
];

const gestureNames: Record<string, string> = {
    Closed_Fist: "Punho fechado",
    Open_Palm: "Palma aberta",
    Pointing_Up: "Indicador levantado",
    Thumb_Down: "Polegar para baixo",
    Thumb_Up: "Polegar para cima",
    Victory: "Sinal de V",
    ILoveYou: "Eu te amo"
};

type Point = {
    x: number;
    y: number;
    visibility?: number;
};

type Connection = readonly [number, number];

const poseConnections: Connection[] = [
    [0, 1], [1, 2], [2, 3], [3, 7],
    [0, 4], [4, 5], [5, 6], [6, 8],
    [9, 10], [11, 12], [11, 13], [13, 15],
    [15, 17], [15, 19], [15, 21], [17, 19],
    [12, 14], [14, 16], [16, 18], [16, 20],
    [16, 22], [18, 20], [11, 23], [12, 24],
    [23, 24], [23, 25], [25, 27], [27, 29],
    [29, 31], [27, 31], [24, 26], [26, 28],
    [28, 30], [30, 32], [28, 32]
];

const handConnections: Connection[] = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [17, 18], [18, 19], [19, 20],
    [0, 17]
];

type Reading = {
    people: number;
    poses: number;
    hands: number;
    gestures: { name: string; score: number | null }[];
};

const emptyReading = (): Reading => ({
    people: 0,
    poses: 0,
    hands: 0,
    gestures: []
});

function drawSkeleton(
    ctx: CanvasRenderingContext2D,
    points: Point[],
    connections: Connection[],
    color: string,
    width: number,
    height: number,
    body: boolean
) {
    const visible = (p: Point | undefined) =>
        !!p &&
        Number.isFinite(p.x) &&
        Number.isFinite(p.y) &&
        (!body || (p.visibility ?? 1) >= 0.5);

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(2, width / 300);

    for (const [start, end] of connections) {
        const a = points[start];
        const b = points[end];

        if (!a || !b || !visible(a) || !visible(b)) continue;

        ctx.beginPath();
        ctx.moveTo((1 - a.x) * width, a.y * height);
        ctx.lineTo((1 - b.x) * width, b.y * height);
        ctx.stroke();
    }

    for (const point of points) {
        if (!visible(point)) continue;

        ctx.beginPath();
        ctx.arc(
            (1 - point.x) * width,
            point.y * height,
            Math.max(2.5, width / 190),
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
}

function drawDetections(
    ctx: CanvasRenderingContext2D,
    result: ObjectDetectorResult | null,
    width: number,
    height: number
) {
    if (!result) return;

    const fontSize = Math.max(18, Math.round(width / 32));
    ctx.font = `600 ${fontSize}px sans-serif`;
    ctx.lineWidth = Math.max(2.5, width / 230);

    for (const detection of result.detections) {
        const box = detection.boundingBox;
        const prediction = detection.categories[0];

        if (!box || !prediction || prediction.categoryName !== "person") continue;

        const x = Math.max(0, width - box.originX - box.width);
        const y = Math.max(0, box.originY);
        const w = Math.min(box.width, width - x);
        const h = Math.min(box.height, height - y);

        if (w <= 0 || h <= 0) continue;

        const label = `Pessoa ${Math.round(prediction.score * 100)}%`;
        const labelWidth = ctx.measureText(label).width + 16;
        const labelHeight = fontSize + 10;
        const labelX = Math.max(0, Math.min(x, width - labelWidth));
        const labelY = Math.max(0, y - labelHeight);

        ctx.strokeStyle = "#4DE3E4";
        ctx.strokeRect(x, y, w, h);

        ctx.fillStyle = "#091523";
        ctx.fillRect(labelX, labelY, labelWidth, labelHeight);
        ctx.fillStyle = "#4DE3E4";
        ctx.fillText(label, labelX + 8, labelY + fontSize + 2);
    }
}

function drawBackground(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
) {
    ctx.fillStyle = "#091523";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(77, 227, 228, 0.065)";
    ctx.lineWidth = 1;

    for (let x = 0; x < width; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }

    for (let y = 0; y < height; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }
}

export default function GestureRecognition() {
    const { videoRef, cameraReady, cameraError, retryCamera } = useCamera();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const stageRef = useRef(0);

    const [stage, setStage] = useState(0);
    const [detectorReady, setDetectorReady] = useState(false);
    const [poseReady, setPoseReady] = useState(false);
    const [gestureReady, setGestureReady] = useState(false);
    const [error, setError] = useState("");
    const [reading, setReading] = useState<Reading>(emptyReading);

    const selectStage = useCallback((index: number) => {
        if (index < 0 || index >= stages.length) return;

        stageRef.current = index;
        setStage(index);
        setReading(emptyReading());
    }, []);

    useEffect(() => {
        function handleKey(event: KeyboardEvent) {
            if (
                event.ctrlKey ||
                event.altKey ||
                event.metaKey ||
                event.repeat ||
                (event.target instanceof HTMLElement &&
                    (event.target.isContentEditable ||
                        ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)))
            ) return;

            if (/^[1-5]$/.test(event.key)) {
                event.preventDefault();
                selectStage(Number(event.key) - 1);
            }
        }

        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [selectStage]);

    useEffect(() => {
        if (!cameraReady) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");

        if (!video || !canvas || !ctx) return;

        let disposed = false;
        let frame = 0;
        let detector: ObjectDetector | null = null;
        let pose: PoseLandmarker | null = null;
        let recognizer: GestureRecognizer | null = null;
        let detections: ObjectDetectorResult | null = null;
        let poses: PoseLandmarkerResult | null = null;
        let gestures: GestureRecognizerResult | null = null;
        let lastVideoTime = -1;
        let lastInference = -Infinity;
        let previousStage = -1;
        let inferenceFailed = false;

        setError("");
        setDetectorReady(false);
        setPoseReady(false);
        setGestureReady(false);
        setReading(emptyReading());

        async function loadModels() {
            try {
                const vision = await FilesetResolver.forVisionTasks(root + "wasm");
                if (disposed) return;

                const objectTask = await ObjectDetector.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: root + "models/efficientdet_lite0.tflite",
                        delegate: "CPU"
                    },
                    runningMode: "VIDEO",
                    scoreThreshold: 0.5,
                    categoryAllowlist: ["person"],
                    maxResults: 4
                });

                if (disposed) {
                    objectTask.close();
                    return;
                }

                detector = objectTask;
                setDetectorReady(true);

                const poseTask = await PoseLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: root + "models/pose_landmarker_lite.task",
                        delegate: "CPU"
                    },
                    runningMode: "VIDEO",
                    numPoses: 2,
                    minPoseDetectionConfidence: 0.5,
                    minPosePresenceConfidence: 0.5,
                    minTrackingConfidence: 0.5,
                    outputSegmentationMasks: false
                });

                if (disposed) {
                    poseTask.close();
                    return;
                }

                pose = poseTask;
                setPoseReady(true);

                const gestureTask = await GestureRecognizer.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: root + "models/gesture_recognizer.task",
                        delegate: "CPU"
                    },
                    runningMode: "VIDEO",
                    numHands: 2,
                    minHandDetectionConfidence: 0.5,
                    minHandPresenceConfidence: 0.5,
                    minTrackingConfidence: 0.5
                });

                if (disposed) {
                    gestureTask.close();
                    return;
                }

                recognizer = gestureTask;
                setGestureReady(true);
            } catch (cause) {
                if (!disposed) {
                    console.error(cause);
                    setError("Falha ao carregar os modelos. Confira os arquivos em public/mediapipe e recarregue a página.");
                }
            }
        }

        function render(now: number) {
            if (disposed || !video || !canvas || !ctx) return;

            frame = requestAnimationFrame(render);

            if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;

            const width = video.videoWidth;
            const height = video.videoHeight;
            const currentStage = stageRef.current;

            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }

            if (currentStage !== previousStage) {
                previousStage = currentStage;
                detections = null;
                poses = null;
                gestures = null;
                lastVideoTime = -1;
                lastInference = -Infinity;
                inferenceFailed = false;
            }

            if (
                currentStage > 0 &&
                !inferenceFailed &&
                video.currentTime !== lastVideoTime &&
                now - lastInference >= 90
            ) {
                lastVideoTime = video.currentTime;
                lastInference = now;

                try {
                    if (currentStage === 1 && detector) {
                        detections = detector.detectForVideo(video, now);

                        setReading({
                            ...emptyReading(),
                            people: detections.detections.length
                        });
                    }

                    if (currentStage >= 2) {
                        if (pose) {
                            poses = pose.detectForVideo(video, now);
                        }

                        if (recognizer) {
                            gestures = recognizer.recognizeForVideo(video, now);
                        }

                        setReading({
                            people: 0,
                            poses: poses?.landmarks.length ?? 0,
                            hands: gestures?.landmarks.length ?? 0,
                            gestures: (gestures?.landmarks ?? []).map((_, index) => {
                                const category = gestures?.gestures[index]?.[0];
                                const name = category
                                    ? gestureNames[category.categoryName]
                                    : undefined;

                                if (!category || !name || category.score < 0.55) {
                                    return {
                                        name: "Não reconhecido",
                                        score: null
                                    };
                                }

                                return {
                                    name,
                                    score: category.score
                                };
                            })
                        });
                    }
                } catch (cause) {
                    console.error(cause);
                    inferenceFailed = true;
                    detections = null;
                    poses = null;
                    gestures = null;
                    setReading(emptyReading());
                    setError("Falha na inferência. Recarregue a página para tentar novamente.");
                }
            }

            if (currentStage <= 2) {
                ctx.save();
                ctx.translate(width, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(video, 0, 0, width, height);
                ctx.restore();
            } else {
                drawBackground(ctx, width, height);
            }

            if (currentStage === 1) {
                drawDetections(ctx, detections, width, height);
            }

            if (currentStage >= 2) {
                for (const [index, points] of (poses?.landmarks ?? []).entries()) {
                    drawSkeleton(
                        ctx,
                        points,
                        poseConnections,
                        index === 0 ? "#4DE3E4" : "#5388FB",
                        width,
                        height,
                        true
                    );
                }

                for (const points of gestures?.landmarks ?? []) {
                    drawSkeleton(
                        ctx,
                        points,
                        handConnections,
                        "#FFD174",
                        width,
                        height,
                        false
                    );
                }
            }
        }

        frame = requestAnimationFrame(render);
        void loadModels();

        return () => {
            disposed = true;
            cancelAnimationFrame(frame);
            detector?.close();
            pose?.close();
            recognizer?.close();
        };
    }, [cameraReady, videoRef]);

    const modelsReady = detectorReady && poseReady && gestureReady;

    const currentReady =
        stage === 0 ||
        (stage === 1 && detectorReady) ||
        (stage >= 2 && poseReady && gestureReady);

    return (
        <main className="gesture-page">
            <header className="gesture-heading">
                <span>VISÃO COMPUTACIONAL</span>
                <h1>O corpo como <em>interface.</em></h1>
            </header>

            <div className="gesture-content">
                <section className="gesture-theory">
                    <span className="gesture-stage-index">
                        ETAPA {String(stage + 1).padStart(2, "0")} / 05
                    </span>

                    <h2>{stages[stage].title}</h2>
                    <p>{stages[stage].description}</p>

                    {stage === 1 && (
                        <div className="gesture-reading">
                            <span>PESSOAS DETECTADAS</span>
                            <strong>{cameraReady && currentReady ? reading.people : "—"}</strong>
                        </div>
                    )}

                    {(stage === 2 || stage === 3) && (
                        <div className="gesture-readings">
                            <div className="gesture-reading">
                                <span>CORPOS</span>
                                <strong>{cameraReady && currentReady ? reading.poses : "—"}</strong>
                                <small>33 pontos por corpo</small>
                            </div>
                            <div className="gesture-reading">
                                <span>MÃOS</span>
                                <strong>{cameraReady && currentReady ? reading.hands : "—"}</strong>
                                <small>21 pontos por mão</small>
                            </div>
                        </div>
                    )}

                    {stage === 4 && (
                        <div className="gesture-results">
                            {reading.gestures.length === 0 ? (
                                <div className="gesture-result">
                                    <span>GESTO RECONHECIDO</span>
                                    <strong>{cameraReady && currentReady ? "Nenhuma mão detectada" : "Aguardando câmera e modelos"}</strong>
                                </div>
                            ) : (
                                reading.gestures.map((gesture, index) => (
                                    <div className="gesture-result" key={index}>
                                        <span>MÃO {index + 1}</span>
                                        <strong>{gesture.name}</strong>
                                        {gesture.score !== null && (
                                            <small>
                                                Confiança: {Math.round(gesture.score * 100)}%
                                            </small>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </section>

                <section className="gesture-demonstration">
                    <div className="gesture-camera-toolbar">
                        <div className="gesture-camera-status" role="status">
                            <span className={cameraReady ? "gesture-live" : ""} />
                            {cameraReady ? "Câmera ao vivo" : "Câmera inativa"}
                        </div>
                        {cameraError && <button onClick={retryCamera}>Tentar novamente</button>}
                    </div>

                    <div className="gesture-camera">
                        <canvas
                            ref={canvasRef}
                            width={640}
                            height={480}
                            aria-label="Demonstração de visão computacional"
                            className={!cameraReady ? "gesture-hidden" : ""}
                        />

                        {!cameraReady && (
                            <div className="gesture-camera-placeholder">
                                <div className="gesture-camera-icon" />
                                <strong>
                                    {cameraError ? "Câmera indisponível" : "Conectando à câmera..."}
                                </strong>
                                <span>
                                    {cameraError || "Aguarde a autorização do navegador."}
                                </span>
                            </div>
                        )}

                        {cameraReady && !currentReady && !error && (
                            <div className="gesture-loading">
                                Carregando modelos...
                            </div>
                        )}
                    </div>

                    <div className="gesture-camera-footer">
                        <span>
                            {error
                                ? "Verifique a demonstração"
                                : modelsReady
                                    ? "Modelos prontos"
                                    : cameraReady
                                        ? "Inicializando modelos..."
                                        : "Processamento local"}
                        </span>
                        {stage >= 2 && (
                            <div className="gesture-legend">
                                <span><i className="gesture-body-dot" />Corpo</span>
                                <span><i className="gesture-hand-dot" />Mãos</span>
                            </div>
                        )}
                    </div>

                    {error && (
                        <p className="gesture-error" role="alert">{error}</p>
                    )}
                </section>
            </div>

            <nav className="gesture-stages" aria-label="Etapas da demonstração">
                {stages.map((item, index) => (
                    <button
                        key={item.label}
                        className={stage === index ? "gesture-stage-active" : ""}
                        aria-pressed={stage === index}
                        onClick={() => selectStage(index)}
                    >
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        {item.label}
                    </button>
                ))}
            </nav>
        </main>
    );
}
