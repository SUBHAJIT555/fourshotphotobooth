"use client";

import dynamic from "next/dynamic";

const Instruction = dynamic(() => import("../../src/views/Instraction"), {
  ssr: false,
});

export default function InstructionPage() {
  return <Instruction />;
}