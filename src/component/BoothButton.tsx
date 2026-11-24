"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { boothBtn, boothBtnIcon, boothBtnLg, boothBtnSm } from "../utils/boothButton";
import { cn } from "../utils/cn";

const sizeClass = {
  default: "",
  sm: boothBtnSm,
  lg: boothBtnLg,
  icon: boothBtnIcon,
} as const;

type BoothButtonSize = keyof typeof sizeClass;

type BoothButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children?: ReactNode;
  size?: BoothButtonSize;
};

/**
 * Photobooth CTA using PredGame BrandButton chrome (orange).
 */
export default function BoothButton({
  children,
  className = "",
  size = "default",
  type = "button",
  ...props
}: BoothButtonProps) {
  return (
    <button
      type={type}
      className={cn(boothBtn(sizeClass[size] || ""), className)}
      {...props}
    >
      {children}
    </button>
  );
}