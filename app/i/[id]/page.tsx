"use client";

import dynamic from "next/dynamic";

const ImageViewer = dynamic(() => import("../../../src/views/ImageViewer"), {
  ssr: false,
});

export default function ImageViewerPage() {
  return <ImageViewer />;
}