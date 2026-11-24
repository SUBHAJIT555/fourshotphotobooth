"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "../component/Logo";
import { removeData, saveData } from "../utils/localStorageDB";
import BoothButton from "../component/BoothButton";
import ShotReadyPopup from "../component/ShotReadyPopup";
import { composeFourShotCollage } from "../utils/composeFourShotCollage";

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

async function acquireSharedStream(): Promise<MediaStream> {
  if (releaseTimer != null) clearTimeout(releaseTimer);
  releaseTimer = null;

  if (sharedStream?.getTracks().some((t) => t.readyState === "live")) {
    return sharedStream;
  }

  if (startingShared) return startingShared;

  startingShared = (async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
        audio: false,
      });
      sharedStream = stream;
      return stream;
    } finally {
      startingShared = null;
    }
  })();

  return startingShared;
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
  const [cameraReady, setCameraReady] = useState(false);
  const [composing, setComposing] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const sequenceGen = useRef(0);
  const shotsRef = useRef<(string | null)[]>(shots);
  shotsRef.current = shots;

  const showCamera = phase === "idle" || phase === "ready" || phase === "countdown";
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
    setCameraReady(false);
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
        setTimeout(done, 2000);
      });

      setCameraReady(true);
    } catch (error) {
      console.error("Error accessing the camera:", error);
      setCameraReady(false);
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
      await startCamera();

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
      }, 400);
    };
  }, [startCamera]);

  // Re-attach stream if the <video> remounts while stream is still live
  useEffect(() => {
    if (showCamera) attachStreamToVideo();
  }, [showCamera, phase, attachStreamToVideo]);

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
    <div className="relative flex min-h-screen w-full flex-col items-center justify-evenly overflow-hidden bg-white">
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #FF5900 1px, transparent 1px),
            linear-gradient(to bottom, #FF5900 1px, transparent 1px)
          `,
          backgroundSize: "10px 10px",
          opacity: 0.3,
          maskImage: `
            repeating-linear-gradient(to right, black 0px, black 3px, transparent 3px, transparent 8px),
            repeating-linear-gradient(to bottom, black 0px, black 3px, transparent 3px, transparent 8px),
            radial-gradient(ellipse 100% 80% at 50% 100%, #000 50%, transparent 90%)
          `,
          WebkitMaskImage: `
            repeating-linear-gradient(to right, black 0px, black 3px, transparent 3px, transparent 8px),
            repeating-linear-gradient(to bottom, black 0px, black 3px, transparent 3px, transparent 8px),
            radial-gradient(ellipse 100% 80% at 50% 100%, #000 50%, transparent 90%)
          `,
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(125% 125% at 50% 90%, #ffffff 40%, #FF5900 100%)",
        }}
      />

      <div className="relative z-[2] flex w-full flex-1 flex-col items-center justify-evenly px-4 py-4 text-white">
        <Logo />
        <canvas ref={canvasRef} className="hidden" />

        {/* Keep <video> mounted always so the device handle is never released mid-sequence */}
        <div className={showCamera ? "contents" : "hidden"}>
          <div className="flex w-full flex-col items-center">
            <div
              className="relative flex items-center justify-center overflow-hidden rounded-3xl ring-1 ring-offset-8 ring-neutral-300"
              style={{
                aspectRatio: "2/3",
                width: "min(70vw, 420px)",
                maxHeight: "52vh",
              }}
            >
              <video
                ref={videoRef}
                className="h-full w-full scale-x-[-1] rounded-3xl bg-black object-cover shadow-lg"
                autoPlay
                muted
                playsInline
              />

              <ShotReadyPopup open={phase === "ready"} shotIndex={activeIndex} />

              <AnimatePresence>
                {phase === "countdown" && countdown !== null && countdown > 0 && (
                  <motion.div
                    key="cd-wrap"
                    className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <motion.p
                      key={countdown}
                      className="text-[7.5rem] font-bold leading-none text-[#FF5900] drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)]"
                      initial={{ opacity: 0, scale: 0.72 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.12 }}
                      transition={{ duration: 0.4, ease: EASE }}
                    >
                      {countdown}
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              {(phase === "ready" || phase === "countdown") && (
                <motion.div
                  key="status-pill"
                  className="mt-5 rounded-full bg-[#FF5900] px-6 py-2.5 text-lg font-semibold text-white shadow-[inset_0_3px_0_0_rgba(255,255,255,0.22),0_2px_4px_0_rgba(255,89,0,0.28)]"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.4, ease: EASE }}
                >
                  Capturing… {activeIndex + 1}/{TOTAL_SHOTS}
                </motion.div>
              )}
            </AnimatePresence>

            {phase === "idle" && (
              <div className="mt-6">
                <BoothButton size="lg" onClick={startSequence} disabled={!cameraReady}>
                  {cameraReady ? "Click to Capture" : "Starting camera…"}
                </BoothButton>
              </div>
            )}
          </div>
        </div>

        {/* REVIEW PHASE */}
        <AnimatePresence mode="wait">
          {phase === "review" && (
            <motion.div
              key="review"
              className="flex w-full max-w-xl flex-col items-center"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <div className="w-full rounded-2xl border-[6px] border-white bg-white p-3 shadow-lg">
                <div className="grid grid-cols-2 gap-2">
                  {shots.map((src, i) => (
                    <div
                      key={i}
                      className="relative aspect-[3/4] overflow-hidden rounded-md bg-neutral-100"
                    >
                      {src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={src}
                          alt={`Shot ${i + 1}`}
                          className="h-full w-full object-cover"
                        />
                      ) : null}

                      <button
                        type="button"
                        onClick={() => retakeOne(i)}
                        disabled={composing}
                        className="booth-btn absolute bottom-2 right-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide"
                      >
                        Retake {ordinals[i]}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-6">
                <BoothButton size="lg" onClick={retakeAll} disabled={composing}>
                  Retake
                </BoothButton>
                <BoothButton size="lg" onClick={handleSubmit} disabled={composing || !allFilled}>
                  {composing ? "Submitting…" : "Submit"}
                </BoothButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default Capture;
