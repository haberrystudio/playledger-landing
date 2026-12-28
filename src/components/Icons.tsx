import type { UnitKind } from "@/lib/playledger-data";

export function SvgSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="dith" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="3" height="3" fill="#04140f" opacity=".38" />
          <rect x="3" y="3" width="3" height="3" fill="#04140f" opacity=".38" />
        </pattern>
        <clipPath id="cp-coin">
          <circle cx="60" cy="60" r="44" />
        </clipPath>
        <clipPath id="cp-ball">
          <circle cx="60" cy="60" r="42" />
        </clipPath>
      </defs>
      <symbol id="i-coin" viewBox="0 0 120 120">
        <circle cx="65" cy="67" r="44" fill="#04140f" />
        <circle cx="60" cy="60" r="44" fill="#ffcf3d" stroke="#04140f" strokeWidth="5" />
        <g clipPath="url(#cp-coin)">
          <path d="M104 20v90H20z" fill="url(#dith)" />
        </g>
        <circle cx="60" cy="60" r="31" fill="none" stroke="#04140f" strokeWidth="4" strokeDasharray="7 6" />
        <path
          d="M46 42h30M46 54h30M48 42c22 0 22 22 0 22h-2l26 22"
          fill="none"
          stroke="#04140f"
          strokeWidth="7"
          strokeLinecap="square"
          strokeLinejoin="round"
        />
        <path d="M30 40a34 34 0 0 1 14-14" fill="none" stroke="#fff6d2" strokeWidth="5" strokeLinecap="round" />
      </symbol>
      <symbol id="i-ball" viewBox="0 0 120 120">
        <circle cx="65" cy="67" r="42" fill="#04140f" />
        <circle cx="60" cy="60" r="42" fill="#ff6a5c" stroke="#04140f" strokeWidth="5" />
        <g clipPath="url(#cp-ball)">
          <path d="M102 24v90H20z" fill="url(#dith)" />
        </g>
        <ellipse cx="44" cy="40" rx="13" ry="9" fill="#fff" opacity=".9" transform="rotate(-35 44 40)" />
        <rect x="76" y="72" width="8" height="8" fill="#04140f" />
        <rect x="84" y="80" width="8" height="8" fill="#04140f" opacity=".5" />
      </symbol>
      <symbol id="i-chai" viewBox="0 0 120 120">
        <g stroke="#04140f" strokeWidth="5" strokeLinejoin="round">
          <path d="M12 76h36l-4 36H16z" fill="#bfe6f3" />
          <path d="M13.5 88h33l-2.5 24H16z" fill="#ff9a3d" stroke="none" />
          <path d="M68 76h36l-4 36H72z" fill="#bfe6f3" />
          <path d="M69.5 88h33l-2.5 24H72z" fill="#ff9a3d" stroke="none" />
          <path d="M40 34h36l-4 36H44z" fill="#bfe6f3" />
          <path d="M41.5 46h33l-2.5 24H44z" fill="#ff9a3d" stroke="none" />
          <path d="M12 76h36l-4 36H16z" fill="none" />
          <path d="M68 76h36l-4 36H72z" fill="none" />
          <path d="M40 34h36l-4 36H44z" fill="none" />
        </g>
        <path d="M20 100h20l-1 8H21z M76 100h20l-1 8H77z M48 58h20l-1 8H49z" fill="url(#dith)" />
        <path
          d="M52 22c-6-5 6-9 0-15M64 22c-6-5 6-9 0-15"
          fill="none"
          stroke="#e9f2ec"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </symbol>
      <symbol id="i-chalk" viewBox="0 0 120 120">
        <path d="M10 106 86 30" stroke="#04140f" strokeWidth="21" strokeLinecap="butt" />
        <path d="M10 106 86 30" stroke="#ffcf3d" strokeWidth="11" />
        <path d="M10 106 38 78" stroke="#ff6a5c" strokeWidth="11" />
        <path d="M86 30 98 18" stroke="#04140f" strokeWidth="21" strokeLinecap="butt" />
        <path d="M86 30 98 18" stroke="#79d7f4" strokeWidth="11" />
        <g stroke="#04140f" strokeWidth="5" strokeLinejoin="round">
          <path d="M62 76h40v40H62z" fill="#04140f" transform="translate(5 5)" stroke="none" />
          <path d="M62 76h40v40H62z" fill="#79d7f4" />
          <path d="M62 76l8-8h40l-8 8z" fill="#d9f4fc" />
        </g>
        <path d="M62 96h40v20H62z" fill="url(#dith)" />
        <rect x="76" y="84" width="10" height="10" fill="#04140f" />
      </symbol>
      <symbol id="i-tag" viewBox="0 0 120 120">
        <path d="M18 30h92v66H18z" fill="#04140f" transform="translate(5 6)" />
        <path d="M18 30h92v66H18z" fill="#062319" stroke="#04140f" strokeWidth="5" strokeLinejoin="round" />
        <path d="M18 30h92v10H18z" fill="#ffcf3d" />
        <path d="M24 52h8v8h-8zM38 52h8v8h-8zM52 52h8v8h-8zM66 52h8v8h-8z" fill="#ffcf3d" />
        <path d="M80 52h8v8h-8z M94 52h8v8h-8z" fill="none" stroke="#e9f2ec" strokeWidth="2" />
        <path d="M24 72h8v8h-8zM38 72h8v8h-8z" fill="#ff6a5c" />
        <path d="M52 72h8v8h-8zM66 72h8v8h-8zM80 72h8v8h-8zM94 72h8v8h-8z" fill="none" stroke="#e9f2ec" strokeWidth="2" />
        <circle cx="30" cy="35" r="7" fill="#031510" stroke="#04140f" strokeWidth="4" />
        <circle cx="30" cy="35" r="3" fill="#e9f2ec" />
        <path d="M30 35C20 20 14 12 8 10" fill="none" stroke="#04140f" strokeWidth="5" strokeLinecap="round" />
        <path d="M18 88h92v8H18z" fill="url(#dith)" />
      </symbol>
      <symbol id="i-token" viewBox="0 0 120 120">
        <g transform="translate(4 5)" fill="#04140f">
          <path d="M35 8h18v9h-18zM26 17h36v9h-36zM17 26h54v9h-54zM8 35h72v9h-72zM17 44h54v9h-54zM26 53h36v9h-36zM35 62h18v9h-18z" />
          <path d="M84 6h8v8h-8zM76 14h24v8h-24zM84 22h8v8h-8z" />
          <path d="M72 70h32v8h-32zM72 78h32v8h-32zM72 86h32v8h-32zM72 94h32v8h-32z" />
        </g>
        <path
          d="M35 8h18v9h-18zM26 17h36v9h-36zM17 26h54v9h-54zM8 35h72v9h-72zM17 44h54v9h-54zM26 53h36v9h-36zM35 62h18v9h-18z"
          fill="#79d7f4"
          stroke="#04140f"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M35 8h9v9h-9zM26 17h18v9h-18zM17 26h18v9h-18z" fill="#e8fbff" />
        <path d="M44 44h27v9h-18v9h-9z" fill="url(#dith)" />
        <path d="M84 6h8v8h-8zM76 14h24v8h-24zM84 22h8v8h-8z" fill="#ffcf3d" stroke="#04140f" strokeWidth="3" strokeLinejoin="round" />
        <path d="M72 70h32v32H72z" fill="#ff6a5c" stroke="#04140f" strokeWidth="3" strokeLinejoin="round" />
        <path d="M72 94h32v8H72z" fill="url(#dith)" />
        <path d="M78 76h8v8h-8z" fill="#ffd0ca" />
      </symbol>
    </svg>
  );
}

export function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.5 11.5a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.6-4.5A8.4 8.4 0 1 1 20.5 11.5Z" />
      <path
        d="M9 9.5c.4 2.3 2.3 4.3 5 5l1.2-1.2-1.9-1-.8.7c-.8-.4-1.5-1.1-1.9-1.9l.7-.8-1-1.9Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 4.5v15l13-7.5z" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function PowerIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 3v8" />
      <path d="M6.3 6.8a8 8 0 1 0 11.4 0" />
    </svg>
  );
}

export function UnitIcon({ kind }: { kind: UnitKind }) {
  if (kind === "Snooker") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="3" fill="currentColor" />
      </svg>
    );
  }
  if (kind === "PlayStation") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7 8h10a4 4 0 0 1 4 4v1.5a3 3 0 0 1-5.2 2L14.5 14h-5l-1.3 1.5A3 3 0 0 1 3 13.5V12a4 4 0 0 1 4-4Z" />
        <path d="M8 10.5v2M7 11.5h2" />
      </svg>
    );
  }
  if (kind === "Xbox") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7 8h10a4 4 0 0 1 4 4v1.5a3 3 0 0 1-5.2 2L14.5 14h-5l-1.3 1.5A3 3 0 0 1 3 13.5V12a4 4 0 0 1 4-4Z" />
        <circle cx="16" cy="11" r=".8" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M9 20h6M12 16v4" />
    </svg>
  );
}
