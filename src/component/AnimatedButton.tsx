"use client";

import { useRef } from "react";
import type { MouseEvent, MouseEventHandler } from "react";
import Link from "next/link";
import { boothBtn } from "../utils/boothButton";
import { cn } from "../utils/cn";

type AnimatedButtonSize = "small" | "default" | "large";

type AnimatedButtonProps = {
  text?: string;
  to?: string | null;
  className?: string;
  onClick?: MouseEventHandler<HTMLButtonElement> | null;
  size?: AnimatedButtonSize;
};

const AnimatedButton = ({
  text = "Button",
  to = null,
  className = "",
  onClick = null,
  size = "default",
}: AnimatedButtonProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);

  type RipplePoint = { clientX: number; clientY: number };

  const createRipple = (event: RipplePoint | MouseEvent<HTMLButtonElement>) => {
    const button = buttonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const rippleSize = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - rippleSize / 2;
    const y = event.clientY - rect.top - rippleSize / 2;

    const ripple = document.createElement("div");
    ripple.style.cssText = `
      position: absolute;
      width: ${rippleSize}px;
      height: ${rippleSize}px;
      left: ${x}px;
      top: ${y}px;
      background: rgba(255, 255, 255, 0.35);
      border-radius: 50%;
      transform: scale(0);
      animation: booth-ripple 0.6s linear;
      pointer-events: none;
      z-index: 1;
    `;

    button.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  };

  const sizeConfig = {
    small: {
      padding: "px-6 py-2",
      textSize: "text-lg",
      minHeight: "min-h-[40px]",
      minWidth: "min-w-[120px]",
    },
    default: {
      padding: "px-[13vw] py-4",
      textSize: "text-[4vw]",
      minHeight: "min-h-[60px]",
      minWidth: "min-w-[200px]",
    },
    large: {
      padding: "px-16 py-6",
      textSize: "text-2xl",
      minHeight: "min-h-[80px]",
      minWidth: "min-w-[250px]",
    },
  };

  const currentSize = sizeConfig[size] || sizeConfig.default;

  const buttonElement = (
    <button
      ref={buttonRef}
      className={cn(
        boothBtn(
          "relative z-[2] overflow-hidden touch-manipulation select-none capitalize",
          currentSize.padding,
          currentSize.minHeight,
          currentSize.minWidth,
        ),
        className,
      )}
      style={{ touchAction: "manipulation" }}
      onTouchStart={(event) => createRipple(event.touches[0])}
      onMouseDown={createRipple}
      onClick={onClick || undefined}
    >
      <span
        className={cn(
          "relative z-10 font-extrabold uppercase tracking-widest text-white",
          currentSize.textSize,
        )}
      >
        {text}
      </span>
      <style>{`
        @keyframes booth-ripple {
          0% { transform: scale(0); opacity: 0.7; }
          100% { transform: scale(4); opacity: 0; }
        }
      `}</style>
    </button>
  );

  if (to && to !== null) {
    return <Link href={to}>{buttonElement}</Link>;
  }

  return buttonElement;
};

export default AnimatedButton;