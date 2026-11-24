/**
 * Compose four photos into a 2x2 collage:
 * thick orange frame, white mat, gutters between cells,
 * home-page talabat logo centered in the brand band below the grid.
 */

import TalabatLogo from "../assets/logo/remix-logo.svg";

const ORANGE = "#FF5900";
const WHITE = "#FFFFFF";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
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
  const GAP = 16;
  const BRAND_BAND = 140;

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not get 2d canvas context");
  }

  // Orange outer frame
  ctx.fillStyle = ORANGE;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // White inner mat
  const matX = FRAME;
  const matY = FRAME;
  const matW = WIDTH - FRAME * 2;
  const matH = HEIGHT - FRAME * 2;
  ctx.fillStyle = WHITE;
  ctx.fillRect(matX, matY, matW, matH);

  // Photo area sits above the brand band
  const gridX = matX + GAP;
  const gridY = matY + GAP;
  const gridW = matW - GAP * 2;
  const gridH = matH - GAP * 2 - BRAND_BAND;

  const cellW = (gridW - GAP) / 2;
  const cellH = (gridH - GAP) / 2;

  const positions = [
    { x: gridX, y: gridY },
    { x: gridX + cellW + GAP, y: gridY },
    { x: gridX, y: gridY + cellH + GAP },
    { x: gridX + cellW + GAP, y: gridY + cellH + GAP },
  ];

  const [images, logoImg] = await Promise.all([
    Promise.all(imageDataUrls.map(loadImage)),
    loadImage(TalabatLogo),
  ]);

  images.forEach((img, i) => {
    const { x, y } = positions[i];
    drawCover(ctx, img, x, y, cellW, cellH);
  });

  // Same logo as home page (remix-logo), centered in brand band
  const logoMaxH = 78;
  const logoMaxW = 320;
  const logoRatio =
    (logoImg.naturalWidth || logoImg.width) /
    (logoImg.naturalHeight || logoImg.height || 1);
  let logoH = logoMaxH;
  let logoW = logoH * logoRatio;
  if (logoW > logoMaxW) {
    logoW = logoMaxW;
    logoH = logoW / logoRatio;
  }

  const logoX = (WIDTH - logoW) / 2;
  const logoY = gridY + gridH + (BRAND_BAND - logoH) / 2 + GAP / 2;
  ctx.drawImage(logoImg, logoX, logoY, logoW, logoH);

  return canvas.toDataURL("image/jpeg", 0.92);
}