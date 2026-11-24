"use client";

import dynamic from "next/dynamic";

const PropsEditor = dynamic(() => import("../../src/views/PropsEditor"), {
  ssr: false,
});

export default function EditPage() {
  return <PropsEditor />;
}