import { useId } from "react";
import { cn } from "@/lib/utils";

const BRIDGE_PATH = [
  "M30 57 C23 57 18 61 18 68 L16 128 C16 132 19 135 24 135 H216 C221 135 224 132 224 128 L222 68 C222 61 217 57 210 57 Z",
  "M34 135 V121 C34 101 44 88 58 88 C72 88 82 101 82 121 V135 Z",
  "M96 135 V116 C96 91 106 77 120 77 C134 77 144 91 144 116 V135 Z",
  "M158 135 V121 C158 101 168 88 182 88 C196 88 206 101 206 121 V135 Z",
].join(" ");

/** Gesher's hand-printed bridge mark. The artwork is inline so it stays crisp and needs no image request. */
export function GesherMark({ className, animated = false }: { className?: string; animated?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const leftClip = `gesher-left-${uid}`;
  const rightClip = `gesher-right-${uid}`;
  const tiles = `gesher-tiles-${uid}`;
  const stars = `gesher-stars-${uid}`;

  return (
    <svg
      viewBox="0 0 240 180"
      aria-hidden="true"
      focusable="false"
      className={cn("gesher-mark", animated && "gesher-mark--animated", className)}
    >
      <defs>
        <clipPath id={leftClip}>
          <rect width="120" height="180" />
        </clipPath>
        <clipPath id={rightClip}>
          <rect x="120" width="120" height="180" />
        </clipPath>
        <pattern id={tiles} width="56" height="36" patternUnits="userSpaceOnUse">
          <path
            d="M0 0H56 M0 18H56 M28 0V18 M14 18V36 M42 18V36"
            fill="none"
            stroke="#F8A17D"
            strokeWidth="1.5"
            opacity=".42"
          />
          <path
            d="M14 4 20 9 14 14 8 9Z M14 6.5 17 9 14 11.5 11 9Z M42 22 48 27 42 32 36 27Z M42 24.5 45 27 42 29.5 39 27Z"
            fill="none"
            stroke="#FFB38D"
            strokeWidth="1.1"
            strokeLinejoin="round"
            opacity=".5"
          />
        </pattern>
        <pattern id={stars} width="56" height="36" patternUnits="userSpaceOnUse">
          <path
            d="M0 0H56 M0 18H56 M28 0V18 M14 18V36 M42 18V36"
            fill="none"
            stroke="#6F9AC3"
            strokeWidth="1.5"
            opacity=".3"
          />
          <path
            d="M14 3 20 13H8Z M14 15 8 5H20Z M42 21 48 31H36Z M42 33 36 23H48Z"
            fill="none"
            stroke="#86ADD0"
            strokeWidth="1"
            strokeLinejoin="round"
            opacity=".38"
          />
        </pattern>
      </defs>

      <rect x="1" y="1" width="238" height="178" rx="30" fill="#FAF6EE" stroke="#EADDCE" strokeWidth="2" />

      <g className="gesher-mark__sun" fill="#F2B441" stroke="#F2B441" strokeLinecap="round">
        <circle cx="120" cy="27" r="9" stroke="none" />
        <path d="M120 9v5 M120 40v5 M102 27h5 M133 27h5 M107 14l4 4 M129 36l4 4 M133 14l-4 4 M111 36l-4 4" strokeWidth="3" />
      </g>

      <g className="gesher-mark__left" clipPath={`url(#${leftClip})`}>
        <path d={BRIDGE_PATH} fill="#E4572E" fillRule="evenodd" />
        <path d={BRIDGE_PATH} fill={`url(#${tiles})`} fillRule="evenodd" />
        <path d={BRIDGE_PATH} fill="none" stroke="#C94725" strokeWidth="2.4" strokeLinejoin="round" />
      </g>
      <g className="gesher-mark__right" clipPath={`url(#${rightClip})`}>
        <path d={BRIDGE_PATH} fill="#14477D" fillRule="evenodd" />
        <path d={BRIDGE_PATH} fill={`url(#${stars})`} fillRule="evenodd" />
        <path d={BRIDGE_PATH} fill="none" stroke="#0E3865" strokeWidth="2.4" strokeLinejoin="round" />
      </g>

      <path
        className="gesher-mark__water"
        d="M36 155 C55 146 73 164 93 155 C113 146 131 164 151 155 C171 146 189 164 208 155"
        fill="none"
        stroke="#2D6FA8"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
