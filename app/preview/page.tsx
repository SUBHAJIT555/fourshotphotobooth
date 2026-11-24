"use client";

import dynamic from "next/dynamic";

const Preview = dynamic(() => import("../../src/views/Preview"), { ssr: false });

export default function PreviewPage() {
  return <Preview />;
}