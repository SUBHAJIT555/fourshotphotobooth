"use client";

import { useRouter } from "next/navigation";
import HomeBackground from "../assets/NewUI/homepagebg.png";
import Wordmark from "../assets/NewUI/orange beach by talabat-01.svg";
import StartButton from "../assets/NewUI/start-01.svg";

function Home() {
  const router = useRouter();

  return (
    <div className="relative h-screen min-h-screen w-full overflow-hidden">
      <img
        src={HomeBackground}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      <div className="relative z-10 flex h-full flex-col items-center">
        <img
          src={Wordmark}
          alt="orange beach by talabat"
          className="mt-[20vh] h-auto w-[62vw] max-w-[680px]"
        />
        <button
          type="button"
          aria-label="START"
          onClick={() => router.push("/instruction")}
          className="mt-[calc(9vh+120px)] w-[56vw] max-w-[600px] bg-transparent active:translate-y-1"
        >
          <img
            src={StartButton}
            alt=""
            className="h-auto w-full [filter:drop-shadow(0_14px_10px_rgba(74,13,16,0.38))]"
          />
        </button>
      </div>
    </div>
  );
}

export default Home;
