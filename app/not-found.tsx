"use client";

import dynamic from "next/dynamic";

const ErrorPage = dynamic(() => import("../src/views/ErrorPage"), {
  ssr: false,
});

export default function NotFound() {
  return <ErrorPage />;
}