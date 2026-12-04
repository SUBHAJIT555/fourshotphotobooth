"use client";

// import { IoArrowBack } from "react-icons/io5"; // back UI hidden
// import { ImPrinter } from "react-icons/im"; // print UI hidden — re-enable with print button
import Link from "next/link";
import QRModal from "../component/QRModal";
import { useEffect, useState, useRef, useCallback } from "react";
import { PDFDocument } from "pdf-lib";
import LoadingSwapping from "../component/LoadingSwapping";
import printingVideo from "../assets/printing.webm";
import { getData } from "../utils/localStorageDB";
import { composeFourShotCollage } from "../utils/composeFourShotCollage";
import { uploadImage } from "../utils/uploadImage";
import TalabatIcon from "../assets/logo/talabat-icon.svg";
import TalabatLogo from "../assets/logo/remix-logo.svg";
import PageBackground from "../assets/bigscreen_bg_and_logo/bigscree_bg.png";
import Wordmark from "../assets/bigscreen_bg_and_logo/orangebooth.svg";
import QrButton from "../assets/NewUI/qr-01.svg";
import HomeButton from "../assets/NewUI/home-01.svg";

const BRAND_LABELS = {
  id: 1,
  name: "Minimal",
  bgColor: "#F4EDE3",
  textColor: "#FF5900",
  text: "Powered by Talabat",
} as const;

function Preview() {
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [swaploader, setswaloader] = useState("none");
  // const [selectedLabel, setSelectedLabel] = useState(BRAND_LABELS[0]);
  const [finalImageWithLabel, setFinalImageWithLabel] = useState<string | null>(
    null,
  );
  const [shortUrl, setShortUrl] = useState<string | null>(null);
  const [qrMessage, setQrMessage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const savedImage = getData<string>("capturedImage");
  const finalUrl = finalImageWithLabel || savedImage;

  useEffect(() => {
    setswaloader(loading ? "block" : "none");
  }, [loading]);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, []);

  // const uploadToImgbb = async (base64Image) => {
  //   const apiKey =
  //     process.env.NEXT_PUBLIC_IMGBB_API_KEY || "7a9d878e0d570c5d3f4b8c8d8a1e9c2f";

  //   // Remove data:image/xxx;base64, prefix if present
  //   const base64Data = base64Image.includes(",")
  //     ? base64Image.split(",")[1]
  //     : base64Image;

  //   const formData = new FormData();
  //   formData.append("image", base64Data);

  //   const response = await fetch(
  //     `https://api.imgbb.com/1/upload?key=${apiKey}`,
  //     {
  //       method: "POST",
  //       body: formData,
  //     },
  //   );

  //   const data = await response.json();

  //   if (data.success) {
  //     return data.data.url;
  //   } else {
  //     throw new Error(data.error?.message || "Upload failed");
  //   }
  // };

  const handleQRClick = async () => {
    if (shortUrl) {
      setQrMessage(null);
      setIsQRModalOpen(true);
      return;
    }

    const imageToUpload = finalImageWithLabel || savedImage;
    if (!imageToUpload) {
      setQrMessage("Photo is still preparing. Try again in a moment.");
      setIsQRModalOpen(true);
      return;
    }

    setIsUploading(true);
    setQrMessage(null);
    try {
      const result = await uploadImage(imageToUpload);
      setShortUrl(result.shortUrl || result.url);
      setIsQRModalOpen(true);
    } catch (error) {
      console.error("Server upload failed:", error);
      setQrMessage("Could not save the photo. Please try again.");
      setIsQRModalOpen(true);
    } finally {
      setIsUploading(false);
    }
  };

  // Kept for legacy single-photo sessions. Four-shot prints are rebuilt below.
  const composeImageWithLabel = useCallback(() => {
    if (!savedImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const POSTCARD_W = 1200;
    const POSTCARD_H = 1800;
    const LABEL_HEIGHT = 110;
    const LABEL_OFFSET = 140;

    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      // ✅ Hard guarantee final size
      canvas.width = POSTCARD_W;
      canvas.height = POSTCARD_H;

      console.log("Canvas size:", canvas.width, canvas.height); // should log 1200 1800

      // Background + frame
      const BORDER_COLOR = "#FF5900";
      const TOP_BORDER_THICKNESS = 90;
      const SIDE_BORDER_THICKNESS = 80;
      const BOTTOM_BORDER_THICKNESS = 120;
      const INNER_WHITE_BORDER = 48;

      // Base background
      ctx.fillStyle = BRAND_LABELS?.bgColor || "#ffffff";
      ctx.fillRect(0, 0, POSTCARD_W, POSTCARD_H);

      // Frame borders (thicker at the bottom)
      ctx.fillStyle = BORDER_COLOR;
      // Top border (manual thickness)
      ctx.fillRect(0, 0, POSTCARD_W, TOP_BORDER_THICKNESS);
      // Side borders (manual thickness, stop above thick bottom bar)
      const sideBorderHeight = POSTCARD_H - BOTTOM_BORDER_THICKNESS;
      ctx.fillRect(0, 0, SIDE_BORDER_THICKNESS, sideBorderHeight);
      ctx.fillRect(
        POSTCARD_W - SIDE_BORDER_THICKNESS,
        0,
        SIDE_BORDER_THICKNESS,
        sideBorderHeight,
      );
      // Bottom border (thicker)
      ctx.fillRect(
        0,
        POSTCARD_H - BOTTOM_BORDER_THICKNESS,
        POSTCARD_W,
        BOTTOM_BORDER_THICKNESS,
      );

      const imgW = img.naturalWidth;
      const imgH = img.naturalHeight;
      const labelY = POSTCARD_H - LABEL_HEIGHT - LABEL_OFFSET;

      // Photo sits inside a cream mat, inside the orange frame.
      const innerLeft = SIDE_BORDER_THICKNESS + INNER_WHITE_BORDER;
      const innerTop = TOP_BORDER_THICKNESS + INNER_WHITE_BORDER;
      const innerW =
        POSTCARD_W - (SIDE_BORDER_THICKNESS + INNER_WHITE_BORDER) * 2;
      const innerH = labelY - INNER_WHITE_BORDER - innerTop;

      const imgRatio = imgW / imgH;
      const areaRatio = innerW / innerH;

      let drawW;
      let drawH;
      let drawX;
      let drawY;

      if (imgRatio > areaRatio) {
        drawH = innerH;
        drawW = drawH * imgRatio;
        drawX = innerLeft + (innerW - drawW) / 2;
        drawY = innerTop;
      } else {
        drawW = innerW;
        drawH = drawW / imgRatio;
        drawX = innerLeft;
        drawY = innerTop + (innerH - drawH) / 2;
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(innerLeft, innerTop, innerW, innerH);
      ctx.clip();
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      ctx.restore();

      // Keep the orange frame on top of the photo edges.
      ctx.fillStyle = BORDER_COLOR;
      ctx.fillRect(0, 0, POSTCARD_W, TOP_BORDER_THICKNESS);
      ctx.fillRect(0, 0, SIDE_BORDER_THICKNESS, sideBorderHeight);
      ctx.fillRect(
        POSTCARD_W - SIDE_BORDER_THICKNESS,
        0,
        SIDE_BORDER_THICKNESS,
        sideBorderHeight,
      );
      ctx.fillRect(
        0,
        POSTCARD_H - BOTTOM_BORDER_THICKNESS,
        POSTCARD_W,
        BOTTOM_BORDER_THICKNESS,
      );

      // Draw label band inside side borders so they stay visible
      ctx.fillStyle = BRAND_LABELS?.bgColor;
      ctx.fillRect(
        SIDE_BORDER_THICKNESS,
        labelY,
        POSTCARD_W - SIDE_BORDER_THICKNESS * 2,
        LABEL_HEIGHT,
      );

      const centerLogoFontSize = 110;
      // const rightIconSize = 48;
      // const fontSize = 32;

      const logoImg = new Image();
      const iconImg = new Image();

      logoImg.crossOrigin = "anonymous";
      iconImg.crossOrigin = "anonymous";

      let loaded = 0;
      const handleLoaded = () => {
        loaded++;
        if (loaded < 2) return;

        // Left logo
        const logoHeight = centerLogoFontSize + 6;
        const logoRatio = logoImg.naturalWidth / logoImg.naturalHeight || 1;
        const logoWidth = logoHeight * logoRatio;
        const centerLogoX = (POSTCARD_W - logoWidth) / 2;
        const logoY = labelY - 12;

        ctx.drawImage(logoImg, centerLogoX, logoY, logoWidth, logoHeight);

        // Right icon
        // const rightIconY = labelY + (LABEL_HEIGHT - rightIconSize) / 2;
        // ctx.drawImage(iconImg, rightIconX, rightIconY, rightIconSize, rightIconSize);

        // Center text
        // ctx.fillStyle = selectedLabel.textColor;
        // ctx.font = `bold ${fontSize}px Inter, sans-serif`;
        // ctx.textAlign = "center";
        // ctx.textBaseline = "middle";
        // ctx.fillText(
        //   selectedLabel.text,
        //   POSTCARD_W / 2,
        //   labelY + LABEL_HEIGHT / 2
        // );

        const composedImage = canvas.toDataURL("image/jpeg", 0.9);
        setFinalImageWithLabel(composedImage);
      };

      logoImg.onload = handleLoaded;
      iconImg.onload = handleLoaded;

      logoImg.src = TalabatLogo;
      iconImg.src = TalabatIcon;
    };

    img.src = savedImage;
  }, [savedImage, BRAND_LABELS]);

  useEffect(() => {
    if (!savedImage) return;
    setShortUrl(null);

    const shotPhotos = getData<unknown[]>("shotPhotos");
    if (
      Array.isArray(shotPhotos) &&
      shotPhotos.length === 4 &&
      shotPhotos.every((item) => typeof item === "string")
    ) {
      let cancelled = false;
      composeFourShotCollage(shotPhotos as string[])
        .then((collage) => {
          if (!cancelled) setFinalImageWithLabel(collage);
        })
        .catch((error) => {
          console.error("Failed to compose collage:", error);
          if (!cancelled) setFinalImageWithLabel(savedImage);
        });
      return () => {
        cancelled = true;
      };
    }

    composeImageWithLabel();
  }, [savedImage, composeImageWithLabel]);

  const uint8ArrayToBase64 = (uint8Array: Uint8Array) => {
    let binary = "";
    const len = uint8Array.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(uint8Array[i]);
    }
    return btoa(binary);
  };

  // Kept for re-enabling print later (button currently commented out in JSX)
  // eslint-disable-next-line no-unused-vars
  const printImageAsPDF = async () => {
    try {
      setLoading(true);

      const imageToUse = finalImageWithLabel || savedImage;
      if (!imageToUse) return;
      let imageArrayBuffer;

      if (imageToUse.startsWith("data:image")) {
        const base64Data = imageToUse.split(",")[1];
        const binaryString = atob(base64Data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        imageArrayBuffer = bytes.buffer;
      } else {
        const response = await fetch(imageToUse);
        const imageBlob = await response.blob();
        imageArrayBuffer = await imageBlob.arrayBuffer();
      }

      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([288, 432]);

      const image = await pdfDoc.embedJpg(new Uint8Array(imageArrayBuffer));
      const { width, height } = image.scale(0.25);

      const x = (page.getWidth() - width) / 2;
      const y = (page.getHeight() - height) / 2;

      page.drawImage(image, { x, y, width, height });

      const pdfBytes = await pdfDoc.save();
      const pdfBase64 = uint8ArrayToBase64(new Uint8Array(pdfBytes));

      const apiKey = process.env.NEXT_PUBLIC_PRINTNODE_API_KEY;
      const printerId = process.env.NEXT_PUBLIC_PRINTNODE_PRINTER_ID;

      const printJob = {
        printerId: printerId,
        title: "PDF Print Job",
        contentType: "pdf_base64",
        content: pdfBase64,
        source: "React Web App",
        options: {
          fit_to_page: true,
        },
      };

      const responsePrint = await fetch("https://api.printnode.com/printjobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${btoa(apiKey + ":")}`,
        },
        body: JSON.stringify(printJob),
      });

      if (responsePrint.ok) {
        console.log("Print job sent successfully!");
      } else {
        console.error("Print failed:", await responsePrint.json());
      }
    } catch (error) {
      console.error("Error processing print job:", error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 35000);
    }
  };

  return loading ? (
    <div className="w-full h-screen">
      <LoadingSwapping visibility={swaploader} src={printingVideo} />
    </div>
  ) : (
    <div className="fixed inset-0 h-dvh w-full overflow-hidden">
      <img
        src={PageBackground}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <canvas ref={canvasRef} style={{ display: "none" }} />

      <img
        src={Wordmark}
        alt="The Orange Booth by talabat"
        className="absolute left-1/2 top-[7vh] z-10 h-auto w-[58vw] max-w-[640px] -translate-x-1/2"
      />

      <div className="absolute left-1/2 top-[calc(16vh+16px)] z-10 flex h-[62vh] w-[78vw] -translate-x-1/2 items-center justify-center">
        {finalUrl && (
          <img
            src={finalUrl}
            alt="Your photo"
            className="h-auto max-h-full w-auto max-w-full object-contain shadow-[0_16px_28px_rgba(74,13,16,0.18)]"
          />
        )}
      </div>

      <div className="absolute inset-x-0 bottom-[6vh] z-10 flex items-center justify-center gap-5">
        <button
          type="button"
          aria-label="QR"
          onClick={handleQRClick}
          disabled={isUploading}
          className="w-[18vw] max-w-[150px] bg-transparent disabled:opacity-60"
        >
          <img src={QrButton} alt="" className="h-auto w-full" />
        </button>
        <span className="h-14 w-[2px] rounded-full bg-white/90" />
        <Link href="/" aria-label="Home" className="w-[18vw] max-w-[150px]">
          <img src={HomeButton} alt="" className="h-auto w-full" />
        </Link>
      </div>

      <QRModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        data={shortUrl ?? undefined}
        message={qrMessage ?? undefined}
      />
    </div>
  );
}

export default Preview;
