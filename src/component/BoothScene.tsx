"use client";

/** Warm stand wash. Does not change screen size. */
export default function BoothScene() {
  return (
    <>
      <div className="booth-scene pointer-events-none absolute inset-0 z-0" />
      <div className="booth-scene__glow pointer-events-none absolute inset-0 z-0" />
      <div className="booth-scene__awning pointer-events-none absolute left-0 right-0 top-0 z-[1]" />
    </>
  );
}
