"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { PlayIcon } from "@/components/Icons";
import { TOUR_CHAPTERS, WA_URL } from "@/lib/playledger-data";

export interface TourHandle {
  playFromHero: () => void;
}

export const TourSection = forwardRef<TourHandle>(function TourSection(_, ref) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const loadedRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [activeChapter, setActiveChapter] = useState(-1);

  function pickSrc(): string {
    const c = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const slow = Boolean(
      c && (c.saveData || /(^|-)2g/.test(c.effectiveType || "")),
    );
    return slow || window.innerWidth < 900
      ? "/assets/playledger-tour-720.mp4"
      : "/assets/playledger-tour-1080.mp4";
  }

  function loadVideo() {
    const v = videoRef.current;
    if (!v || loadedRef.current) return;
    loadedRef.current = true;
    v.src = pickSrc();
    v.preload = "auto";
    v.controls = true;
  }

  function playAt(t?: number) {
    const v = videoRef.current;
    if (!v) return;
    loadVideo();
    if (typeof t === "number") {
      const go = () => {
        try {
          v.currentTime = t;
        } catch {}
      };
      if (v.readyState >= 1) go();
      else v.addEventListener("loadedmetadata", go, { once: true });
    }
    const p = v.play();
    if (p && p.catch) {
      p.catch(() => setPlaying(false));
    }
  }

  useImperativeHandle(ref, () => ({
    playFromHero() {
      playAt();
      frameRef.current?.scrollIntoView({
        behavior: "instant",
        block: "center",
      });
    },
  }));

  useEffect(() => {
    const f = frameRef.current;
    const v = videoRef.current;
    if (!f || !v || !("IntersectionObserver" in window)) return;

    const pauseObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting && !v.paused) v.pause();
        });
      },
      { threshold: 0.15 },
    );
    pauseObserver.observe(f);

    const warmObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const link = document.createElement("link");
          link.rel = "preload";
          link.as = "image";
          link.href = "/assets/playledger-tour-poster.webp";
          document.head.appendChild(link);
          warmObserver.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    warmObserver.observe(f);

    return () => {
      pauseObserver.disconnect();
      warmObserver.disconnect();
    };
  }, []);

  return (
    <section className="tour" id="tour" aria-labelledby="tourH">
      <div className="tour-hd">
        <p className="kicker">How it works</p>
        <h2 id="tourH">PlayLedger in one minute</h2>
        <p className="lead">
          A walk through the live floor, the 3D view, starting a session, adding
          chai, billing and dues. Recorded in PlayLedger itself.
        </p>
      </div>
      <div
        className={`tour-frame${playing ? " playing" : ""}`}
        id="tourFrame"
        ref={frameRef}
      >
        <video
          id="tourVid"
          ref={videoRef}
          playsInline
          preload="none"
          poster="/assets/playledger-tour-poster.webp"
          width={1920}
          height={1080}
          data-src-hd="/assets/playledger-tour-1080.mp4"
          data-src-sd="/assets/playledger-tour-720.mp4"
          aria-label="PlayLedger product tour, 58 seconds, with voice-over and on-screen subtitles"
          onPlay={() => setPlaying(true)}
          onEnded={() => {
            setPlaying(false);
            try {
              if (videoRef.current) videoRef.current.currentTime = 0;
            } catch {}
          }}
          onTimeUpdate={() => {
            const v = videoRef.current;
            if (!v) return;
            const t = v.currentTime;
            let on = -1;
            TOUR_CHAPTERS.forEach((c, i) => {
              if (t >= c.t) on = i;
            });
            setActiveChapter(on);
          }}
        />
        <button
          className="tour-play"
          id="tourPlay"
          type="button"
          aria-label="Play the PlayLedger tour video, 58 seconds, with sound"
          onClick={() => playAt()}
        >
          <span className="tp-btn">
            <span className="tp-ic">
              <PlayIcon />
            </span>
            Watch the tour
          </span>
          <span className="tp-len num" aria-hidden="true">
            0:58
          </span>
        </button>
        <noscript>
          <a href="/assets/playledger-tour-1080.mp4">
            Download the PlayLedger tour video (MP4)
          </a>
        </noscript>
      </div>
      <ul
        className="tour-chips"
        id="tourChips"
        aria-label="Jump to a part of the video"
      >
        {TOUR_CHAPTERS.map((ch, idx) => (
          <li key={ch.label}>
            <button
              type="button"
              className={activeChapter === idx ? "on" : undefined}
              data-t={ch.t}
              onClick={() => {
                playAt(ch.t);
                frameRef.current?.scrollIntoView({
                  behavior: "instant",
                  block: "center",
                });
              }}
            >
              <span className="t">{ch.label}</span>
              {ch.title}
            </button>
          </li>
        ))}
      </ul>
      <div className="tour-foot">
        <a
          className="btn primary"
          data-wa
          href={WA_URL}
          target="_blank"
          rel="noopener"
        >
          Book a free demo on WhatsApp
        </a>
        <span className="hero-note">
          Free 30-day trial. We set it up with your own stations.
        </span>
      </div>
      <details className="tour-script">
        <summary>Read the video script</summary>
        <p>
          Running a game centre means a hundred small things at once. PlayLedger
          keeps them all on one screen. Here&rsquo;s how it works.
        </p>
        <p>
          When you log in, you see your whole floor. Every PS5, PC, pool table
          and VR station, live. On a floor map, a list, or in 3D.
        </p>
        <p>
          A customer walks in? Tap a free station and press start. The timer
          runs by the minute, at that station&rsquo;s own rate.
        </p>
        <p>
          Chai, cold drinks, snacks. Add them to the same session, so nothing is
          left off the bill.
        </p>
        <p>
          When they&rsquo;re done, tap End and bill. PlayLedger adds up the time
          and the items for you.
        </p>
        <p>
          Take UPI, cash or card. If they&rsquo;ll pay later, it goes to Dues,
          and stays on screen until you collect.
        </p>
        <p>
          Members and prepaid hour packs are built in too. Try PlayLedger free
          for one month. Book a demo on WhatsApp, and we&rsquo;ll set it up with
          your own stations.
        </p>
      </details>
    </section>
  );
});
