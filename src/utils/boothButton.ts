import { type ClassValue } from "clsx";
import { cn } from "./cn";

/**
 * PredGame BrandButton chrome helpers.
 * Visual styles live in `app/globals.css` (.booth-btn*) so shadows always render.
 */
export function boothBtn(...parts: ClassValue[]): string {
  return cn("booth-btn", ...parts);
}

export const boothBtnLg = "booth-btn-lg";
export const boothBtnIcon = "booth-btn-icon";
export const boothBtnSm = "booth-btn-sm";