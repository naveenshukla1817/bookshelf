const DELAY = {
  b1: "0.9s",
  b2: "1.05s",
  b3drop: "1.2s",
  b3tilt: "1.8s",
  c1: "1.5s",
  c2: "1.7s",
  c3: "1.85s",
  divider: "2s",
  w1: "2.2s",
  w2: "2.5s",
};

export function CodeShelfLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex justify-center ${className}`}>
      <svg
        viewBox="218 262 1100 450"
        role="img"
        aria-label="Code Shelf logo"
        className="cs-logo h-auto w-full max-w-lg"
      >
        <defs>
          <linearGradient id="csShelfGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#eab308" />
            <stop offset="52%" stopColor="#FF9500" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
        </defs>
        <g className="cs-b1"><rect x="358" y="456" width="51" height="121" rx="4" fill="#d9e021" /></g>
        <g className="cs-b2"><rect x="425" y="462" width="54" height="115" rx="4" fill="#FF9500" /></g>
        <g className="cs-b3drop" style={{ animationDelay: DELAY.b3drop }}>
          <g transform="translate(557 577)"><g className="cs-b3tilt"><rect x="-45" y="-100" width="45" height="100" rx="4" fill="#a855f7" /></g></g>
        </g>
        <path className="cs-shelf" pathLength={1} d="M408 366H357A36 36 0 0 0 321 402V576A36 36 0 0 0 357 612H614" fill="none" stroke="#f5f6f8" strokeWidth={32} />
        <g className="cs-code" fill="none" stroke="#f5f6f8" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round">
          <path className="cs-stroke cs-c1" pathLength={1} d="M478 360L446 392L479 424" />
          <path className="cs-stroke cs-c2" pathLength={1} d="M543 343L508 435" />
          <path className="cs-stroke cs-c3" pathLength={1} d="M575 359L606 391L574 423" />
        </g>
        <rect className="cs-divider" x="679" y="345" width="8" height="287" rx="2" fill="#2c3550" />
        <text className="cs-word cs-w1" style={{ animationDelay: DELAY.w1 }} x="752" y="468" fontFamily="Outfit, Poppins, Segoe UI, Arial, sans-serif" fontWeight={700} fontSize={190} fill="#f5f6f8">
          {"Code".split("").map((ch, i) => <tspan key={i} className="cs-letter" style={{ animationDelay: `calc(${DELAY.w1} + ${i} * 0.08s)` }}>{ch}</tspan>)}
        </text>
        <text className="cs-word cs-w2" style={{ animationDelay: DELAY.w2 }} x="752" y="635" fontFamily="Outfit, Poppins, Segoe UI, Arial, sans-serif" fontWeight={700} fontSize={190} fill="url(#csShelfGrad)">
          {"Shelf".split("").map((ch, i) => <tspan key={i} className="cs-letter" style={{ animationDelay: `calc(${DELAY.w2} + ${i} * 0.08s)` }}>{ch}</tspan>)}
        </text>
      </svg>
    </div>
  );
}
