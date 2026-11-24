"use client";

import dynamic from "next/dynamic";

const Avatar = dynamic(() => import("../../src/views/Avatar"), { ssr: false });

export default function AvatarPage() {
  return <Avatar />;
}