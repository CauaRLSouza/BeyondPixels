export interface RGB {
    r: number;
    g: number;
    b: number;
}

export interface Point {
    x: number;
    y: number;
}

export const IMAGE_WIDTH = 160;
export const IMAGE_HEIGHT = 100;

export const REGION_WIDTH = 16;
export const REGION_HEIGHT = 10;

export function createSourceImage(): RGB[] {
    const canvas = document.createElement("canvas");

    canvas.width = IMAGE_WIDTH;
    canvas.height = IMAGE_HEIGHT;

    const ctx = canvas.getContext("2d", {
        willReadFrequently: true
    });

    if (!ctx) {
        throw new Error("Canvas indisponível");
    }

    ctx.scale(0.25, 0.25);

    const sky = ctx.createLinearGradient(0, 0, 0, 300);

    sky.addColorStop(0, "#173E59");
    sky.addColorStop(1, "#73B9C5");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 640, 400);

    ctx.fillStyle = "#FFD174";
    ctx.beginPath();
    ctx.arc(504, 84, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#426778";
    ctx.beginPath();
    ctx.moveTo(-50, 310);
    ctx.lineTo(210, 70);
    ctx.lineTo(470, 310);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#D4E5E5";
    ctx.beginPath();
    ctx.moveTo(134, 140);
    ctx.lineTo(210, 70);
    ctx.lineTo(290, 144);
    ctx.lineTo(240, 130);
    ctx.lineTo(210, 160);
    ctx.lineTo(180, 130);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#305362";
    ctx.beginPath();
    ctx.moveTo(220, 310);
    ctx.lineTo(460, 106);
    ctx.lineTo(700, 310);
    ctx.closePath();
    ctx.fill();

    const ground = ctx.createLinearGradient(
        0, 290, 0, 400
    );

    ground.addColorStop(0, "#468E76");
    ground.addColorStop(1, "#163F40");

    ctx.fillStyle = ground;
    ctx.fillRect(0, 290, 640, 110);

    ctx.fillStyle = "#77A9B8";
    ctx.beginPath();
    ctx.moveTo(268, 290);
    ctx.lineTo(332, 290);
    ctx.lineTo(400, 400);
    ctx.lineTo(202, 400);
    ctx.closePath();
    ctx.fill();

    const data = ctx.getImageData(
        0,
        0,
        IMAGE_WIDTH,
        IMAGE_HEIGHT
    ).data;

    return Array.from(
        { length: IMAGE_WIDTH * IMAGE_HEIGHT },
        (_, index) => ({
            r: data[index * 4],
            g: data[index * 4 + 1],
            b: data[index * 4 + 2]
        })
    );
}

export function createImageURL(pixels: RGB[]) {
    const canvas = document.createElement("canvas");

    canvas.width = IMAGE_WIDTH;
    canvas.height = IMAGE_HEIGHT;

    const ctx = canvas.getContext("2d");

    if (!ctx) return "";

    const image = ctx.createImageData(
        IMAGE_WIDTH,
        IMAGE_HEIGHT
    );

    pixels.forEach((pixel, index) => {
        image.data[index * 4] = pixel.r;
        image.data[index * 4 + 1] = pixel.g;
        image.data[index * 4 + 2] = pixel.b;
        image.data[index * 4 + 3] = 255;
    });

    ctx.putImageData(image, 0, 0);

    return canvas.toDataURL("image/png");
}

export function pixelIndex(point: Point) {
    return point.y * IMAGE_WIDTH + point.x;
}

export function clamp(
    value: number,
    min: number,
    max: number
) {
    return Math.max(min, Math.min(max, value));
}

export function getRegion(point: Point): Point {
    return {
        x: clamp(
            point.x - Math.floor(REGION_WIDTH / 2),
            0,
            IMAGE_WIDTH - REGION_WIDTH
        ),
        y: clamp(
            point.y - Math.floor(REGION_HEIGHT / 2),
            0,
            IMAGE_HEIGHT - REGION_HEIGHT
        )
    };
}

export function rgbString(color: RGB) {
    return `rgb(${color.r}, ${color.g}, ${color.b})`;
}

export function rgbToHex(color: RGB) {
    return (
        "#" +
        [color.r, color.g, color.b]
            .map(value =>
                value.toString(16).padStart(2, "0")
            )
            .join("")
    ).toUpperCase();
}