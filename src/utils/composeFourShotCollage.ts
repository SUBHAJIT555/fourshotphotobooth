/**
 * Compose four photos into the 10.2 × 15.2 cm print:
 * rounded orange frame, white mat, gray dashed inner line,
 * 2×2 photos, and the orange beach by talabat signature.
 */

import PrintSignature from "../assets/NewUI/10.2 x 15.2cm-01.svg";

const ORANGE = "#FF5900";
const WHITE = "#FFFFFF";
const SIGNATURE_RATIO = 20.89 / 252.16;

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

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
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
  ctx.beginPath();
  ctx.rect(x, y, w, h);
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
  const DASH_INSET = 12;
  const PHOTO_INSET = 22;
  const GAP = 10;
  const BRAND_BAND = 108;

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

  const logoW = Math.round(gridW * 0.82);
  const [images, logoImg] = await Promise.all([
    Promise.all(imageDataUrls.map(loadImage)),
    loadSignature(logoW),
  ]);

  images.forEach((img, i) => {
    const { x, y } = positions[i];
    drawCover(ctx, img, x, y, cellW, cellH);
  });

  const logoH = logoW * SIGNATURE_RATIO;
  const logoX = (WIDTH - logoW) / 2;
  const footerTop = gridY + gridH;
  const footerBottom = matY + matH - DASH_INSET;
  const logoY = footerTop + (footerBottom - footerTop - logoH) / 2;
  ctx.drawImage(logoImg, logoX, logoY, logoW, logoH);

  // Drawn last so the gray dashes stay visible around the photos and the signature
  ctx.save();
  ctx.strokeStyle = "#B5B5B5";
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 14]);
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.roundRect(
    matX + DASH_INSET,
    matY + DASH_INSET,
    matW - DASH_INSET * 2,
    matH - DASH_INSET * 2,
    RADIUS - 34,
  );
  ctx.stroke();
  ctx.restore();

  return canvas.toDataURL("image/jpeg", 0.92);
}