"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { removeData, saveData } from "../utils/localStorageDB";
import ShotReadyPopup from "../component/ShotReadyPopup";
import { composeFourShotCollage } from "../utils/composeFourShotCollage";
import PageBackground from "../assets/bigscreen_bg_and_logo/bigscree_bg.png";
import Wordmark from "../assets/bigscreen_bg_and_logo/orangebooth.svg";
import PhotoboothMark from "../assets/NewUI/photobooth-01.svg";
import ClickToCapture from "../assets/NewUI/click to capture-01.svg";
import ReviewMark from "../assets/NewUI/review you photos-01.svg";
import RetakeButton from "../assets/NewUI/retake-01.svg";
import SubmitButton from "../assets/NewUI/submit-01.svg";

const TOTAL_SHOTS = 4;
const READY_MS = 1800;
const COUNTDOWN_FROM = 5;
const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const ordinals = ["1st", "2nd", "3rd", "4th"] as const;

type CapturePhase = "idle" | "ready" | "countdown" | "review";

// Survive React Strict Mode remount — delayed release avoids NotReadableError: Device in use
let sharedStream: MediaStream | null = null;
let releaseTimer: ReturnType<typeof setTimeout> | null = null;
let startingShared: Promise<MediaStream> | null = null; // in-flight getUserMedia promise

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function stopSharedStream() {
  if (sharedStream) {
    sharedStream.getTracks().forEach((t) => t.stop());
    sharedStream = null;
  }
}

function isLive(stream: MediaStream | null): stream is MediaStream {
  return !!stream && stream.getTracks().some((track) => track.readyState === "live");
}

async function openCameraStream(): Promise<MediaStream> {
  const constraints: MediaStreamConstraints[] = [
    { audio: false, video: { facingMode: "user" } },
    { audio: false, video: true },
  ];
  let lastError: unknown;

  for (const constraint of constraints) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await navigator.mediaDevices.getUserMedia(constraint);
      } catch (error) {
        lastError = error;
        const name = error instanceof DOMException ? error.name : "";
        if (name === "NotAllowedError" || name === "SecurityError") throw error;
        if (name === "OverconstrainedError") break;
        // Windows keeps the camera locked briefly after the last stream stops.
        await wait(500 * (attempt + 1));
      }
    }
  }

  throw lastError;
}

async function acquireSharedStream(): Promise<MediaStream> {
  if (releaseTimer != null) clearTimeout(releaseTimer);
  releaseTimer = null;

  if (isLive(sharedStream)) return sharedStream;
  if (startingShared) return startingShared;

  startingShared = (async () => {
    if (sharedStream) {
      stopSharedStream();
      await wait(400);
    }
    const stream = await openCameraStream();
    sharedStream = stream;
    return stream;
  })();

  try {
    return await startingShared;
  } finally {
    startingShared = null;
  }
}

/**
 * phase:
 *  idle      – waiting for Click to Capture
 *  ready     – Ready popup visible
 *  countdown – 5..1 then snap
 *  review    – 2x2 grid with retakes
 */
function Capture() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const router = useRouter();

  const [phase, setPhase] = useState<CapturePhase>("idle");
  const [activeIndex, setActiveIndex] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [shots, setShots] = useState<(string | null)[]>(
    Array(TOTAL_SHOTS).fill(null),
  );
  const [composing, setComposing] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const sequenceGen = useRef(0);
  const shotsRef = useRef<(string | null)[]>(shots);
  shotsRef.current = shots;

  const showLive = phase === "ready" || phase === "countdown";
  const allFilled = shots.every(Boolean);

  const attachStreamToVideo = useCallback(() => {
    const video = videoRef.current;
    const stream = streamRef.current || sharedStream;
    if (!video || !stream) return;
    if (video.srcObject !== stream) {
      video.srcObject = stream;
    }
    video.play?.().catch(() => {});
  }, []);

  const stopVideo = useCallback(() => {
    if (releaseTimer != null) clearTimeout(releaseTimer);
    releaseTimer = null;
    stopSharedStream();
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await acquireSharedStream();
      streamRef.current = stream;
      attachStreamToVideo();

      await new Promise<void>((resolve) => {
        const video = videoRef.current;
        if (!video) {
          resolve();
          return;
        }
        if (video.readyState >= 2 && video.videoWidth > 0) {
          resolve();
          return;
        }
        const done = () => {
          video.removeEventListener("canplay", done);
          resolve();
        };
        video.addEventListener("canplay", done);
        setTimeout(done, 2500);
      });

      attachStreamToVideo();
      return true;
    } catch (error) {
      console.error("Error accessing the camera:", error);
      return false;
    }
  }, [attachStreamToVideo]);

  const snapFrame = useCallback(() => {
    attachStreamToVideo();
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth || !video.videoHeight) return null;

    const TARGET_W = 900;
    const TARGET_H = 1200;
    canvas.width = TARGET_W;
    canvas.height = TARGET_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, TARGET_W, TARGET_H);

    const videoRatio = video.videoWidth / video.videoHeight;
    const targetRatio = TARGET_W / TARGET_H;
    let drawW;
    let drawH;
    let drawX;
    let drawY;

    if (videoRatio > targetRatio) {
      drawH = TARGET_H;
      drawW = drawH * videoRatio;
      drawX = (TARGET_W - drawW) / 2;
      drawY = 0;
    } else {
      drawW = TARGET_W;
      drawH = drawW / videoRatio;
      drawX = 0;
      drawY = (TARGET_H - drawH) / 2;
    }

    ctx.save();
    ctx.translate(TARGET_W, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, drawX, drawY, drawW, drawH);
    ctx.restore();

    return canvas.toDataURL("image/jpeg", 0.9);
  }, [attachStreamToVideo]);

  const snapWithRetry = useCallback(async () => {
    for (let i = 0; i < 5; i += 1) {
      const image = snapFrame();
      if (image) return image;
      await wait(150);
    }
    return null;
  }, [snapFrame]);

  /** One shot: Ready → 5..1 → snap. Returns image or null if cancelled. */
  const runOneShot = useCallback(
    async (index: number, gen: number) => {
      if (sequenceGen.current !== gen) return null;

      setActiveIndex(index);
      setCountdown(null);
      setPhase("ready");
      await wait(READY_MS);
      if (sequenceGen.current !== gen) return null;

      setPhase("countdown");
      for (let n = COUNTDOWN_FROM; n >= 1; n -= 1) {
        if (sequenceGen.current !== gen) return null;
        setCountdown(n);
        await wait(1000);
      }

      if (sequenceGen.current !== gen) return null;
      setCountdown(null);
      return snapWithRetry();
    },
    [snapWithRetry],
  );

  /** Full auto sequence for given slots (sequential fill or single retake). */
  const runSequence = useCallback(
    async ({
      indices,
      replaceAll = false,
    }: {
      indices: number[];
      replaceAll?: boolean;
    }) => {
      const gen = ++sequenceGen.current;
      const cameraOk = await startCamera();
      if (!cameraOk || sequenceGen.current !== gen) return;

      let nextShots = replaceAll
        ? Array(TOTAL_SHOTS).fill(null)
        : [...shotsRef.current];

      if (replaceAll) {
        setShots(nextShots);
      }

      for (const index of indices) {
        if (sequenceGen.current !== gen) return;

        let image = await runOneShot(index, gen);
        // If snap failed, retry this slot once more before giving up
        if (!image && sequenceGen.current === gen) {
          image = await runOneShot(index, gen);
        }
        if (sequenceGen.current !== gen) return;

        if (!image) {
          // Keep going visually rather than freezing the booth
          console.warn(`Shot ${index + 1} failed to capture`);
          continue;
        }

        nextShots = [...nextShots];
        nextShots[index] = image;
        shotsRef.current = nextShots;
        setShots(nextShots);

        if (indices.length > 1 && index !== indices[indices.length - 1]) {
          await wait(400);
        }
      }

      if (sequenceGen.current !== gen) return;
      setCountdown(null);
      setPhase("review");
    },
    [runOneShot, startCamera],
  );

  const startSequence = () => {
    if (phase !== "idle") return;
    runSequence({
      indices: [0, 1, 2, 3],
      replaceAll: true,
    });
  };

  const retakeAll = () => {
    runSequence({
      indices: [0, 1, 2, 3],
      replaceAll: true,
    });
  };

  const retakeOne = (index: number) => {
    runSequence({
      indices: [index],
      replaceAll: false,
    });
  };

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

  // Keep one camera session; delay release so Strict Mode remount can reuse the same device
  useEffect(() => {
    startCamera();

    return () => {
      sequenceGen.current += 1;
      streamRef.current = null;
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      if (releaseTimer != null) clearTimeout(releaseTimer);
      releaseTimer = setTimeout(() => {
        stopSharedStream();
      }, 1200);
    };
  }, [startCamera]);

  // Re-attach stream if the <video> remounts while stream is still live
  useEffect(() => {
    if (phase !== "review") attachStreamToVideo();
  }, [phase, attachStreamToVideo]);

  const handleSubmit = async () => {
    if (!allFilled || composing) return;
    setComposing(true);
    try {
      stopVideo();
      const filledShots = shots.filter((s): s is string => s !== null);
      const collage = await composeFourShotCollage(filledShots);
      saveData("shotPhotos", shots);
      saveData("capturedImage", collage);
      saveData("sourcePhoto", collage);
      saveData("placedProps", []);
      removeData("finalImageWithLabel");
      router.push("/preview");
    } catch (error) {
      console.error("Failed to compose collage:", error);
      setComposing(false);
    }
  };

  return (
    <div className="fixed inset-0 h-dvh w-full overflow-hidden">
      <img
        src={PageBackground}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <canvas ref={canvasRef} className="hidden" />

      <img
        src={Wordmark}
        alt="The Orange Booth by talabat"
        className="absolute left-1/2 top-[5vh] z-30 h-auto w-[52vw] max-w-[560px] -translate-x-1/2"
      />

      {phase !== "review" && (
        <img
          src={PhotoboothMark}
          alt="Photobooth"
          className="absolute left-1/2 top-[18vh] z-10 h-auto w-[34vw] max-w-[360px] -translate-x-1/2"
        />
      )}

      {/* Video stays mounted so the camera is not released between shots.
          On this screen it fills the blank between Photobooth and the button. */}
      <div
        className={
          phase === "review"
            ? "pointer-events-none absolute left-1/2 top-[calc(32vh+28px)] -z-10 flex -translate-x-1/2 flex-col items-center opacity-0"
            : "absolute left-1/2 top-[calc(32vh+28px)] z-20 flex -translate-x-1/2 flex-col items-center"
        }
      >
        <div
          className="relative overflow-hidden rounded-[1.8rem] bg-black shadow-[0_16px_28px_rgba(74,13,16,0.18)]"
          style={{ aspectRatio: "2 / 3", height: "42vh", width: "auto", maxWidth: "88vw" }}
        >
          <video
            ref={videoRef}
            className="h-full w-full scale-x-[-1] bg-black object-cover"
            autoPlay
            muted
            playsInline
          />

          <ShotReadyPopup open={phase === "ready"} shotIndex={activeIndex} />

          <AnimatePresence>
            {phase === "countdown" && countdown !== null && countdown > 0 && (
              <motion.p
                key={countdown}
                className="pointer-events-none absolute bottom-2 right-4 z-20 text-[clamp(4.5rem,14vw,7.5rem)] font-bold leading-none text-[#FF5900] drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)]"
                initial={{ opacity: 0, scale: 0.72 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.12 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                {countdown}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {showLive && (
            <motion.div
              key="status-pill"
              className="mt-[12px] rounded-full bg-[#FF5900] px-12 py-5 text-4xl font-semibold text-white shadow-[0_8px_16px_rgba(74,13,16,0.22)]"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              Capturing… {activeIndex + 1}/{TOTAL_SHOTS}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {phase === "idle" && (
        <button
          type="button"
          aria-label="CLICK TO CAPTURE"
          onClick={startSequence}
          className="absolute left-1/2 top-[calc(78vh+28px)] z-10 w-[64vw] max-w-[720px] -translate-x-1/2 bg-transparent"
        >
          <img
            src={ClickToCapture}
            alt=""
            className="h-auto w-full [filter:drop-shadow(0_14px_10px_rgba(74,13,16,0.38))]"
          />
        </button>
      )}

      {phase === "review" && (
        <div className="absolute inset-x-0 top-[18vh] bottom-[8vh] z-10 flex flex-col items-center">
          <img
            src={ReviewMark}
            alt="Review your photos. Check your photos and choose to retake or submit."
            className="h-auto w-[36vw] max-w-[380px] shrink-0"
          />
          <div className="mt-[0.6vh] grid min-h-0 w-[min(82vw,640px)] flex-1 grid-cols-2 grid-rows-2 gap-[1vh]">
            {shots.map((src, i) => (
              <div
                key={i}
                className="relative min-h-0 overflow-hidden rounded-2xl bg-white/40 shadow-[0_10px_18px_rgba(74,13,16,0.12)]"
              >
                {src ? (
                  <img src={src} alt={`Shot ${i + 1}`} className="h-full w-full object-cover" />
                ) : null}
                <button
                  type="button"
                  aria-label={`Retake ${ordinals[i]} shot`}
                  onClick={() => retakeOne(i)}
                  disabled={composing}
                  className="absolute bottom-[3%] right-[3%] w-[52%] bg-transparent disabled:opacity-60"
                >
                  <img src={RetakeButton} alt="" className="h-auto w-full" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-[1vh] flex w-[78vw] max-w-[820px] shrink-0 items-center justify-center gap-[3vw]">
            <button
              type="button"
              aria-label="RETAKE"
              onClick={retakeAll}
              disabled={composing}
              className="w-[36vw] max-w-[360px] bg-transparent disabled:opacity-60"
            >
              <img
                src={RetakeButton}
                alt=""
                className="h-auto w-full [filter:drop-shadow(0_10px_8px_rgba(74,13,16,0.28))]"
              />
            </button>
            <button
              type="button"
              aria-label="SUBMIT"
              onClick={handleSubmit}
              disabled={composing || !allFilled}
              className="w-[36vw] max-w-[360px] bg-transparent disabled:opacity-60"
            >
              <img
                src={SubmitButton}
                alt=""
                className="h-auto w-full [filter:drop-shadow(0_10px_8px_rgba(74,13,16,0.28))]"
              />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Capture;
