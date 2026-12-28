"use client";

import { useEffect, useRef } from "react";
import { WhatsAppIcon } from "@/components/Icons";
import { WA_URL } from "@/lib/playledger-data";

export function ClosingSection({ reduceMotion }: { reduceMotion: boolean }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const msgRef = useRef<HTMLSpanElement>(null);
  const reduceRef = useRef(reduceMotion);
  useEffect(() => {
    reduceRef.current = reduceMotion;
  }, [reduceMotion]);

  useEffect(() => {
    const box = boxRef.current;
    const cv = cvRef.current;
    const play = playRef.current;
    const skip = skipRef.current;
    const msg = msgRef.current;
    if (!box || !cv || !play || !skip || !msg) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const LW = 640;
    const LH = 160;
    const GY = 128;
    const TS = 30;
    const TX = 84;
    const DUR = 20;

    let st: "idle" | "playing" | "done" = "idle";
    let tm = 0;
    let ty = GY - TS;
    let vy = 0;
    let obs: { x: number; w: number; h: number; ok: boolean }[] = [];
    let sc = 0;
    let bump = 0;
    let nextSp = 0.8;
    let shake = 0;
    let off = 0;
    let raf = 0;
    let last = 0;
    let vis = false;
    let sq = 0;

    function fit() {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv!.clientWidth || 640;
      cv!.width = Math.round(w * d);
      cv!.height = Math.round((w * d) / 4);
    }

    function draw() {
      const s = cv!.width / LW;
      ctx!.setTransform(s, 0, 0, s, 0, 0);
      const sx = shake > 0 ? (Math.random() - 0.5) * 6 : 0;
      ctx!.clearRect(0, 0, LW, LH);
      ctx!.fillStyle = "#251b47";
      ctx!.fillRect(0, 0, LW, LH);
      ctx!.fillStyle = "#41278f";
      ctx!.fillRect(0, GY, LW, LH - GY);
      ctx!.fillStyle = "rgba(233,242,236,.35)";
      ctx!.fillRect(0, GY, LW, 2);
      for (let i = 0; i < 14; i++) {
        const x = ((((i * 52 - off) % 728) + 728) % 728) - 40;
        ctx!.fillStyle = "rgba(233,242,236,.16)";
        ctx!.fillRect(x, GY + 16 + (i % 3) * 8, 16, 3);
      }
      ctx!.save();
      ctx!.translate(sx, 0);
      obs.forEach((o) => {
        ctx!.fillStyle = "#04140f";
        ctx!.fillRect(o.x - 3, GY - o.h - 3, o.w + 6, o.h + 3);
        ctx!.fillStyle = "#8553ff";
        ctx!.fillRect(o.x, GY - o.h, o.w, o.h);
        ctx!.fillStyle = "#2f9a76";
        ctx!.fillRect(o.x, GY - o.h, o.w, 5);
        ctx!.fillStyle = "#79d7f4";
        ctx!.fillRect(o.x + o.w / 2 - 2, GY - o.h + 10, 4, 4);
      });
      const air = GY - TS - ty;
      const w = TS + (air < 2 && st === "playing" ? sq * 4 : 0);
      const h = TS - (air < 2 && st === "playing" ? sq * 4 : 0);
      ctx!.fillStyle = "rgba(0,0,0,.35)";
      ctx!.fillRect(TX + 2 + air * 0.1, GY - 3, TS - 4 - air * 0.12, 4);
      ctx!.fillStyle = "#04140f";
      ctx!.fillRect(TX - 3, ty + TS - h - 3, w + 6, h + 6);
      ctx!.fillStyle = "#ffcf3d";
      ctx!.fillRect(TX, ty + TS - h, w, h);
      ctx!.fillStyle = "rgba(4,20,15,.35)";
      ctx!.fillRect(TX + w / 2, ty + TS - h + h / 2, w / 2, h / 2);
      ctx!.fillStyle = "#04140f";
      ctx!.fillRect(TX + 7, ty + TS - h + 9, 4, 7);
      ctx!.fillRect(TX + w - 11, ty + TS - h + 9, 4, 7);
      ctx!.fillStyle = "#fff6d2";
      ctx!.fillRect(TX + 4, ty + TS - h + 3, 6, 3);
      ctx!.restore();

      const fs = Math.max(15, Math.round((11 * LW) / (cv!.clientWidth || LW)));
      ctx!.fillStyle = "#e9f2ec";
      ctx!.font = `600 ${fs}px "Bricolage Grotesque",system-ui,sans-serif`;
      ctx!.textBaseline = "top";
      ctx!.fillText(`Cleared ${sc}`, 14, 12);
      if (st === "playing") {
        ctx!.fillStyle = "rgba(233,242,236,.18)";
        ctx!.fillRect(LW - 154, 16, 140, 5);
        ctx!.fillStyle = "#ffcf3d";
        ctx!.fillRect(LW - 154, 16, 140 * (1 - tm / DUR), 5);
      }
      if (st === "idle" || st === "done") {
        ctx!.fillStyle = "rgba(233,242,236,.7)";
        ctx!.textAlign = "center";
        ctx!.fillText(
          st === "done" ? `Time. ${sc} cleared` : "Tap, click or press Space",
          LW / 2,
          60,
        );
        ctx!.textAlign = "left";
      }
    }

    function jump() {
      if (st !== "playing") return;
      if (ty >= GY - TS - 1) {
        vy = -640;
        sq = 0;
      }
    }

    function end(why: "time" | "skipped") {
      if (st !== "playing") return;
      st = "done";
      cancelAnimationFrame(raf);
      raf = 0;
      play!.hidden = false;
      skip!.hidden = true;
      play!.textContent = "Play again";
      msg!.textContent =
        why === "skipped"
          ? `Skipped. ${sc} cushions cleared.`
          : `Time. ${sc} cushions cleared, ${bump} bumps.`;
      draw();
    }

    function loop() {
      raf = 0;
      if (st !== "playing") return;
      if (!vis || document.hidden) {
        raf = 0;
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      tm += dt;
      const spd = 230 + tm * 7;
      off += spd * dt;
      vy += 1900 * dt;
      ty += vy * dt;
      if (ty >= GY - TS) {
        ty = GY - TS;
        if (vy > 200) sq = 1;
        vy = 0;
      }
      sq = Math.max(0, sq - dt * 6);
      shake = Math.max(0, shake - dt);
      nextSp -= dt;
      if (nextSp <= 0) {
        obs.push({
          x: LW + 20,
          w: (22 + Math.random() * 10) | 0,
          h: (22 + Math.random() * 12) | 0,
          ok: true,
        });
        nextSp = 0.95 + Math.random() * 0.7;
      }
      for (let i = obs.length - 1; i >= 0; i--) {
        const o = obs[i];
        o.x -= spd * dt;
        if (
          o.ok &&
          o.x < TX + TS - 4 &&
          o.x + o.w > TX + 4 &&
          ty + TS > GY - o.h + 2
        ) {
          o.ok = false;
          bump++;
          shake = 0.25;
          obs.splice(i, 1);
          continue;
        }
        if (o.x + o.w < TX - 6) {
          if (o.ok) sc++;
          obs.splice(i, 1);
        }
      }
      draw();
      if (tm >= DUR) {
        end("time");
        return;
      }
      raf = requestAnimationFrame(loop);
    }

    function start() {
      if (reduceRef.current) return;
      fit();
      st = "playing";
      tm = 0;
      ty = GY - TS;
      vy = 0;
      obs = [];
      sc = 0;
      bump = 0;
      nextSp = 0.7;
      shake = 0;
      play!.hidden = true;
      skip!.hidden = false;
      msg!.textContent =
        "Hop with Space, a tap or a click. Esc or Skip leaves.";
      last = performance.now();
      loop();
    }

    const onPlayClick = () => start();
    const onSkipClick = () => end("skipped");
    const onCanvasDown = () => {
      if (st === "playing") jump();
      else if (!reduceRef.current) start();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (st !== "playing") return;
      if (e.key === "Escape") {
        end("skipped");
        return;
      }
      if (e.key === " " || e.key === "ArrowUp") {
        const t = e.target as HTMLElement | null;
        const tag = t && t.tagName;
        if (
          tag === "BUTTON" ||
          tag === "A" ||
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT"
        ) {
          return;
        }
        e.preventDefault();
        jump();
      }
    };

    play.addEventListener("click", onPlayClick);
    skip.addEventListener("click", onSkipClick);
    cv.addEventListener("pointerdown", onCanvasDown);
    document.addEventListener("keydown", onKeyDown);

    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (en) => {
          vis = en[0].isIntersecting;
          if (vis && st === "playing" && !raf) {
            last = performance.now();
            loop();
          }
        },
        { threshold: 0.2 },
      );
      io.observe(box);
    } else {
      vis = true;
    }

    const onVis = () => {
      if (!document.hidden && st === "playing" && !raf && vis) {
        last = performance.now();
        loop();
      }
    };
    const onResize = () => {
      fit();
      draw();
    };

    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", onResize);

    if (reduceMotion) {
      end("skipped");
    }
    fit();
    draw();

    return () => {
      cancelAnimationFrame(raf);
      play.removeEventListener("click", onPlayClick);
      skip.removeEventListener("click", onSkipClick);
      cv.removeEventListener("pointerdown", onCanvasDown);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", onResize);
      io?.disconnect();
    };
  }, [reduceMotion]);

  return (
    <section className="close section" id="book">
      <h2>See PlayLedger at your centre.</h2>
      <p className="lead">
        PlayLedger is ready to use now. Message us on WhatsApp and we will walk
        you through it on a demo, built around your tables and your menu.
      </p>
      <a
        className="btn primary"
        data-wa
        href={WA_URL}
        target="_blank"
        rel="noopener"
      >
        <WhatsAppIcon />
        Book a demo on WhatsApp
      </a>
      <div
        className="hop"
        hidden={reduceMotion}
        id="game"
        ref={boxRef}
        aria-labelledby="gTitle"
      >
        <div className="hop-head">
          <div>
            <b id="gTitle">Quiet moment at the counter?</b>
            <span className="tiny" id="gMsg" ref={msgRef}>
              Hop the cushions for 20 seconds. Tap, click or press Space to hop.
            </span>
          </div>
          <div className="hop-btns">
            <button className="g-btn" id="gPlay" ref={playRef} type="button">
              Play
            </button>
            <button
              className="g-btn ghost"
              id="gSkip"
              ref={skipRef}
              type="button"
              hidden
            >
              Skip
            </button>
          </div>
        </div>
        <canvas
          id="gc"
          ref={cvRef}
          width={640}
          height={160}
          role="img"
          aria-label="Small arcade game. A yellow token hops over purple cushions."
        />
      </div>
      <div className="contacts">
        <a href="tel:+918590186881">
          <small>Call us</small>
          <span className="num">+91 85901 86881</span>
        </a>
        <a href="mailto:info@haberrystudio.com">
          <small>Email</small>
          <span>info@haberrystudio.com</span>
        </a>
        <a
          href="https://www.instagram.com/getplayledger/"
          target="_blank"
          rel="noopener"
        >
          <small>Instagram</small>
          <span>@getplayledger</span>
        </a>
      </div>
      <div className="foot">
        <span>PlayLedger by Haberry Studio.</span>
        <span>Screens on this page are design previews with sample data. </span>
      </div>
    </section>
  );
}
