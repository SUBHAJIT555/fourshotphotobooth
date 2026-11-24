import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import AnimatedLayout from "../src/component/AnimatedLayout";
import AppToaster from "../src/component/AppToaster";

export const metadata: Metadata = {
  title: "Photo Booth",
  description: "AI Photo Booth",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AnimatedLayout>{children}</AnimatedLayout>
        <AppToaster />
      </body>
    </html>
  );
}