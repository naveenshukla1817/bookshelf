"use client";
import { useState } from "react";
import { BookLink } from "./BookLink";

export function SunlightOverlay() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
      {/* Recessed inner wall shadow under the top frame */}
      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/45 to-transparent" />
      {/* Side wall ambient depth (slightly darker on left wall away from window) */}
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-black/35 to-transparent" />

      {/* Natural angled afternoon sunlight + window-slat shadows from top-right */}
      <div
        className="absolute -right-24 -top-20 h-[140%] w-[78%] opacity-90"
        style={{
          transform: "rotate(-26deg)",
          maskImage: "radial-gradient(ellipse 68% 62% at 54% 46%, black 22%, rgba(0,0,0,0.45) 58%, transparent 82%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 68% 62% at 54% 46%, black 22%, rgba(0,0,0,0.45) 58%, transparent 82%)",
          backgroundImage:
            "repeating-linear-gradient(180deg, rgba(255,244,222,0.068) 0px, rgba(255,244,222,0.055) 26px, rgba(0,0,0,0.02) 30px, rgba(0,0,0,0.02) 52px, rgba(255,242,216,0.05) 56px, rgba(255,242,216,0.045) 84px)",
        }}
      />

      {/* Soft bounced daylight on upper wall near right window */}
      <div
        className="absolute right-0 top-0 h-72 w-[52%]"
        style={{
          background:
            "radial-gradient(ellipse at 88% 14%, rgba(255,243,218,0.075), rgba(255,238,205,0.025) 48%, transparent 76%)",
        }}
      />

      {/* Subtle pinprick specular light motes along the upper wall */}
      <span className="absolute right-[18%] top-7 h-1 w-1 rounded-full bg-[#fff5df]/25" />
      <span className="absolute right-[29%] top-11 h-1.5 w-1.5 rounded-full bg-[#fff5df]/15 blur-[0.5px]" />
      <span className="absolute left-[31%] top-6 h-1 w-1 rounded-full bg-[#fff5df]/15" />
      <span className="absolute right-[12%] top-[52%] h-1 w-1 rounded-full bg-[#fff5df]/20" />
    </div>
  );
}

export function UnderShelfBrackets() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative mx-auto flex w-full max-w-3xl justify-between px-12 sm:px-20">
      {[0, 1].map((idx) => (
        <div key={idx} className="flex flex-col items-center">
          {/* Steel shelf bracket triangle/brace under wood plank */}
          <div className="h-2.5 w-3.5 rounded-b-sm border-x border-b border-zinc-700/60 bg-[#1b1b1e] shadow-[0_4px_10px_rgba(0,0,0,0.6)]" />
          {/* Vertical wall track rail */}
          <div className="h-7 w-1.5 rounded-b-sm border-x border-b border-zinc-800/80 bg-[#17171a] opacity-80">
            <span className="mx-auto mt-1.5 block h-1 w-0.5 rounded-full bg-zinc-600/60" />
            <span className="mx-auto mt-1.5 block h-1 w-0.5 rounded-full bg-zinc-600/60" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ShelfLamp() {
  const [lit, setLit] = useState(true);

  return (
    <button
      type="button"
      onClick={() => setLit((v) => !v)}
      aria-pressed={lit}
      aria-label={lit ? "Turn shelf lamp off" : "Turn shelf lamp on"}
      title={lit ? "Click to switch lamp off" : "Click to switch lamp on"}
      className="group relative flex h-44 w-20 shrink-0 cursor-pointer select-none items-end justify-center focus:outline-none"
    >
      {/* Conical downward warm light beam (outer blur avoids hard clip edge) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-[14%] top-[52px] h-32 w-24 blur-[7px] transition-opacity duration-300 ${
          lit ? "opacity-100" : "opacity-0"
        }`}
      >
        <span
          className="block h-full w-full"
          style={{
            clipPath: "polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)",
            background:
              "linear-gradient(180deg, rgba(255,212,140,0.24) 0%, rgba(255,194,108,0.10) 52%, rgba(255,180,90,0.03) 86%, transparent 100%)",
          }}
        />
      </span>

      {/* Warm light pool resting on top of the walnut plank */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-0.5 left-[20%] h-2 w-24 rounded-full bg-[#ffd28e]/25 blur-[4px] transition-opacity duration-300 ${
          lit ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Mid-century matte black & brushed brass desk lamp */}
      <svg
        viewBox="0 0 84 176"
        className="relative z-10 h-44 w-20 overflow-visible drop-shadow-[-6px_4px_12px_rgba(0,0,0,0.62)]"
        fill="none"
      >
        {/* Warm filament halo right beneath the shade lip */}
        <circle
          cx="54"
          cy="56"
          r="15"
          fill="url(#lampBulbGlow)"
          className={`transition-opacity duration-300 ${lit ? "opacity-100" : "opacity-0"}`}
        />

        {/* Slender arched steel & brass stem */}
        <path
          d="M27 166V74C27 42 48 31 54 44"
          stroke="#26262b"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M27 166V74C27 42 48 31 54 44"
          stroke="#ffffff"
          strokeOpacity="0.1"
          strokeWidth="1"
          strokeLinecap="round"
        />
        {/* Brass articulation knuckle */}
        <circle cx="30" cy="52" r="2.6" fill="#b7894c" />

        {/* Inner brushed brass shade reflector */}
        <ellipse
          cx="54"
          cy="53"
          rx="14"
          ry="4.2"
          transform="rotate(-12 54 53)"
          fill={lit ? "#d49b52" : "#5a462d"}
          className="transition-colors duration-300"
        />
        {/* Filament bulb */}
        <circle
          cx="54"
          cy="54.5"
          r="3.2"
          fill={lit ? "#fff1cc" : "#52525b"}
          className="transition-colors duration-300"
        />

        {/* Matte charcoal bell shade */}
        <path
          d="M39 54C39 41.5 46.2 36 53.5 36C61.5 36 67 42.5 68.5 51.5L39 54Z"
          fill="#1b1b1f"
          stroke="#323238"
          strokeWidth="1"
        />
        {/* Subtle brass finial cap at top of shade */}
        <rect x="51" y="33.5" width="5" height="3" rx="1.2" fill="#b7894c" />
        {/* Fine specular rim facing right afternoon light */}
        <path
          d="M59 38.5C63.5 40.5 66 44.5 67 49.5"
          stroke="#ffffff"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Weighted matte iron base + brass collar */}
        <rect x="22" y="164" width="10" height="4" rx="1.5" fill="#a87c43" />
        <path
          d="M12 175C12 170.5 16 168 27 168C38 168 42 170.5 42 175H12Z"
          fill="#19191d"
          stroke="#2f2f36"
          strokeWidth="1"
        />
        <line x1="16" y1="170.5" x2="38" y2="170.5" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1" />

        <defs>
          <radialGradient id="lampBulbGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(54 55) rotate(90) scale(16)">
            <stop stopColor="#ffe7b3" stopOpacity="0.55" />
            <stop offset="0.55" stopColor="#ffb85c" stopOpacity="0.18" />
            <stop offset="1" stopColor="#ffb85c" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
    </button>
  );
}

export function ShelfPothos({ align = "left" }: { align?: "left" | "right" }) {
  const isRight = align === "right";
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative hidden shrink-0 select-none items-end lg:flex ${
        isRight ? "ml-3" : "mr-2"
      }`}
    >
      <svg
        viewBox="0 0 92 108"
        className={`h-[88px] w-[72px] overflow-visible drop-shadow-[-5px_4px_10px_rgba(0,0,0,0.55)] ${
          isRight ? "-scale-x-100" : ""
        }`}
        fill="none"
      >
        {/* Back leaves */}
        <path d="M36 52C26 36 28 20 40 16C48 26 46 42 36 52Z" fill="#233d27" />
        <path d="M46 50C54 32 68 24 76 30C70 44 58 50 46 50Z" fill="#2a4a2f" />
        <path d="M42 46C34 26 42 10 54 8C60 22 54 38 42 46Z" fill="#325937" />
        {/* Trailing vine draping over the plank edge */}
        <path d="M28 54C16 62 12 80 18 98" stroke="#2c4c31" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M22 64C10 66 4 74 8 82C16 82 22 74 22 64Z" fill="#3a6840" />
        <path d="M16 82C6 86 4 95 11 102C18 99 20 90 16 82Z" fill="#2f5634" />
        {/* Front sunlit leaves */}
        <path d="M48 54C60 44 76 44 82 54C72 62 58 60 48 54Z" fill="#417247" />
        <path d="M33 56C22 44 10 46 6 56C16 64 26 62 33 56Z" fill="#36613c" />
        {/* Subtle leaf veins */}
        <path d="M43 44C46 31 50 20 53 12" stroke="#538a59" strokeWidth="0.9" strokeOpacity="0.45" strokeLinecap="round" />
        <path d="M51 54C62 52 71 52 78 54" stroke="#5e9864" strokeWidth="0.9" strokeOpacity="0.45" strokeLinecap="round" />
        {/* Matte stoneware / terracotta pot */}
        <path d="M24 56H62L57 98C56.6 101.2 53.9 103.5 50.7 103.5H35.3C32.1 103.5 29.4 101.2 29 98L24 56Z" fill="#7c4a34" />
        <rect x="21" y="51" width="44" height="7" rx="2.5" fill="#8d563d" />
        {/* Soft highlight on right side facing afternoon sun */}
        <path d="M53 58H60L55.5 98C55.2 100.2 53.4 102 51.2 102H47.5L53 58Z" fill="#ffffff" fillOpacity="0.09" />
      </svg>
    </div>
  );
}

export function ShelfDeskProps({
  lastBook,
}: {
  lastBook?: { title: string; href: string } | null;
}) {
  const cupInner = (
    <>
      {/* Dark matte label revealed cleanly on hover/focus */}
      <div
        role="tooltip"
        className="pointer-events-none absolute bottom-full right-0 mb-3 origin-bottom-right translate-y-1 rounded-lg border border-zinc-700/80 bg-[#18181b]/95 px-2.5 py-1.5 text-left opacity-0 shadow-[0_10px_24px_rgba(0,0,0,0.65)] backdrop-blur-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
      >
        <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
          {lastBook ? "Last opened" : "Coffee break"}
        </span>
        <span className="mt-0.5 block max-w-[180px] truncate whitespace-nowrap text-xs font-bold text-zinc-100">
          {lastBook ? lastBook.title : "Open any book"}
        </span>
      </div>

      {/* Contact shadow under mug shrinks when cup lifts */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-3 w-20 -translate-x-1/2 rounded-full bg-black/55 blur-[3px] transition-all duration-300 group-hover:scale-75 group-hover:opacity-35 group-focus-visible:scale-75 group-focus-visible:opacity-35"
      />

      {/* Lifting ceramic mug + subtle brew steam */}
      <div className="relative flex flex-col items-center transition-transform duration-300 ease-out group-hover:-translate-y-5 group-hover:-rotate-[4deg] group-focus-visible:-translate-y-5 group-focus-visible:-rotate-[4deg]">
        <svg
          viewBox="0 0 28 18"
          aria-hidden="true"
          className="pointer-events-none -mb-2 h-14 w-24 overflow-visible"
          fill="none"
        >
          <path
            d="M8 16C6.5 12.5 9.5 10 8 6.5C7 4 8.5 2 9.5 1"
            stroke="#e7e1d5"
            strokeWidth="1.15"
            strokeLinecap="round"
            className="cup-steam-1"
          />
          <path
            d="M14 16C15.5 12.5 12.5 9.5 14 6C15 3.5 13.5 1.8 12.8 0.8"
            stroke="#e7e1d5"
            strokeWidth="1.25"
            strokeLinecap="round"
            className="cup-steam-2"
          />
          <path
            d="M20 16C18.8 13 21 10.5 19.8 7.2C19 5 20.2 3 21 1.5"
            stroke="#e7e1d5"
            strokeWidth="1.1"
            strokeLinecap="round"
            className="cup-steam-3"
          />
        </svg>

        <div className="relative flex items-center">
          <div className="relative h-24 w-24 overflow-hidden rounded-b-2xl rounded-t-md border-2 border-zinc-600/40 bg-[#d8d3c8] shadow-[inset_-10px_0_18px_rgba(0,0,0,0.22)]">
            {/* Subtle dark roast brew edge at the rim */}
            <span className="absolute inset-x-2 top-2 h-1.5 rounded-full bg-[#3b2618]/75" />
          </div>
          <div className="-ml-1.5 h-14 w-7 rounded-r-full border-[6px] border-l-0 border-[#c9c3b6]" />
        </div>
      </div>
    </>
  );

  return (
    <div className="ml-3 hidden shrink-0 select-none items-end gap-2.5 lg:flex">
      {/* Small stacked hardcover reference books + interactive ceramic mug */}
      <div className="flex flex-col items-center drop-shadow-[-5px_4px_10px_rgba(0,0,0,0.55)]">
        {lastBook ? (
          <BookLink
            href={lastBook.href}
            aria-label={`Resume last opened book: ${lastBook.title}`}
            className="group relative mb-0.5 flex cursor-pointer items-end focus:outline-none"
          >
            {cupInner}
          </BookLink>
        ) : (
          <div
            tabIndex={0}
            aria-label="No recent book opened"
            className="group relative mb-0.5 flex cursor-default items-end focus:outline-none"
          >
            {cupInner}
          </div>
        )}
        {/* Stacked book 1 */}
        <div className="h-4 w-32 rounded-sm border border-white/10 bg-[#3a4a3f] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]" />
        {/* Stacked book 2 */}
        <div className="h-5 w-36 rounded-sm border border-white/10 bg-[#7a4b3a] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]" />
      </div>
    </div>
  );
}
