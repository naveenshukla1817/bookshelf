import React from "react";

export function LanguageLogo({ slug, className = "h-6 w-6" }: { slug: string; className?: string }) {
  switch (slug) {
    case "python":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="pyBlue" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#387EB8" />
              <stop offset="100%" stopColor="#366994" />
            </linearGradient>
            <linearGradient id="pyYellow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE052" />
              <stop offset="100%" stopColor="#FFC331" />
            </linearGradient>
          </defs>
          <path
            fill="url(#pyBlue)"
            d="M63.4 10c-27.1 0-25.4 11.8-25.4 11.8v12.2h25.9v3.7H27.7S10 35.7 10 63.2c0 27.6 15.4 26.6 15.4 26.6h9.2V77s-.5-15.4 15.1-15.4h26s14.6.2 14.6-14.1V24.3S92.5 10 63.4 10zm-14.5 8.2a4.7 4.7 0 1 1 0 9.4 4.7 4.7 0 0 1 0-9.4z"
          />
          <path
            fill="url(#pyYellow)"
            d="M64.6 118c27.1 0 25.4-11.8 25.4-11.8V94H64.1v-3.7h36.2S118 92.3 118 64.8c0-27.6-15.4-26.6-15.4-26.6h-9.2V51s.5 15.4-15.1 15.4h-26S37.7 66.2 37.7 80.5v23.2S35.5 118 64.6 118zm14.5-8.2a4.7 4.7 0 1 1 0-9.4 4.7 4.7 0 0 1 0 9.4z"
          />
        </svg>
      );

    case "html":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <path fill="#E34F26" d="M19 114L9 8h110l-10 106-45 12z" />
          <path fill="#EF652A" d="M64 117l36.4-10.1L109 16H64z" />
          <path
            fill="#EBEBEB"
            d="M64 52.8H45.7L44.4 39H64V25.5H29.6l3.7 40.8H64zm0 35.1l-.1.1-15-4.1-1-10.7H34.4l1.8 21.1L64 102z"
          />
          <path
            fill="#FFFFFF"
            d="M64 52.8v13.5h17l-1.6 17.6-15.4 4.1V102l27.8-7.7 3.7-41.5zm0-27.3V39h33.2l1.2-13.5z"
          />
        </svg>
      );

    case "css":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <path fill="#1572B6" d="M19 114L9 8h110l-10 106-45 12z" />
          <path fill="#33A9DC" d="M64 117l36.4-10.1L109 16H64z" />
          <path
            fill="#FFFFFF"
            d="M64 52.2h18.3l1.3-14.1H64V24.5h34.4l-.3 3.7-3.4 37.8H64z"
          />
          <path
            fill="#EBEBEB"
            d="M64 87.9l-.1.1-15-4.1-1-10.7H34.4l1.8 21.1L64 102zM44.3 38.1L43 24.5H64v13.6zm19.7 14.1v13.6H45.6l-1.2-13.6z"
          />
          <path
            fill="#FFFFFF"
            d="M81.1 65.8l-1.7 18.1-15.4 4.1V102l27.8-7.7 2.5-28.5z"
          />
        </svg>
      );

    case "javascript":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <rect x="8" y="8" width="112" height="112" rx="14" fill="#F7DF1E" />
          <path
            fill="#18181B"
            d="M72.7 95.3c2.8 4.6 6.4 8 12.8 8 5.4 0 8.8-2.7 8.8-6.4 0-4.5-3.5-6-9.5-8.6l-3.3-1.4c-9.4-4-15.7-9-15.7-19.7 0-9.8 7.5-17.2 19.2-17.2 8.3 0 14.3 2.9 18.6 10.5l-10.2 6.5c-2.2-4-4.7-5.6-8.4-5.6-3.8 0-6.3 2.4-6.3 5.6 0 3.9 2.4 5.5 8.1 8l3.3 1.4c11.1 4.8 17.4 9.6 17.4 20.5 0 11.7-9.2 18.1-21.6 18.1-12.1 0-19.9-5.8-23.7-13.3l10.5-6.4zm-37.3 1c2 3.6 3.9 6.6 8.3 6.6 4.2 0 6.9-1.7 6.9-8.1V51h12.9v44c0 13.4-7.8 19.5-19.3 19.5-10.3 0-16.3-5.3-19.4-11.8l10.6-6.4z"
          />
        </svg>
      );

    case "c":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <path
            fill="#00599C"
            d="M115.4 36.2L67.6 8.6a7.2 7.2 0 0 0-7.2 0L12.6 36.2A7.2 7.2 0 0 0 9 42.4v55.2a7.2 7.2 0 0 0 3.6 6.2l47.8 27.6a7.2 7.2 0 0 0 7.2 0l47.8-27.6a7.2 7.2 0 0 0 3.6-6.2V42.4a7.2 7.2 0 0 0-3.6-6.2z"
          />
          <path
            fill="#004482"
            d="M115.4 103.8L67.6 131.4a7.2 7.2 0 0 1-7.2 0L12.6 103.8A7.2 7.2 0 0 1 9 97.6L64 70l55 27.6a7.2 7.2 0 0 1-3.6 6.2z"
          />
          <path
            fill="#659AD2"
            d="M115.4 36.2L64 70l55 27.6V42.4a7.2 7.2 0 0 0-3.6-6.2z"
          />
          <path
            fill="#FFFFFF"
            d="M64 103c-18.2 0-33-14.8-33-33s14.8-33 33-33c11.8 0 22.8 6.3 28.7 16.5l-14.3 8.3A16.5 16.5 0 1 0 64 86.5c6 0 11.4-3.2 14.4-8.3l14.3 8.3C86.8 96.7 75.8 103 64 103z"
          />
        </svg>
      );

    case "java":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <path
            fill="#5382A1"
            d="M47 93s-5.4 3.1 3.8 4.2c11.2 1.3 16.9 1.1 29.2-1.2 0 0 3.2 2 7.8 3.8-27.7 11.9-62.6-.7-40.8-6.8zm-3.4-15.4s-6 4.5 3.2 5.4c11.9 1.2 21.4 1.3 37.7-1.8 0 0 2.3 2.3 5.8 3.5-33.5 9.8-70.8.8-46.7-7.1z"
          />
          <path
            fill="#F89820"
            d="M70.6 58.2c6.8 7.8-1.8 14.9-1.8 14.9s17.3-8.9 9.4-20.1c-7.4-10.4-13.1-15.6 17.7-33.4 0 0-48.4 12.1-25.3 38.6z"
          />
          <path
            fill="#5382A1"
            d="M103.8 104.2s4 3.3-4.4 5.8c-16 4.8-66.5 6.3-80.5.2-5-2.2 4.4-5.2 7.4-5.9 3.1-.7 4.9-.5 4.9-.5-5.6-3.9-36.2 7.7-15.5 11 56.1 9.1 102.3-4.1 88.1-10.6zM49.6 62.6s-25.6 6.1-9.1 8.3c7 .9 20.9.7 33.9-.4 10.6-.9 21.2-2.8 21.2-2.8s-3.7 1.6-6.4 3.4c-26 6.8-76.2 3.7-61.8-3.3 12.2-5.9 22.2-5.2 22.2-5.2zM95.5 87.9c26.4-13.7 14.2-26.9 5.7-25.1-2.1.4-3 .8-3 .8s.8-1.2 2.3-1.8c16.8-5.9 29.7 17.4-5.4 26.7 0 0 .4-.4.4-.6z"
          />
          <path
            fill="#F89820"
            d="M78.6 8s14.6 14.6-13.9 37.1c-22.8 18-5.2 28.3-.1 40-13.3-12-23.1-22.6-16.5-32.4 9.6-14.4 36.2-21.4 30.5-44.7z"
          />
          <path
            fill="#5382A1"
            d="M52.3 121.3c25.3 1.6 64.2-.9 65.1-12.9 0 0-1.8 4.5-20.9 8.1-21.6 4.1-48.3 3.6-64.1 1 0 0 3.2 2.7 19.9 3.8z"
          />
        </svg>
      );

    case "cpp":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <path
            fill="#00599C"
            d="M115.4 36.2L67.6 8.6a7.2 7.2 0 0 0-7.2 0L12.6 36.2A7.2 7.2 0 0 0 9 42.4v55.2a7.2 7.2 0 0 0 3.6 6.2l47.8 27.6a7.2 7.2 0 0 0 7.2 0l47.8-27.6a7.2 7.2 0 0 0 3.6-6.2V42.4a7.2 7.2 0 0 0-3.6-6.2z"
          />
          <path
            fill="#004482"
            d="M115.4 103.8L67.6 131.4a7.2 7.2 0 0 1-7.2 0L12.6 103.8A7.2 7.2 0 0 1 9 97.6L64 70l55 27.6a7.2 7.2 0 0 1-3.6 6.2z"
          />
          <path
            fill="#659AD2"
            d="M115.4 36.2L64 70l55 27.6V42.4a7.2 7.2 0 0 0-3.6-6.2z"
          />
          <path
            fill="#FFFFFF"
            d="M54 99c-16 0-29-13-29-29s13-29 29-29c10.4 0 20 5.5 25.2 14.5l-12.5 7.3A14.5 14.5 0 1 0 54 84.5c5.2 0 10-2.8 12.6-7.3l12.5 7.3C74 93.5 64.4 99 54 99z"
          />
          <path
            fill="#FFFFFF"
            d="M90 66h-5v-5h-5v5h-5v5h5v5h5v-5h5zm19 0h-5v-5h-5v5h-5v5h5v5h5v-5h5z"
          />
        </svg>
      );

    case "git":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <path
            fill="#F05032"
            d="M120.7 58.3L69.7 7.3a7.9 7.9 0 0 0-11.2 0L47.9 17.9l13.4 13.4a9.4 9.4 0 0 1 11.9 12l12.9 12.9a9.4 9.4 0 1 1-5.6 5.3l-12-12v31.6a9.4 9.4 0 1 1-7.7-.3V48.5a9.4 9.4 0 0 1-5.1-12.3L42.5 23 7.3 58.3a7.9 7.9 0 0 0 0 11.2l51 51a7.9 7.9 0 0 0 11.2 0l51.2-51a7.9 7.9 0 0 0 0-11.2z"
          />
        </svg>
      );

    case "typescript":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <rect x="8" y="8" width="112" height="112" rx="14" fill="#3178C6" />
          <path
            fill="#FFFFFF"
            d="M27 61h34v10H49v39H37V71H27V61zm42.2 35.8c2.6 3.9 6.6 6.4 12.1 6.4 4.9 0 8.1-2.1 8.1-5.4 0-3.5-2.8-5-9.5-7.7l-3.4-1.4c-9-3.7-14.3-8.3-14.3-17.6 0-9.1 7.1-15.6 17.7-15.6 7.7 0 13.3 2.6 17.3 9.4l-9.5 6.1c-2.1-3.6-4.4-5-7.8-5-3.4 0-5.7 2.1-5.7 5 0 3.4 2.2 4.8 7.6 7.1l3.4 1.4c10.6 4.4 16 8.9 16 18.6 0 10.6-8.4 16.5-19.8 16.5-11.1 0-18.3-5.2-21.8-12.1l9.6-6.3z"
          />
        </svg>
      );

    case "react":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <circle cx="64" cy="64" r="11" fill="#61DAFB" />
          <g fill="none" stroke="#61DAFB" strokeWidth="6">
            <ellipse cx="64" cy="64" rx="52" ry="20" />
            <ellipse cx="64" cy="64" rx="52" ry="20" transform="rotate(60 64 64)" />
            <ellipse cx="64" cy="64" rx="52" ry="20" transform="rotate(120 64 64)" />
          </g>
        </svg>
      );

    case "sql":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <ellipse cx="64" cy="28" rx="44" ry="15" fill="#F97316" />
          <path fill="#EA580C" d="M20 28v24c0 8.3 19.7 15 44 15s44-6.7 44-15V28c0 8.3-19.7 15-44 15s-44-6.7-44-15z" />
          <path fill="#C2410C" d="M20 56v24c0 8.3 19.7 15 44 15s44-6.7 44-15V56c0 8.3-19.7 15-44 15s-44-6.7-44-15z" />
          <path fill="#9A3412" d="M20 84v20c0 8.3 19.7 15 44 15s44-6.7 44-15V84c0 8.3-19.7 15-44 15s-44-6.7-44-15z" />
        </svg>
      );

    case "rest-apis":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <rect x="10" y="10" width="108" height="108" rx="22" fill="#059669" />
          <path
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M44 38c-9 0-12 5-12 13v7c0 4-3 6-7 6 4 0 7 2 7 6v7c0 8 3 13 12 13m40-52c9 0 12 5 12 13v7c0 4 3 6 7 6-4 0-7 2-7 6v7c0 8-3 13-12 13M52 64h24m-8-10l10 10-10 10"
          />
        </svg>
      );

    case "linux":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <rect x="8" y="16" width="112" height="96" rx="16" fill="#18181B" stroke="#F59E0B" strokeWidth="7" />
          <path
            fill="none"
            stroke="#F59E0B"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M32 48l22 18-22 18m34 0h28"
          />
        </svg>
      );

    case "dsa":
      return (
        <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
          <g stroke="#C084FC" strokeWidth="7" strokeLinecap="round">
            <line x1="64" y1="28" x2="34" y2="66" />
            <line x1="64" y1="28" x2="94" y2="66" />
            <line x1="34" y1="66" x2="20" y2="100" />
            <line x1="34" y1="66" x2="48" y2="100" />
            <line x1="94" y1="66" x2="106" y2="100" />
          </g>
          <circle cx="64" cy="26" r="13" fill="#A855F7" />
          <circle cx="34" cy="66" r="11" fill="#A855F7" />
          <circle cx="94" cy="66" r="11" fill="#A855F7" />
          <circle cx="20" cy="100" r="9" fill="#E9D5FF" />
          <circle cx="48" cy="100" r="9" fill="#E9D5FF" />
          <circle cx="106" cy="100" r="9" fill="#E9D5FF" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
  }
}
