import {
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import type {
    PointerEvent as ReactPointerEvent
} from "react";

import {
    AnimatePresence,
    motion,
    useIsPresent
} from "motion/react";

import { useExploration } from "../../hooks/useExploration";

import {
    applyFilter,
    clamp,
    createFallback,
    getNeighborhood,
    imageDataURL,
    loadSource
} from "./imageProcessing";

import type {
    Filter,
    PixelPosition
} from "./imageProcessing";

import "./Processing.css";

const ease = [0.22, 1, 0.36, 1] as const;

const filters: {
    id: Filter;
    label: string;
    description: string;
}[] = [
    {
        id: "original",
        label: "Original",
        description: "Imagem sem alterações."
    },
    {
        id: "grayscale",
        label: "Escala de cinza",
        description: "Converte os canais RGB em uma intensidade de cinza."
    },
    {
        id: "blur",
        label: "Suavização",
        description: "Reduz variações locais de intensidade utilizando a média da vizinhança."
    },
    {
        id: "edges",
        label: "Detecção de bordas",
        description: "Destaca mudanças de intensidade utilizando o operador Sobel."
    }
];

const theory = [
    [
        {
            title: "Pré-processamento",
            description:
                "Transforma a imagem para facilitar sua análise computacional."
        },
        {
            title: "Filtros",
            description:
                "Modificam os valores dos pixels para destacar ou reduzir características."
        },
        {
            title: "Extração de informações",
            description:
                "Evidencia estruturas, contornos e padrões relevantes."
        }
    ],
    [
        {
            title: "Kernel",
            description:
                "Pequena matriz de coeficientes utilizada em operações locais sobre a imagem."
        },
        {
            title: "Vizinhança",
            description:
                "O novo valor de um pixel pode depender dos pixels ao seu redor."
        },
        {
            title: "Filtro de média",
            description:
                "Calcula a média dos valores da região para suavizar variações de intensidade."
        }
    ]
];

function ZoomIcon({
    out = false
}: {
    out?: boolean;
}) {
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

function Theory({
    level
}: {
    level: number;
}) {
    return (
        <motion.div
            className="processing-theory"
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.3, ease }}
        >
            {theory[level].map((topic, index) => (
                <motion.article
                    className="processing-topic"
                    key={topic.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.4,
                        delay: index * 0.08
                    }}
                >
                    <span className="processing-topic-marker" />

                    <div>
                        <h2>{topic.title}</h2>
                        <p>{topic.description}</p>
                    </div>
                </motion.article>
            ))}
        </motion.div>
    );
}

function KernelMatrix({
    values,
    onChange
}: {
    values: number[];
    onChange: (index: number, value: number) => void;
}) {
    return (
        <div className="processing-matrix">
            {values.map((value, index) => (
                <input
                    key={index}
                    type="number"
                    min={0}
                    max={255}
                    value={value}
                    aria-label={`Pixel ${index + 1}`}
                    className={
                        index === 4
                            ? "processing-matrix-center"
                            : ""
                    }
                    style={{
                        backgroundColor:
                            `rgb(${value},${value},${value})`,
                        color:
                            value > 135
                                ? "#091523"
                                : "#F1F7FA"
                    }}
                    onChange={event =>
                        onChange(
                            index,
                            clamp(
                                Number(event.target.value),
                                0,
                                255
                            )
                        )
                    }
                />
            ))}
        </div>
    );
}

export default function Processing() {
    const isPresent = useIsPresent();

    const [source, setSource] = useState<ImageData>(
        createFallback
    );

    const [filter, setFilter] =
        useState<Filter>("grayscale");

    const [radius, setRadius] = useState(3);

    const [threshold, setThreshold] = useState(65);

    const [divider, setDivider] = useState(50);

    const [selected, setSelected] =
        useState<PixelPosition>({
            x: 170,
            y: 170
        });

    const [editedValues, setEditedValues] =
        useState<number[] | null>(null);

    const [example, setExample] = useState(false);

    const [animating, setAnimating] = useState(false);

    const svgRef = useRef<SVGSVGElement>(null);

    const comparisonRef = useRef<HTMLDivElement>(null);

    const {
        level,
        zoomIn,
        zoomOut,
        canZoomIn,
        canZoomOut
    } = useExploration({
        maxLevel: 1,
        enabled: isPresent && !animating
    });

    useEffect(() => {
        let active = true;

        loadSource().then(image => {
            if (!active) return;

            setSource(image);

            setSelected({
                x: Math.round(image.width * 0.37),
                y: Math.round(image.height * 0.41)
            });

            setEditedValues(null);
        });

        return () => {
            active = false;
        };
    }, []);

    const originalURL = useMemo(
        () => imageDataURL(source),
        [source]
    );

    const processed = useMemo(
        () => applyFilter(
            source,
            filter,
            radius,
            threshold
        ),
        [source, filter, radius, threshold]
    );

    const processedURL = useMemo(
        () => imageDataURL(processed),
        [processed]
    );

    const neighborhood = useMemo(
        () => getNeighborhood(source, selected),
        [source, selected]
    );

    const values =
        editedValues ??
        (
            example
                ? [10, 10, 10, 10, 90, 10, 10, 10, 10]
                : neighborhood
        );

    const sum = values.reduce(
        (total, value) => total + value,
        0
    );

    const average = sum / 9;

    const rounded = Math.round(average);

    const regionSize = Math.min(
        36,
        source.width,
        source.height
    );

    const regionX = clamp(
        selected.x - Math.floor(regionSize / 2),
        0,
        source.width - regionSize
    );

    const regionY = clamp(
        selected.y - Math.floor(regionSize / 2),
        0,
        source.height - regionSize
    );

    const viewBox =
        level === 0
            ? `0 0 ${source.width} ${source.height}`
            : `${regionX} ${regionY} ${regionSize} ${regionSize}`;

    function selectPixel(
        event: ReactPointerEvent<SVGSVGElement>
    ) {
        if (
            animating ||
            !svgRef.current
        ) return;

        const svg = svgRef.current;

        const matrix = svg.getScreenCTM();

        if (!matrix) return;

        const point = svg.createSVGPoint();

        point.x = event.clientX;
        point.y = event.clientY;

        const transformed =
            point.matrixTransform(matrix.inverse());

        if (
            transformed.x < 0 ||
            transformed.y < 0 ||
            transformed.x >= source.width ||
            transformed.y >= source.height
        ) return;

        if (
            level === 1 &&
            (
                transformed.x < regionX ||
                transformed.y < regionY ||
                transformed.x >= regionX + regionSize ||
                transformed.y >= regionY + regionSize
            )
        ) return;

        setSelected({
            x: clamp(
                Math.floor(transformed.x),
                1,
                source.width - 2
            ),
            y: clamp(
                Math.floor(transformed.y),
                1,
                source.height - 2
            )
        });

        setExample(false);
        setEditedValues(null);
    }

    function updateDivider(
        event: ReactPointerEvent<HTMLDivElement>
    ) {
        const bounds =
            comparisonRef.current?.getBoundingClientRect();

        if (!bounds) return;

        setDivider(
            clamp(
                (
                    (event.clientX - bounds.left) /
                    bounds.width
                ) * 100,
                0,
                100
            )
        );
    }

    function changeValue(
        index: number,
        value: number
    ) {
        const next = [...values];

        next[index] = value;

        setEditedValues(next);
    }

    function changeExample(value: boolean) {
        setExample(value);
        setEditedValues(null);
    }

    function handleZoomIn() {
        if (!animating && canZoomIn) {
            zoomIn();
        }
    }

    function handleZoomOut() {
        if (!animating && canZoomOut) {
            zoomOut();
        }
    }

    return (
        <main
            className={
                `processing-screen processing-level-${level}`
            }
        >
            <header className="processing-heading">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={level}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease }}
                    >
                        <span className="processing-breadcrumb">
                            PROCESSAMENTO DE IMAGENS
                            {level === 1 && " / KERNEL"}
                        </span>

                        <h1>
                            {level === 0 ? (
                                <>
                                    Transformar para{" "}
                                    <span>interpretar.</span>
                                </>
                            ) : (
                                <>
                                    Transformações{" "}
                                    <span>pixel a pixel.</span>
                                </>
                            )}
                        </h1>
                    </motion.div>
                </AnimatePresence>
            </header>

            <div className="processing-body">
                <div className="processing-theory-container">
                    <AnimatePresence mode="wait">
                        <Theory
                            key={level}
                            level={level}
                        />
                    </AnimatePresence>

                    {level === 0 && (
                        <motion.div
                            className="processing-filter-description"
                            key={filter}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <span>FILTRO SELECIONADO</span>

                            <strong>
                                {
                                    filters.find(
                                        item => item.id === filter
                                    )?.label
                                }
                            </strong>

                            <p>
                                {
                                    filters.find(
                                        item => item.id === filter
                                    )?.description
                                }
                            </p>
                        </motion.div>
                    )}

                    {level === 1 && (
                        <div className="processing-kernel-formula">
                            <span>FILTRO DE MÉDIA 3 × 3</span>
                            <strong>1/9 × Σ pixels</strong>
                            <p>
                                Cada elemento possui o mesmo peso.
                            </p>
                        </div>
                    )}
                </div>

                <div className="processing-demonstration">
                    <div className="processing-demo-heading">
                        <span>
                            {level === 0
                                ? "COMPARAÇÃO DE IMAGENS"
                                : "VIZINHANÇA DO PIXEL"}
                        </span>

                        <strong>
                            {level === 0
                                ? `${source.width} × ${source.height}`
                                : `(${selected.x}, ${selected.y})`}
                        </strong>
                    </div>

                    <motion.div
                        className="processing-image-stage"
                        layout
                        transition={{
                            layout: {
                                duration: 0.65,
                                ease
                            }
                        }}
                    >
                        <div
                            className="processing-comparison"
                            ref={comparisonRef}
                            style={{
                                aspectRatio:
                                    level === 0
                                        ? `${source.width} / ${source.height}`
                                        : "1 / 1"
                            }}
                        >
                            <motion.svg
                                ref={svgRef}
                                viewBox={
                                    `0 0 ${source.width} ${source.height}`
                                }
                                initial={false}
                                animate={{ viewBox }}
                                transition={{
                                    duration: 0.8,
                                    ease
                                }}
                                onAnimationStart={() =>
                                    setAnimating(true)
                                }
                                onAnimationComplete={() =>
                                    setAnimating(false)
                                }
                                onPointerDown={selectPixel}
                                preserveAspectRatio="xMidYMid slice"
                                className="processing-image-svg"
                                data-interactive="true"
                            >
                                <defs>
                                    <clipPath id="processing-filter-clip">
                                        <rect
                                            x={
                                                source.width *
                                                divider / 100
                                            }
                                            y="0"
                                            width={
                                                source.width *
                                                (1 - divider / 100)
                                            }
                                            height={source.height}
                                        />
                                    </clipPath>
                                </defs>

                                <image
                                    href={originalURL}
                                    width={source.width}
                                    height={source.height}
                                    imageRendering="pixelated"
                                />

                                {level === 0 && (
                                    <image
                                        href={processedURL}
                                        width={source.width}
                                        height={source.height}
                                        clipPath="url(#processing-filter-clip)"
                                    />
                                )}

                                {level === 1 && (
                                    <g pointerEvents="none">
                                        {Array.from(
                                            { length: regionSize + 1 },
                                            (_, index) => (
                                                <line
                                                    key={`x-${index}`}
                                                    x1={regionX + index}
                                                    x2={regionX + index}
                                                    y1={regionY}
                                                    y2={regionY + regionSize}
                                                    stroke="#091523"
                                                    strokeOpacity="0.3"
                                                    strokeWidth="0.5"
                                                    vectorEffect="non-scaling-stroke"
                                                />
                                            )
                                        )}

                                        {Array.from(
                                            { length: regionSize + 1 },
                                            (_, index) => (
                                                <line
                                                    key={`y-${index}`}
                                                    x1={regionX}
                                                    x2={regionX + regionSize}
                                                    y1={regionY + index}
                                                    y2={regionY + index}
                                                    stroke="#091523"
                                                    strokeOpacity="0.3"
                                                    strokeWidth="0.5"
                                                    vectorEffect="non-scaling-stroke"
                                                />
                                            )
                                        )}

                                        <rect
                                            x={selected.x - 1}
                                            y={selected.y - 1}
                                            width="3"
                                            height="3"
                                            fill="#4DE3E4"
                                            fillOpacity="0.12"
                                            stroke="#4DE3E4"
                                            strokeWidth="2"
                                            vectorEffect="non-scaling-stroke"
                                        />

                                        <rect
                                            x={selected.x}
                                            y={selected.y}
                                            width="1"
                                            height="1"
                                            fill="none"
                                            stroke="#FFD174"
                                            strokeWidth="1.5"
                                            vectorEffect="non-scaling-stroke"
                                        />
                                    </g>
                                )}
                            </motion.svg>

                            {level === 0 && (
                                <>
                                    <span className="processing-original-label">
                                        ORIGINAL
                                    </span>

                                    <span className="processing-result-label">
                                        PROCESSADA
                                    </span>

                                    <div
                                        className="processing-divider"
                                        style={{
                                            left: `${divider}%`
                                        }}
                                        data-draggable="true"
                                        role="slider"
                                        tabIndex={0}
                                        aria-label="Comparação antes e depois"
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        aria-valuenow={Math.round(divider)}
                                        onPointerDown={event => {
                                            event.preventDefault();
                                            event.stopPropagation();

                                            event.currentTarget.setPointerCapture(
                                                event.pointerId
                                            );

                                            updateDivider(event);
                                        }}
                                        onPointerMove={event => {
                                            if (
                                                event.currentTarget.hasPointerCapture(
                                                    event.pointerId
                                                )
                                            ) {
                                                updateDivider(event);
                                            }
                                        }}
                                        onKeyDown={event => {
                                            if (event.key === "ArrowLeft") {
                                                event.preventDefault();

                                                setDivider(value =>
                                                    clamp(value - 5, 0, 100)
                                                );
                                            }

                                            if (event.key === "ArrowRight") {
                                                event.preventDefault();

                                                setDivider(value =>
                                                    clamp(value + 5, 0, 100)
                                                );
                                            }
                                        }}
                                    >
                                        <div className="processing-divider-handle">
                                            <svg viewBox="0 0 24 24" fill="none">
                                                <path
                                                    d="M9 7L4 12L9 17M15 7L20 12L15 17"
                                                    stroke="currentColor"
                                                    strokeWidth="1.5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </motion.div>

                    <AnimatePresence mode="wait">
                        {level === 0 ? (
                            <motion.div
                                key="filters"
                                className="processing-filter-controls"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <div className="processing-filter-buttons">
                                    {filters.map(item => (
                                        <button
                                            key={item.id}
                                            className={
                                                filter === item.id
                                                    ? "processing-filter-active"
                                                    : ""
                                            }
                                            onClick={() =>
                                                setFilter(item.id)
                                            }
                                        >
                                            {item.label}
                                        </button>
                                    ))}
                                </div>

                                <div className="processing-parameter">
                                    {filter === "blur" && (
                                        <>
                                            <div className="processing-parameter-label">
                                                <span>RAIO DE SUAVIZAÇÃO</span>

                                                <strong>
                                                    {radius * 2 + 1} × {radius * 2 + 1}
                                                </strong>
                                            </div>

                                            <input
                                                type="range"
                                                min={1}
                                                max={10}
                                                value={radius}
                                                aria-label="Raio de suavização"
                                                onChange={event =>
                                                    setRadius(
                                                        Number(event.target.value)
                                                    )
                                                }
                                            />
                                        </>
                                    )}

                                    {filter === "edges" && (
                                        <>
                                            <div className="processing-parameter-label">
                                                <span>LIMIAR DE INTENSIDADE</span>
                                                <strong>{threshold}</strong>
                                            </div>

                                            <input
                                                type="range"
                                                min={0}
                                                max={400}
                                                value={threshold}
                                                aria-label="Limiar de intensidade"
                                                onChange={event =>
                                                    setThreshold(
                                                        Number(event.target.value)
                                                    )
                                                }
                                            />
                                        </>
                                    )}

                                    {
                                        (
                                            filter === "original" ||
                                            filter === "grayscale"
                                        ) && (
                                            <p>
                                                Arraste a divisória para comparar
                                                as imagens ou selecione uma região
                                                para explorar.
                                            </p>
                                        )
                                    }
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="kernel"
                                className="processing-kernel-controls"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                            >
                                <div className="processing-example-buttons">
                                    <button
                                        className={
                                            !example
                                                ? "processing-filter-active"
                                                : ""
                                        }
                                        onClick={() =>
                                            changeExample(false)
                                        }
                                    >
                                        Pixels reais
                                    </button>

                                    <button
                                        className={
                                            example
                                                ? "processing-filter-active"
                                                : ""
                                        }
                                        onClick={() =>
                                            changeExample(true)
                                        }
                                    >
                                        Exemplo didático
                                    </button>
                                </div>

                                <div className="processing-kernel-operation">
                                    <div className="processing-matrix-group">
                                        <span>VIZINHANÇA</span>

                                        <KernelMatrix
                                            values={values}
                                            onChange={changeValue}
                                        />
                                    </div>

                                    <strong className="processing-operator">
                                        ×
                                    </strong>

                                    <div className="processing-matrix-group">
                                        <span>KERNEL</span>

                                        <div className="processing-matrix processing-weights">
                                            {Array.from(
                                                { length: 9 },
                                                (_, index) => (
                                                    <div key={index}>
                                                        1/9
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    </div>

                                    <strong className="processing-operator">
                                        →
                                    </strong>

                                    <div className="processing-matrix-group">
                                        <span>RESULTADO</span>

                                        <div
                                            className="processing-output-pixel"
                                            style={{
                                                backgroundColor:
                                                    `rgb(${rounded},${rounded},${rounded})`,
                                                color:
                                                    rounded > 135
                                                        ? "#091523"
                                                        : "#F1F7FA"
                                            }}
                                        >
                                            {rounded}
                                        </div>
                                    </div>
                                </div>

                                <div className="processing-calculation">
                                    <span>
                                        {sum} ÷ 9 =
                                    </span>

                                    <strong>
                                        {average.toLocaleString(
                                            "pt-BR",
                                            {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2
                                            }
                                        )}
                                    </strong>

                                    <button
                                        onClick={() =>
                                            setEditedValues(null)
                                        }
                                        disabled={editedValues === null}
                                    >
                                        Restaurar
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <footer className="processing-controls">
                <div className="processing-depth">
                    <span>
                        {level === 0 ? "01" : "02"} / 02
                    </span>

                    <div className="processing-depth-bars">
                        <div className="processing-depth-active" />

                        <div
                            className={
                                level === 1
                                    ? "processing-depth-active"
                                    : ""
                            }
                        />
                    </div>
                </div>

                <div className="processing-zoom-controls">
                    <button
                        className="processing-action"
                        onClick={handleZoomOut}
                        disabled={!canZoomOut || animating}
                    >
                        <ZoomIcon out />
                        AFASTAR
                    </button>

                    <button
                        className="processing-action"
                        onClick={handleZoomIn}
                        disabled={!canZoomIn || animating}
                    >
                        <ZoomIcon />
                        APROXIMAR
                    </button>
                </div>
            </footer>
        </main>
    );
}