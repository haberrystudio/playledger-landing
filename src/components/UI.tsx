import { WhatsAppIcon } from "./Icons";
import { WA_URL } from "@/lib/playledger-data";

const lines = {
  arrow: "M4 12h16m-7-7 7 7-7 7",
  up: "M5 19 19 5M6 5h13v13",
  check: "m5 12 4 4L19 6",
  close: "M5 5l14 14M5 19 19 5",
  menu: "M3 7h18M3 17h18",
  cube: "m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5",
  rotate:
    "M3 13c-3 7 21 7 18 0M7 15l-4 2-1 4M7 5l5-3 5 3v6l-5 3-5-3ZM7 5l5 3 5-3m-5 3v6",
  timer: "M9 2h6M12 2v3m6 2 2-2M12 9v5l3 1m5-2a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  bill: "M5 3h14v19l-3.5-2-3.5 2-3.5-2L5 22ZM9 8h6M9 12h6M9 16h3",
  people:
    "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12.5 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM16 4a4 4 0 0 1 0 7m1 4q5 0 5 6",
  pc: "M4 3h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V5q0-2 2-2ZM9 21h6m-3-4v4M2 13h20",
  console:
    "M7 5h10c3 0 4 3 5 9 1 6-2 7-6 2l-1-1H9l-1 1c-4 5-7 4-6-2C3 8 4 5 7 5ZM6 10h4M8 8v4m7-1h.1M18 9h.1",
  pool: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM14.6 9.4a2.6 2.4 0 1 1-5.2 0 2.6 2.4 0 0 1 5.2 0ZM15 14.6a3 2.7 0 1 1-6 0 3 2.7 0 0 1 6 0Z",
  arcade: "M4 16h16l2 5H2l2-5Zm8-8v8m-3-11a3 3 0 1 0 6 0 3 3 0 1 0-6 0Zm8 8h2",
  vr: "M6 5h12q4 0 4 5v5q0 4-5 4c-3 0-3-4-5-4s-2 4-5 4q-5 0-5-4v-5q0-5 4-5Zm-4 5h20",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  reset: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
};
export type SymbolName = keyof typeof lines;
export function Icon({ name }: { name: SymbolName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={lines[name]} />
    </svg>
  );
}

export function Brand() {
  return (
    <a className="brand" href="#top" aria-label="PlayLedger home">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path
          fill="currentColor"
          d="M3 6a4 4 0 0 1 4-4h15a14 14 0 0 1 0 28h-7L3 39Z"
        />
        <path fill="white" d="M14 9v15l13-7.5Z" />
      </svg>
      PlayLedger
    </a>
  );
}

export function Trial({
  plan,
  compact = false,
}: {
  plan?: string;
  compact?: boolean;
}) {
  const msg =
    "Hi Haberry team, I'd like to start a 30-day free trial of PlayLedger" +
    (plan ? " on the " + plan + " plan" : "") +
    ".";
  return (
    <a
      className={compact ? "btn primary small" : "btn primary"}
      href={"https://wa.me/918590186881?text=" + encodeURIComponent(msg)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Start free trial on WhatsApp"
    >
      Start free trial <Icon name="arrow" />
    </a>
  );
}

export function Book() {
  return (
    <a
      className="book-link"
      href={WA_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Book a demo on WhatsApp"
    >
      <WhatsAppIcon />
      Book a demo
    </a>
  );
}
