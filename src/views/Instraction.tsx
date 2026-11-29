"use client";

import { useRouter } from "next/navigation";
import Logo from "../component/Logo";
import BoothButton from "../component/BoothButton";
import BoothScene from "../component/BoothScene";

function Instruction() {
  const router = useRouter();

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-evenly overflow-hidden">
      <BoothScene />

      <div className="flex flex-col justify-evenly items-center w-full flex-1 relative z-[2] text-white px-4 py-8">
        <Logo />

        <div className="flex max-w-2xl flex-col items-center rounded-2xl border border-[#ffd7b8] bg-[#fff8f1] px-10 py-12 text-center ring-1 ring-[#ffd2b0] ring-offset-8 ring-offset-[#fff1e4]">
          <p className="mb-2 text-2xl font-semibold tracking-wide text-[#c2410c]">
            orange beach
          </p>
          <h1
            className="mb-4 text-[3.5rem] md:text-[5rem] font-bold bg-clip-text text-transparent leading-tight"
            style={{
              backgroundImage: "linear-gradient(90deg, #FF5900, #411517, #ff8c4d, #FF5900)",
              backgroundSize: "200% 100%",
              animation: "gradient-shift 2.5s linear infinite",
            }}
          >
            Welcome!
          </h1>
          <p className="text-[#FF5900] text-2xl md:text-3xl font-semibold mb-2">
            to the Talabat Photo Booth
          </p>
          <p className="text-[#411517] text-xl md:text-2xl mt-4 leading-relaxed">
            Capture your moment and take home a memory!
          </p>
        </div>

        <div className="flex justify-center items-center">
          <BoothButton size="lg" onClick={() => router.push("/capture")}>
            Take a Photo
          </BoothButton>
        </div>
      </div>

      <style>{`
        @keyframes gradient-shift {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
      `}</style>
    </div>
  );
}

export default Instruction;