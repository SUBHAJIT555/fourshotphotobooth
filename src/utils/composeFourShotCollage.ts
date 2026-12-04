/**
 * Compose four photos into the 10.2 × 15.2 cm print:
 * sharp orange frame, white mat, 2×2 photos with rounded outer corners,
 * and The Orange Booth by talabat signature.
 */

import PrintSignature from "../assets/bigscreen_bg_and_logo/orangebooth.svg";

const ORANGE = "#FF5900";
const WHITE = "#FFFFFF";
const SIGNATURE_RATIO = 283 / 788.52;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Rasterize the signature at its real wide ratio so the wordmark is not squashed. */
async function loadSignature(width: number): Promise<HTMLImageElement> {
  const height = Math.max(1, Math.round(width * SIGNATURE_RATIO));
  const response = await fetch(PrintSignature);
  const text = await response.text();
  const sized = text.replace(
    "<svg ",
    `<svg width="${width}" height="${height}" `,
  );
  const url = URL.createObjectURL(
    new Blob([sized], { type: "image/svg+xml" }),
  );
  try {
    return await loadImage(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

type OuterCorner = "tl" | "tr" | "bl" | "br";

function traceOuterCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  corner: OuterCorner
): void {
  const r = Math.min(radius, w / 2, h / 2);
  const tl = corner === "tl" ? r : 0;
  const tr = corner === "tr" ? r : 0;
  const br = corner === "br" ? r : 0;
  const bl = corner === "bl" ? r : 0;
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.arcTo(x + w, y, x + w, y + tr, tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.arcTo(x + w, y + h, x + w - br, y + h, br);
  ctx.lineTo(x + bl, y + h);
  ctx.arcTo(x, y + h, x, y + h - bl, bl);
  ctx.lineTo(x, y + tl);
  ctx.arcTo(x, y, x + tl, y, tl);
  ctx.closePath();
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  corner: OuterCorner,
  radius: number
): void {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  const imgRatio = imgW / imgH;
  const areaRatio = w / h;

  let drawW: number;
  let drawH: number;
  let drawX: number;
  let drawY: number;

  if (imgRatio > areaRatio) {
    drawH = h;
    drawW = drawH * imgRatio;
    drawX = x + (w - drawW) / 2;
    drawY = y;
  } else {
    drawW = w;
    drawH = drawW / imgRatio;
    drawX = x;
    drawY = y + (h - drawH) / 2;
  }

  ctx.save();
  traceOuterCorner(ctx, x, y, w, h, radius, corner);
  ctx.clip();
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}

/**
 * @param imageDataUrls - exactly 4 images
 * @returns jpeg data URL of the framed collage
 */
export async function composeFourShotCollage(
  imageDataUrls: string[]
): Promise<string> {
  if (!Array.isArray(imageDataUrls) || imageDataUrls.length !== 4) {
    throw new Error("composeFourShotCollage expects exactly 4 images");
  }

  const WIDTH = 1200;
  const HEIGHT = 1800;
  const FRAME = 72;
  const RADIUS = 70;
  const PHOTO_INSET = 22;
  const GAP = 10;
  const BRAND_BAND = 140;
  const PHOTO_RADIUS = 48;

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not get 2d canvas context");
  }

  // Square outer corners. The preview page rounds the card with CSS;
  // this file is what the QR download gives the guest.
  ctx.fillStyle = ORANGE;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const matX = FRAME;
  const matY = FRAME;
  const matW = WIDTH - FRAME * 2;
  const matH = HEIGHT - FRAME * 2;
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.roundRect(matX, matY, matW, matH, RADIUS - 24);
  ctx.fill();

  const gridX = matX + PHOTO_INSET;
  const gridY = matY + PHOTO_INSET;
  const gridW = matW - PHOTO_INSET * 2;
  const gridH = matH - PHOTO_INSET - BRAND_BAND;

  const cellW = (gridW - GAP) / 2;
  const cellH = (gridH - GAP) / 2;

  const positions = [
    { x: gridX, y: gridY },
    { x: gridX + cellW + GAP, y: gridY },
    { x: gridX, y: gridY + cellH + GAP },
    { x: gridX + cellW + GAP, y: gridY + cellH + GAP },
  ];

  const logoMaxH = Math.round(BRAND_BAND * 0.72);
  const logoW = Math.min(
    Math.round(gridW * 0.62),
    Math.round(logoMaxH / SIGNATURE_RATIO),
  );
  const [images, logoImg] = await Promise.all([
    Promise.all(imageDataUrls.map(loadImage)),
    loadSignature(logoW),
  ]);

  const corners: OuterCorner[] = ["tl", "tr", "bl", "br"];
  images.forEach((img, i) => {
    const { x, y } = positions[i];
    drawCover(ctx, img, x, y, cellW, cellH, corners[i], PHOTO_RADIUS);
  });

  const logoH = logoW * SIGNATURE_RATIO;
  const logoX = (WIDTH - logoW) / 2;
  const footerTop = gridY + gridH;
  const footerBottom = matY + matH - 16;
  const logoY = footerTop + (footerBottom - footerTop - logoH) / 2;
  ctx.drawImage(logoImg, logoX, logoY, logoW, logoH);

  return canvas.toDataURL("image/jpeg", 0.92);
}