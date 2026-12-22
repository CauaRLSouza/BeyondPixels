export type Filter = "original" | "grayscale" | "blur" | "edges";

export interface PixelPosition {
    x: number;
    y: number;
}

const localImages = import.meta.glob(
    "../../assets/images/matheus.{jpg,jpeg}",
    {
        eager: true,
        query: "?url",
        import: "default"
    }
) as Record<string, string>;

export const photoURL =
    localImages["../../assets/images/matheus.jpg"] ?? localImages["../../assets/images/matheus.jpeg"];

export function createFallback(): ImageData {
    const canvas = document.createElement("canvas");

    canvas.width = 480;
    canvas.height = 480;

    const ctx = canvas.getContext("2d")!;

    const gradient = ctx.createLinearGradient(0, 0, 480, 480);

    gradient.addColorStop(0, "#173E59");
    gradient.addColorStop(1, "#73B9C5");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 480, 480);

    ctx.fillStyle = "#FFD174";
    ctx.beginPath();
    ctx.arc(340, 110, 55, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#426778";
    ctx.beginPath();
    ctx.moveTo(-40, 380);
    ctx.lineTo(170, 110);
    ctx.lineTo(390, 380);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#D4E5E5";
    ctx.beginPath();
    ctx.moveTo(112, 185);
    ctx.lineTo(170, 110);
    ctx.lineTo(232, 185);
    ctx.lineTo(185, 170);
    ctx.lineTo(170, 195);
    ctx.lineTo(150, 170);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#305362";
    ctx.beginPath();
    ctx.moveTo(180, 380);
    ctx.lineTo(360, 180);
    ctx.lineTo(550, 380);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#468E76";
    ctx.fillRect(0, 380, 480, 100);

    return ctx.getImageData(0, 0, 480, 480);
}

export async function loadSource(): Promise<ImageData> {
    if (!photoURL) return createFallback();

    try {
        const image = new Image();

        image.src = photoURL;

        await image.decode();

        const scale = Math.min(
            1,
            600 / Math.max(image.width, image.height)
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const ctx = canvas.getContext("2d")!;

        ctx.drawImage(
            image,
            0,
            0,
            canvas.width,
            canvas.height
        );

        return ctx.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
        );
    } catch {
        return createFallback();
    }
}

export function clamp(
    value: number,
    min: number,
    max: number
) {
    return Math.max(min, Math.min(max, value));
}

export function luminance(
    r: number,
    g: number,
    b: number
) {
    return Math.round(
        0.299 * r +
        0.587 * g +
        0.114 * b
    );
}

export function grayscale(
    source: ImageData
): ImageData {
    const output = new ImageData(
        source.width,
        source.height
    );

    for (let i = 0; i < source.data.length; i += 4) {
        const value = luminance(
            source.data[i],
            source.data[i + 1],
            source.data[i + 2]
        );

        output.data[i] = value;
        output.data[i + 1] = value;
        output.data[i + 2] = value;
        output.data[i + 3] = 255;
    }

    return output;
}

export function boxBlur(
    source: ImageData,
    radius: number
): ImageData {
    const { width, height, data } = source;

    const output = new ImageData(width, height);

    const temporary = new Float32Array(data.length);

    const diameter = radius * 2 + 1;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const index = (y * width + x) * 4;

            for (let channel = 0; channel < 3; channel++) {
                let sum = 0;

                for (let offset = -radius; offset <= radius; offset++) {
                    const px = clamp(x + offset, 0, width - 1);

                    sum += data[
                        (y * width + px) * 4 + channel
                    ];
                }

                temporary[index + channel] = sum / diameter;
            }
        }
    }

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const index = (y * width + x) * 4;

            for (let channel = 0; channel < 3; channel++) {
                let sum = 0;

                for (let offset = -radius; offset <= radius; offset++) {
                    const py = clamp(y + offset, 0, height - 1);

                    sum += temporary[
                        (py * width + x) * 4 + channel
                    ];
                }

                output.data[index + channel] =
                    sum / diameter;
            }

            output.data[index + 3] = 255;
        }
    }

    return output;
}

export function sobel(
    source: ImageData,
    threshold: number
): ImageData {
    const gray = grayscale(source);

    const { width, height, data } = gray;

    const output = new ImageData(width, height);

    const kernelX = [
        -1, 0, 1,
        -2, 0, 2,
        -1, 0, 1
    ];

    const kernelY = [
        -1, -2, -1,
         0,  0,  0,
         1,  2,  1
    ];

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let gx = 0;
            let gy = 0;

            for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                    const px = clamp(x + kx, 0, width - 1);
                    const py = clamp(y + ky, 0, height - 1);

                    const value = data[
                        (py * width + px) * 4
                    ];

                    const k = (ky + 1) * 3 + kx + 1;

                    gx += value * kernelX[k];
                    gy += value * kernelY[k];
                }
            }

            const magnitude = Math.hypot(gx, gy);

            const value =
                magnitude >= threshold
                    ? Math.min(255, magnitude)
                    : 0;

            const index = (y * width + x) * 4;

            output.data[index] = value;
            output.data[index + 1] = value;
            output.data[index + 2] = value;
            output.data[index + 3] = 255;
        }
    }

    return output;
}

export function applyFilter(
    source: ImageData,
    filter: Filter,
    radius: number,
    threshold: number
): ImageData {
    switch (filter) {
        case "grayscale":
            return grayscale(source);

        case "blur":
            return boxBlur(source, radius);

        case "edges":
            return sobel(source, threshold);

        default:
            return source;
    }
}

export function getNeighborhood(
    source: ImageData,
    point: PixelPosition,
    size = 3
): number[] {
    const radius = Math.floor(size / 2);

    const values: number[] = [];

    for (let y = -radius; y <= radius; y++) {
        for (let x = -radius; x <= radius; x++) {
            const px = clamp(
                point.x + x,
                0,
                source.width - 1
            );

            const py = clamp(
                point.y + y,
                0,
                source.height - 1
            );

            const index = (
                py * source.width + px
            ) * 4;

            values.push(
                luminance(
                    source.data[index],
                    source.data[index + 1],
                    source.data[index + 2]
                )
            );
        }
    }

    return values;
}

export function imageDataURL(
    source: ImageData
): string {
    const canvas = document.createElement("canvas");

    canvas.width = source.width;
    canvas.height = source.height;

    const ctx = canvas.getContext("2d")!;

    ctx.putImageData(source, 0, 0);

    return canvas.toDataURL("image/png");
}
