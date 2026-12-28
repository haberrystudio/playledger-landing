"use client";

import { useEffect, useRef } from "react";
import { clamp } from "@/lib/playledger-data";

const STATEMENT_TEXT =
  "Chai at 9:40. Table 4 at 10:15. A rematch nobody timed. PlayLedger keeps count of every minute, so your counter never has to.";

const WORDS = STATEMENT_TEXT.split(/\s+/);

export function StatementSection() {
  const pRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const wp = pRef.current;
    if (!wp) return;
    const spans = Array.from(wp.querySelectorAll("span"));
    let ticking = false;

    function update() {
      const vh = window.innerHeight;
      const r = wp!.getBoundingClientRect();
      const prog = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.35), 0, 1);
      spans.forEach((s, i) => {
        const p = clamp(prog * (spans.length + 4) - i, 0, 1);
        s.style.opacity = (0.16 + 0.84 * p).toFixed(2);
      });
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          update();
          ticking = false;
        });
      }
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section className="statement" aria-label="Why PlayLedger">
      <p id="words" ref={pRef}>
        {WORDS.map((word, idx) => (
          <span key={idx}>
            {word}
            {idx < WORDS.length - 1 ? " " : ""}
          </span>
        ))}
      </p>
    </section>
  );
}
