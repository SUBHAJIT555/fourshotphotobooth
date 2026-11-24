"use client";

import Link from "next/link";
import Logo from "../component/Logo";
import { boothBtn, boothBtnLg } from "../utils/boothButton";

function SubmitOrRetake() {
  return (
    <div className="flex flex-col items-center w-full h-screen justify-evenly">
      <Logo />
      <div className="w-1/2 captureArea h-1/2 bg-zinc-700 rounded-2xl"></div>

      <div className="flex items-center justify-center gap-6">
        <Link href="/capture">
          <button className={boothBtn(boothBtnLg, "capitalize tracking-tight")}>
            reatake
          </button>
        </Link>
        <Link href="/avatar">
          <button className={boothBtn(boothBtnLg, "capitalize tracking-tight")}>
            submit
          </button>
        </Link>
      </div>
    </div>
  );
}

export default SubmitOrRetake;