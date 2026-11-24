"use client";

import { Toaster } from "react-hot-toast";

export default function AppToaster() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        style: { fontFamily: "Geist, sans-serif" },
      }}
    />
  );
}