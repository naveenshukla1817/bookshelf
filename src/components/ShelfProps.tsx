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

export function ShelfPothos({ align = "left" }: { align?: "left" | "right" }) {
  const isRight = align === "right";
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative hidden shrink-0 select-none items-end lg:flex ${
        isRight ? "ml-3" : "mr-3"
      }`}
    >
      <svg
        viewBox="0 0 92 108"
        className={`h-24 w-20 overflow-visible drop-shadow-[-5px_4px_10px_rgba(0,0,0,0.55)] ${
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

export function ShelfDeskProps() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none ml-3 hidden shrink-0 select-none items-end gap-2.5 lg:flex"
    >
      {/* Small stacked hardcover reference books + matte ceramic mug */}
      <div className="flex flex-col items-center drop-shadow-[-5px_4px_10px_rgba(0,0,0,0.55)]">
        {/* Minimal ceramic mug resting on stacked books */}
        <div className="relative mb-0.5 flex items-center">
          <div className="h-6 w-6 rounded-b-md rounded-t-sm border border-zinc-600/40 bg-[#d8d3c8] shadow-[inset_-3px_0_6px_rgba(0,0,0,0.2)]" />
          <div className="-ml-0.5 h-3.5 w-2 rounded-r-full border-2 border-l-0 border-[#c9c3b6]" />
        </div>
        {/* Stacked book 1 */}
        <div className="h-3.5 w-20 rounded-sm border border-white/10 bg-[#3a4a3f] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]" />
        {/* Stacked book 2 */}
        <div className="h-4 w-24 rounded-sm border border-white/10 bg-[#7a4b3a] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]" />
      </div>
    </div>
  );
}
