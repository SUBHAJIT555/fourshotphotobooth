"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";

const Capture = dynamic(() => import("../../src/views/Capture"), { ssr: false });

export default function CapturePage() {
  return (
    <Suspense fallback={null}>
      <Capture />
    </Suspense>
  );
}