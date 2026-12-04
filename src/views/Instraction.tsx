"use client";

import { useRouter } from "next/navigation";
import PageBackground from "../assets/bigscreen_bg_and_logo/bigscree_bg.png";
import Wordmark from "../assets/bigscreen_bg_and_logo/orangebooth.svg";
import WelcomeCard from "../assets/NewUI/welcome-01-01.svg";
import TakePhotoButton from "../assets/NewUI/take a photo-01.svg";

function Instruction() {
  const router = useRouter();

  return (
    <div className="relative h-screen min-h-screen w-full overflow-hidden">
      <img
        src={PageBackground}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      <div className="relative z-10 h-full">
        <img
          src={Wordmark}
          alt="The Orange Booth by talabat"
          className="absolute left-1/2 top-[8vh] h-auto w-[58vw] max-w-[640px] -translate-x-1/2"
        />
        <img
          src={WelcomeCard}
          alt="Welcome! to the talabat Photobooth. Capture your moment and take home a memory!"
          className="absolute left-1/2 top-[36vh] h-auto w-[86vw] max-w-[980px] -translate-x-1/2 [filter:drop-shadow(0_12px_16px_rgba(74,13,16,0.16))]"
        />
        <button
          type="button"
          aria-label="TAKE A PHOTO"
          onClick={() => router.push("/capture")}
          className="absolute left-1/2 top-[78vh] w-[64vw] max-w-[720px] -translate-x-1/2 bg-transparent active:translate-y-1"
        >
          <img
            src={TakePhotoButton}
            alt=""
            className="h-auto w-full [filter:drop-shadow(0_14px_10px_rgba(74,13,16,0.38))]"
          />
        </button>
      </div>
    </div>
  );
}

export default Instruction;
