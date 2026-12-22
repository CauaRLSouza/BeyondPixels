import {
    useMemo,
    useRef,
    useState
} from "react";

import type { MouseEvent } from "react";

import {
    AnimatePresence,
    motion,
    useIsPresent
} from "motion/react";

import { useExploration } from "../../hooks/useExploration";

import {
    IMAGE_WIDTH,
    IMAGE_HEIGHT,
    REGION_WIDTH,
    REGION_HEIGHT,
    createSourceImage,
    createImageURL,
    pixelIndex,
    getRegion,
    clamp,
    rgbString,
    rgbToHex
} from "./imageData";

import type {
    RGB,
    Point
} from "./imageData";

import "./Images.css";

const ease = [0.22, 1, 0.36, 1] as const;

const channels = [
    {
        key: "r",
        name: "Vermelho",
        letter: "R",
        color: "#FF757B",
        pure: "#FF0000"
    },
    {
        key: "g",
        name: "Verde",
        letter: "G",
        color: "#5DE1A2",
        pure: "#00FF00"
    },
    {
        key: "b",
        name: "Azul",
        letter: "B",
        color: "#5388FB",
        pure: "#0000FF"
    }
] as const;

const content = [
    {
        breadcrumb: "IMAGEM DIGITAL",
        title: "Uma imagem é uma",
        highlight: "matriz de números.",
        topics: [
            {
                title: "Representação digital",
                description:
                    "Uma imagem digital é formada por pequenas unidades chamadas pixels."
            },
            {
                title: "Resolução",
                description:
                    "Determina a quantidade de pixels distribuídos em linhas e colunas."
            },
            {
                title: "Informação visual",
                description:
                    "Cada pixel armazena valores numéricos que representam sua cor."
            }
        ]
    },
    {
        breadcrumb: "IMAGEM DIGITAL / PIXELS",
        title: "O pixel: a menor",
        highlight: "unidade da imagem.",
        topics: [
            {
                title: "Pixel — Picture Element",
                description:
                    "Unidade elementar que compõe uma imagem digital."
            },
            {
                title: "Coordenadas",
                description:
                    "Cada pixel ocupa uma posição (x, y) dentro da matriz."
            },
            {
                title: "Representação da cor",
                description:
                    "Em uma imagem RGB, cada pixel contém três valores numéricos."
            }
        ]
    },
    {
        breadcrumb: "IMAGEM DIGITAL / PIXELS / RGB",
        title: "Três canais,",
        highlight: "milhões de cores.",
        topics: [
            {
                title: "Modelo RGB",
                description:
                    "Combinação aditiva das intensidades de vermelho, verde e azul."
            },
            {
                title: "Profundidade de cor",
                description:
                    "Cada canal de 8 bits possui 256 valores possíveis, de 0 a 255."
            },
            {
                title: "Combinações possíveis",
                description:
                    "Três canais de 8 bits permitem representar 16.777.216 combinações de cores."
            }
        ]
    }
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
            className="images-theory"
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.3, ease }}
        >
            {content[level].topics.map((topic, index) => (
                <motion.article
                    className="images-topic"
                    key={topic.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.45,
                        delay: index * 0.09,
                        ease
                    }}
                >
                    <span className="images-topic-marker" />

                    <div>
                        <h2>{topic.title}</h2>
                        <p>{topic.description}</p>
                    </div>
                </motion.article>
            ))}

            <motion.div
                className="images-theory-formula"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
            >
                {level === 0 && (
                    <>
                        <span>EXEMPLO — FULL HD</span>

                        <strong>
                            1920 × 1080
                        </strong>

                        <p>2.073.600 pixels</p>
                    </>
                )}

                {level === 1 && (
                    <>
                        <span>ESTRUTURA DE UMA IMAGEM RGB</span>

                        <strong>
                            H × W × 3
                        </strong>

                        <p>Altura × largura × canais</p>
                    </>
                )}

                {level === 2 && (
                    <>
                        <span>24 BITS POR PIXEL</span>

                        <strong>
                            256³ = 16.777.216
                        </strong>

                        <p>Combinações RGB</p>
                    </>
                )}
            </motion.div>
        </motion.div>
    );
}

function RGBControls({
    color,
    original,
    onChange,
    onRestore
}: {
    color: RGB;
    original: RGB;
    onChange: (color: RGB) => void;
    onRestore: () => void;
}) {
    return (
        <motion.div
            className="images-rgb-controls"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3, ease }}
        >
            <div className="images-rgb-sliders">
                {channels.map(channel => (
                    <div
                        className="images-channel"
                        key={channel.key}
                    >
                        <div className="images-channel-heading">
                            <span
                                className="images-channel-letter"
                                style={{
                                    color: channel.color
                                }}
                            >
                                {channel.letter}
                            </span>

                            <span className="images-channel-name">
                                {channel.name}
                            </span>

                            <strong
                                style={{
                                    color: channel.color
                                }}
                            >
                                {color[channel.key]}
                            </strong>
                        </div>

                        <input
                            type="range"
                            min="0"
                            max="255"
                            value={color[channel.key]}
                            onChange={event =>
                                onChange({
                                    ...color,
                                    [channel.key]:
                                        Number(event.target.value)
                                })
                            }
                            style={{
                                background:
                                    `linear-gradient(
                                        90deg,
                                        #000000,
                                        ${channel.pure}
                                    )`
                            }}
                            aria-label={channel.name}
                        />

                        <div className="images-channel-scale">
                            <span>0</span>
                            <span>255</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="images-rgb-summary">
                <div
                    className="images-original-swatch"
                    style={{
                        backgroundColor: rgbString(original)
                    }}
                />

                <div className="images-rgb-summary-text">
                    <strong>
                        RGB ({color.r}, {color.g}, {color.b})
                    </strong>

                    <span>{rgbToHex(color)}</span>
                </div>

                <button
                    className="images-text-button"
                    onClick={onRestore}
                >
                    Restaurar pixel
                </button>
            </div>
        </motion.div>
    );
}

export default function Images() {
    const original = useMemo(
        () => createSourceImage(),
        []
    );

    const [pixels, setPixels] = useState<RGB[]>(
        () => original.map(pixel => ({ ...pixel }))
    );

    const [selected, setSelected] = useState<Point>({
        x: 126,
        y: 21
    });

    const [region, setRegion] = useState<Point>(
        () => getRegion({
            x: 126,
            y: 21
        })
    );

    const [animating, setAnimating] = useState(false);

    const svgRef = useRef<SVGSVGElement>(null);

    const isPresent = useIsPresent();

    const {
        level,
        zoomIn,
        zoomOut,
        canZoomIn,
        canZoomOut
    } = useExploration({
        maxLevel: 2,
        enabled: isPresent && !animating
    });

    const imageURL = useMemo(
        () => createImageURL(pixels),
        [pixels]
    );

    const index = pixelIndex(selected);

    const color = pixels[index];

    const originalColor = original[index];

    const modifiedCount = useMemo(
        () => pixels.reduce(
            (total, pixel, index) => {
                const base = original[index];

                return total + (
                    pixel.r !== base.r ||
                    pixel.g !== base.g ||
                    pixel.b !== base.b
                        ? 1
                        : 0
                );
            },
            0
        ),
        [pixels, original]
    );

    const viewBox =
        level === 0
            ? `0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}`
            : level === 1
                ? `${region.x} ${region.y} ${REGION_WIDTH} ${REGION_HEIGHT}`
                : `${selected.x} ${selected.y} 1 1`;

    function selectFromImage(
        event: MouseEvent<SVGSVGElement>
    ) {
        if (
            level === 2 ||
            animating ||
            !svgRef.current
        ) {
            return;
        }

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
            transformed.x >= IMAGE_WIDTH ||
            transformed.y >= IMAGE_HEIGHT
        ) {
            return;
        }

        const next = {
            x: clamp(
                Math.floor(transformed.x),
                0,
                IMAGE_WIDTH - 1
            ),
            y: clamp(
                Math.floor(transformed.y),
                0,
                IMAGE_HEIGHT - 1
            )
        };

        if (
            level === 1 &&
            (
                next.x < region.x ||
                next.y < region.y ||
                next.x >= region.x + REGION_WIDTH ||
                next.y >= region.y + REGION_HEIGHT
            )
        ) {
            return;
        }

        setSelected(next);

        if (level === 0) {
            setRegion(getRegion(next));
        }
    }

    function updatePixel(next: RGB) {
        setPixels(current => {
            const updated = [...current];

            updated[index] = next;

            return updated;
        });
    }

    function restorePixel() {
        updatePixel({ ...originalColor });
    }

    function restoreImage() {
        setPixels(
            original.map(pixel => ({ ...pixel }))
        );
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
        <main className={`images-screen images-level-${level}`}>
            <header className="images-heading">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={level}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{
                            duration: 0.22,
                            ease
                        }}
                    >
                        <span className="images-breadcrumb">
                            {content[level].breadcrumb}
                        </span>

                        <h1>
                            {content[level].title}{" "}
                            <span>
                                {content[level].highlight}
                            </span>
                        </h1>
                    </motion.div>
                </AnimatePresence>
            </header>

            <div className="images-body">
                <div className="images-theory-container">
                    <AnimatePresence mode="wait">
                        <Theory
                            key={level}
                            level={level}
                        />
                    </AnimatePresence>
                </div>

                <div className="images-demonstration">
                    <div className="images-demo-heading">
                        <span>
                            {level === 0
                                ? "IMAGEM DIGITAL"
                                : level === 1
                                    ? "REGIÃO AMPLIADA"
                                    : "PIXEL SELECIONADO"}
                        </span>

                        <strong>
                            {level === 0
                                ? `${IMAGE_WIDTH} × ${IMAGE_HEIGHT}`
                                : level === 1
                                    ? `${REGION_WIDTH} × ${REGION_HEIGHT}`
                                    : `(${selected.x}, ${selected.y})`}
                        </strong>
                    </div>

                    <motion.div
                        className="images-visual"
                        layout
                        transition={{
                            layout: {
                                duration: 0.65,
                                ease
                            }
                        }}
                    >
                        <motion.svg
                            ref={svgRef}
                            className="images-image-svg"
                            viewBox={`0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}`}
                            initial={false}
                            animate={{ viewBox }}
                            transition={{
                                duration: 0.85,
                                ease
                            }}
                            onAnimationStart={() =>
                                setAnimating(true)
                            }
                            onAnimationComplete={() =>
                                setAnimating(false)
                            }
                            onClick={selectFromImage}
                            onDoubleClick={handleZoomIn}
                            preserveAspectRatio="xMidYMid meet"
                            data-interactive={
                                level < 2
                                    ? "true"
                                    : undefined
                            }
                            aria-label="Imagem digital interativa"
                        >
                            <image
                                href={imageURL}
                                x="0"
                                y="0"
                                width={IMAGE_WIDTH}
                                height={IMAGE_HEIGHT}
                                imageRendering="pixelated"
                            />

                            <AnimatePresence>
                                {level === 0 && (
                                    <motion.g
                                        key="region"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{
                                            duration: 0.2
                                        }}
                                        pointerEvents="none"
                                    >
                                        <rect
                                            x={region.x}
                                            y={region.y}
                                            width={REGION_WIDTH}
                                            height={REGION_HEIGHT}
                                            fill="none"
                                            stroke="#FFFFFF"
                                            strokeWidth="1.5"
                                            strokeDasharray="5 3"
                                            vectorEffect="non-scaling-stroke"
                                        />

                                        <rect
                                            x={region.x}
                                            y={region.y}
                                            width={REGION_WIDTH}
                                            height={REGION_HEIGHT}
                                            fill="#FFFFFF"
                                            fillOpacity="0.08"
                                        />
                                    </motion.g>
                                )}

                                {level === 1 && (
                                    <motion.g
                                        key="grid"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{
                                            duration: 0.3,
                                            delay: 0.45
                                        }}
                                        pointerEvents="none"
                                    >
                                        {Array.from(
                                            {
                                                length:
                                                    REGION_WIDTH + 1
                                            },
                                            (_, i) => (
                                                <line
                                                    key={`x-${i}`}
                                                    x1={region.x + i}
                                                    x2={region.x + i}
                                                    y1={region.y}
                                                    y2={
                                                        region.y +
                                                        REGION_HEIGHT
                                                    }
                                                    stroke="#091523"
                                                    strokeOpacity="0.7"
                                                    strokeWidth="1"
                                                    vectorEffect="non-scaling-stroke"
                                                />
                                            )
                                        )}

                                        {Array.from(
                                            {
                                                length:
                                                    REGION_HEIGHT + 1
                                            },
                                            (_, i) => (
                                                <line
                                                    key={`y-${i}`}
                                                    x1={region.x}
                                                    x2={
                                                        region.x +
                                                        REGION_WIDTH
                                                    }
                                                    y1={region.y + i}
                                                    y2={region.y + i}
                                                    stroke="#091523"
                                                    strokeOpacity="0.7"
                                                    strokeWidth="1"
                                                    vectorEffect="non-scaling-stroke"
                                                />
                                            )
                                        )}

                                        <rect
                                            x={selected.x}
                                            y={selected.y}
                                            width="1"
                                            height="1"
                                            fill="none"
                                            stroke="#FFFFFF"
                                            strokeWidth="2"
                                            vectorEffect="non-scaling-stroke"
                                        />
                                    </motion.g>
                                )}
                            </AnimatePresence>
                        </motion.svg>

                        {level < 2 && (
                            <>
                                <div className="images-corner images-corner-tl" />
                                <div className="images-corner images-corner-tr" />
                                <div className="images-corner images-corner-bl" />
                                <div className="images-corner images-corner-br" />
                            </>
                        )}
                    </motion.div>

                    <AnimatePresence mode="wait">
                        {level === 0 && (
                            <motion.div
                                key="image-info"
                                className="images-demo-info"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <span>
                                    Selecione uma região da imagem
                                    para aproximar.
                                </span>

                                <button
                                    className="images-text-button"
                                    onClick={restoreImage}
                                    disabled={modifiedCount === 0}
                                >
                                    Restaurar imagem
                                </button>
                            </motion.div>
                        )}

                        {level === 1 && (
                            <motion.div
                                key="pixel-info"
                                className="images-pixel-info"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <div
                                    className="images-pixel-swatch"
                                    style={{
                                        backgroundColor:
                                            rgbString(color)
                                    }}
                                />

                                <div className="images-pixel-data">
                                    <span>
                                        PIXEL ({selected.x}, {selected.y})
                                    </span>

                                    <strong>
                                        RGB ({color.r}, {color.g}, {color.b})
                                    </strong>
                                </div>

                                <button
                                    className="images-text-button"
                                    onClick={handleZoomIn}
                                    disabled={animating}
                                >
                                    Explorar RGB
                                </button>
                            </motion.div>
                        )}

                        {level === 2 && (
                            <RGBControls
                                key="rgb-controls"
                                color={color}
                                original={originalColor}
                                onChange={updatePixel}
                                onRestore={restorePixel}
                            />
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <footer className="images-controls">
                <div className="images-depth">
                    <span>
                        {String(level + 1).padStart(2, "0")}
                        {" / 03"}
                    </span>

                    <div className="images-depth-bars">
                        {[0, 1, 2].map(item => (
                            <div
                                key={item}
                                className={
                                    item <= level
                                        ? "images-depth-active"
                                        : ""
                                }
                            />
                        ))}
                    </div>

                    {modifiedCount > 0 && (
                        <span className="images-modified">
                            {modifiedCount}{" "}
                            {modifiedCount === 1
                                ? "pixel alterado"
                                : "pixels alterados"}
                        </span>
                    )}
                </div>

                <div className="images-zoom-controls">
                    <button
                        className="images-action"
                        onClick={handleZoomOut}
                        disabled={!canZoomOut || animating}
                    >
                        <ZoomIcon out />
                        AFASTAR
                    </button>

                    <button
                        className="images-action"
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