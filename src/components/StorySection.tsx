"use client";

import { useEffect, useRef, useState } from "react";
import { PowerIcon, UnitIcon } from "@/components/Icons";
import {
  BILL_FOOD,
  FloorUnit,
  INITIAL_UNITS,
  SPEED,
  UNIT_LAYOUT,
  UNIT_SCENE,
  UnitKind,
  WA_URL,
  clamp,
  fmt,
  getUnitAmount,
  getUnitElapsed,
  inr,
} from "@/lib/playledger-data";

interface StorySectionProps {
  unitsRef: React.MutableRefObject<FloorUnit[]>;
  t0Ref: React.MutableRefObject<number>;
  reduceMotion: boolean;
  onStoryVisibleChange: (on: boolean) => void;
}

const SNAPSHOT = INITIAL_UNITS.map((u) => ({ st: u.st, base: u.base, food: u.food }));

function PcScreenUnit({ scene }: { scene: "race" | "field" | "space" | "neon" }) {
  return (
    <div className="gs pcx">
      <div className="pcx-in">
        <div className="pcx-mon">
          <div className="pcx-scr">
            <div className={`sc ${scene}`}>
              <i />
              <b />
            </div>
            <span className="gs-off">
              <PowerIcon />
            </span>
            <span className="gs-pause">Paused</span>
          </div>
        </div>
        <div className="pcx-neck" />
        <div className="pcx-base" />
        <div className="pcx-kb" />
        <div className="pcx-ms" />
        <div className="pcx-tw">
          <i />
          <b />
        </div>
      </div>
    </div>
  );
}

export function StorySection({
  unitsRef,
  t0Ref,
  reduceMotion,
  onStoryVisibleChange,
}: StorySectionProps) {
  const storyRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const floorRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const tillRef = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLDivElement>(null);
  const feedTxtRef = useRef<HTMLSpanElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const coinRef = useRef<HTMLDivElement>(null);
  const landedChipRef = useRef<HTMLDivElement>(null);
  const bTotalRef = useRef<HTMLElement>(null);

  const [step, setStep] = useState(0);
  const [tab, setTab] = useState<"All" | UnitKind>("All");
  const [today, setToday] = useState(0);
  const [billPaid, setBillPaid] = useState(false);
  const [floorSnapshot, setFloorSnapshot] = useState<{
    units: FloorUnit[];
    nowMs: number;
    t0Ms: number;
  }>({
    units: INITIAL_UNITS,
    nowMs: 0,
    t0Ms: 0,
  });

  const stepRef = useRef(0);
  const tabRef = useRef<"All" | UnitKind>("All");
  const userTouchedRef = useRef(0);
  const reduceRef = useRef(reduceMotion);
  const onStoryVisibleRef = useRef(onStoryVisibleChange);

  useEffect(() => {
    reduceRef.current = reduceMotion;
  }, [reduceMotion]);

  useEffect(() => {
    onStoryVisibleRef.current = onStoryVisibleChange;
  }, [onStoryVisibleChange]);

  function relPos(n: HTMLElement, root: HTMLElement | null) {
    let x = 0;
    let y = 0;
    let el: HTMLElement | null = n;
    while (el && el !== root) {
      x += el.offsetLeft;
      y += el.offsetTop;
      el = el.offsetParent as HTMLElement | null;
    }
    return [x, y] as const;
  }

  function fly(tile: HTMLElement | null, amount: number) {
    if (reduceRef.current || !amount || !tile) return;
    const plan = gridRef.current;
    const till = tillRef.current;
    if (!plan || !till) return;

    const ax = tile.offsetLeft + tile.offsetWidth / 2;
    const ay = tile.offsetTop + tile.offsetHeight / 2;
    const bx = till.offsetLeft + till.offsetWidth * 0.3;
    const by = till.offsetTop + till.offsetHeight * 0.45;

    const pl = document.createElement("div");
    pl.className = "plus";
    pl.textContent = `+${inr(amount)}`;
    plan.appendChild(pl);
    pl.animate(
      [
        { transform: `translate(${ax - 20}px,${ay - 10}px)`, opacity: 0 },
        { transform: `translate(${ax - 20}px,${ay - 34}px)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${ax - 20}px,${ay - 60}px)`, opacity: 0 },
      ],
      { duration: 1100, easing: "ease-out" }
    ).onfinish = () => pl.remove();

    for (let k = 0; k < 3; k++) {
      const c = document.createElement("div");
      c.className = "cf";
      plan.appendChild(c);
      const anim = c.animate(
        [
          { transform: `translate(${ax - 12}px,${ay - 12}px) scale(.5)`, opacity: 0 },
          {
            transform: `translate(${(ax + bx) / 2 - 12 + k * 8}px,${Math.min(ay, by) - 50 - k * 10}px) scale(1.15)`,
            opacity: 1,
            offset: 0.45,
          },
          { transform: `translate(${bx - 12 + k * 6}px,${by - 12}px) scale(.7)`, opacity: 0.95 },
        ],
        { duration: 950, delay: k * 140, easing: "cubic-bezier(.35,.7,.3,1)", fill: "both" }
      );
      anim.onfinish = () => {
        c.remove();
        till.classList.add("hit");
        window.setTimeout(() => till.classList.remove("hit"), 350);
      };
    }
  }

  function flipUnit(id: string, fromUser = false) {
    if (fromUser) userTouchedRef.current = performance.now();
    const u = unitsRef.current.find((x) => x.id === id);
    if (!u) return;
    const now = performance.now();
    if (u.st === "free") {
      u.base = -((now - t0Ref.current) / 1000) * SPEED;
      u.st = "run";
      u.food = 0;
    } else if (u.st === "run") {
      u.base = getUnitElapsed(u, now, t0Ref.current);
      u.st = "pay";
    } else {
      const got = getUnitAmount(u, now, t0Ref.current);
      setToday((prev) => prev + got);
      const tileEl = document.getElementById(`t_${u.id}`);
      fly(tileEl, got);
      u.st = "free";
      u.base = 0;
      u.food = 0;
    }
    setFloorSnapshot({
      units: unitsRef.current.map((item) => ({ ...item })),
      nowMs: performance.now(),
      t0Ms: t0Ref.current,
    });
  }

  const flipUnitRef = useRef(flipUnit);
  useEffect(() => {
    flipUnitRef.current = flipUnit;
  });

  // 250ms live clock re-render
  useEffect(() => {
    const sync = () =>
      setFloorSnapshot({
        units: unitsRef.current.map((item) => ({ ...item })),
        nowMs: performance.now(),
        t0Ms: t0Ref.current,
      });
    sync();
    const id = window.setInterval(sync, 250);
    return () => clearInterval(id);
  }, [unitsRef, t0Ref]);

  // Scroll choreography, zoom target, coin arc, desktop tilt, and automated counter cursor reel
  useEffect(() => {
    const story = storyRef.current;
    const pin = pinRef.current;
    const stage = stageRef.current;
    const floorEl = floorRef.current;
    const stepsEl = stepsRef.current;
    const coin = coinRef.current;
    const landChip = landedChipRef.current;
    const bt = bTotalRef.current;
    const cur = curRef.current;
    const feedEl = feedTxtRef.current;

    if (!story || !pin || !stage || !floorEl || !stepsEl || !coin || !landChip || !bt || !cur || !feedEl) {
      return;
    }

    const stepBars = Array.from(stepsEl.querySelectorAll("i"));
    let storyP = 0;
    let storyOn = false;
    let cpts: { pts: [number, number, number][]; arc: number } | null = null;
    let reelOn = false;
    let feedI = 0;
    let ticking = false;

    function zoomTarget() {
      const t = document.getElementById("t_s2");
      if (!t || !floorEl || !story) return;
      const s = window.innerWidth < 860 ? 1.7 : 1.28;
      const fw = floorEl.offsetWidth;
      const fh = floorEl.offsetHeight;
      const rp = relPos(t, floorEl);
      const cx = rp[0] + t.offsetWidth / 2;
      const cy = rp[1] + t.offsetHeight / 2;
      story.style.setProperty("--s", String(s));
      story.style.setProperty("--tx", `${-s * (cx - fw / 2)}px`);
      story.style.setProperty("--ty", `${-s * (cy - fh / 2)}px`);
    }

    function measureCoin() {
      if (!pin || !stage || !bt || !landChip) return;
      const a = relPos(stage, pin);
      const sw = stage.offsetWidth;
      const sh = stage.offsetHeight;
      const t = relPos(bt, pin);
      const Tx = t[0] + bt.offsetWidth / 2;
      const Ty = t[1] + bt.offsetHeight / 2;
      cpts = {
        pts: [
          [0.04, pin.offsetWidth * 0.5, -60],
          [0.26, a[0] + sw * 0.84, a[1] + sh * 0.05],
          [0.52, a[0] + sw * 0.16, a[1] + sh * 0.06],
          [0.74, Tx, Ty],
        ],
        arc: sh * 0.14,
      };
      landChip.style.left = `${Tx - bt.offsetWidth / 2 - landChip.offsetWidth - 14}px`;
      landChip.style.top = `${Ty - landChip.offsetHeight / 2}px`;
    }

    function ease(t: number) {
      return t * t * (3 - 2 * t);
    }

    function paintCoin() {
      if (reduceRef.current || !cpts || !coin || !story) return;
      const p = storyP;
      const last = cpts.pts[3];
      if (!storyOn || p < cpts.pts[0][0] || p >= last[0]) {
        coin.style.opacity = "0";
        story.setAttribute("data-land", storyOn && p >= last[0] ? "1" : "0");
        return;
      }
      story.setAttribute("data-land", "0");
      let i = 0;
      while (i < 2 && p > cpts.pts[i + 1][0]) i++;
      const a = cpts.pts[i];
      const b = cpts.pts[i + 1];
      const u = ease(Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0]))));
      const x = a[1] + (b[1] - a[1]) * u;
      const yy = a[2] + (b[2] - a[2]) * u - Math.sin(Math.PI * u) * cpts.arc * (i === 0 ? 0.5 : 1);
      const sc = 1 - (i === 2 ? 0.45 * u : 0);
      const flip = Math.max(0.2, Math.abs(Math.cos(p * 40)));
      coin.style.opacity = String(Math.min(1, (p - cpts.pts[0][0]) / 0.04));
      coin.style.transform = `translate3d(${x - 32}px,${yy - 32}px,0) scale(${(sc * flip).toFixed(3)},${sc.toFixed(3)}) rotate(${(p * 260).toFixed(1)}deg)`;
    }

    function updateScroll() {
      if (!story || !floorEl) return;
      const vh = window.innerHeight;
      const sr = story.getBoundingClientRect();
      storyOn = sr.bottom > 0 && sr.top < vh;
      onStoryVisibleRef.current(storyOn);

      const total = sr.height - vh;
      const p = clamp(-sr.top / total, 0, 1);
      storyP = p;
      const n = p < 0.3 ? 0 : p < 0.62 ? 1 : 2;
      if (n !== stepRef.current) {
        stepRef.current = n;
        if (n !== 0) floorEl.style.transform = "";
        setStep(n);
      }
      const b = [0, 0.3, 0.62, 1];
      stepBars.forEach((bar, i) => {
        bar.style.setProperty("--f", String(clamp((p - b[i]) / (b[i + 1] - b[i]), 0, 1)));
      });
      paintCoin();
    }

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          updateScroll();
          ticking = false;
        });
      }
    };

    const onResize = () => {
      zoomTarget();
      measureCoin();
      updateScroll();
    };

    zoomTarget();
    measureCoin();
    updateScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(onResize);
    }

    // Desktop tilt
    const canHover = window.matchMedia("(hover:hover)").matches;
    const onStageMove = (e: PointerEvent) => {
      if (reduceRef.current || !canHover || stepRef.current !== 0) return;
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      floorEl.style.transform = `rotateX(${9 - y * 8}deg) rotateY(${-6 + x * 10}deg)`;
    };
    const onStageLeave = () => {
      floorEl.style.transform = "";
    };
    stage.addEventListener("pointermove", onStageMove);
    stage.addEventListener("pointerleave", onStageLeave);

    // Automated live reel
    function say(t: string, id?: string) {
      feedEl!.classList.add("sw");
      window.setTimeout(() => {
        feedEl!.textContent = t;
        feedEl!.classList.remove("sw");
      }, 200);
      const tl = id ? document.getElementById(`t_${id}`) : null;
      if (tl) {
        tl.classList.remove("flash");
        void tl.offsetWidth;
        tl.classList.add("flash");
      }
    }

    function play(selector: string, fn: () => void) {
      const n = document.querySelector<HTMLElement>(selector);
      if (!n || !floorEl || !cur) return;
      const p = relPos(n, floorEl);
      cur.classList.add("on");
      cur.style.transform = `translate(${p[0] + n.offsetWidth * 0.55}px,${p[1] + n.offsetHeight * 0.5}px)`;
      window.setTimeout(() => {
        cur.classList.remove("tap");
        void cur.offsetWidth;
        cur.classList.add("tap");
      }, 950);
      window.setTimeout(() => {
        fn();
        setFloorSnapshot({
          units: unitsRef.current.map((item) => ({ ...item })),
          nowMs: performance.now(),
          t0Ms: t0Ref.current,
        });
      }, 1100);
      window.setTimeout(() => {
        cur.classList.remove("tap");
      }, 1800);
    }

    const U = (id: string) => unitsRef.current.find((x) => x.id === id);
    const selectTab = (k: "All" | UnitKind) => {
      tabRef.current = k;
      setTab(k);
    };

    const script = [
      () =>
        play("#t_s3", () => {
          flipUnitRef.current("s3");
          say("Snooker 3 started. Timer is running.", "s3");
        }),
      () =>
        play("#t_s1", () => {
          const u = U("s1");
          if (u) u.food = (u.food || 0) + 20;
          say("Chai ₹20 added to Snooker 1.", "s1");
        }),
      () => {
        const u = U("s4");
        const a = u ? inr(getUnitAmount(u, performance.now(), t0Ref.current)) : "₹0";
        play("#t_s4", () => {
          flipUnitRef.current("s4");
          say(`${a} collected from Snooker 4.`, "s4");
        });
      },
      () =>
        play('#fTabs [data-k="PlayStation"]', () => {
          selectTab("PlayStation");
          say("Filter by platform: PlayStation.");
        }),
      () => {
        const u = U("p2");
        const a = u ? inr(getUnitAmount(u, performance.now(), t0Ref.current)) : "₹0";
        play("#t_p2", () => {
          flipUnitRef.current("p2");
          say(`${a} collected from PlayStation 2.`, "p2");
        });
      },
      () =>
        play('#fTabs [data-k="All"]', () => {
          selectTab("All");
          say("Back to the whole floor.");
        }),
      () =>
        play("#t_x1", () => {
          flipUnitRef.current("x1");
          say("Xbox 1 started. ₹3 a minute.", "x1");
        }),
      () =>
        play("#t_c1", () => {
          const u = U("c1");
          flipUnitRef.current("c1");
          const amtStr = u ? inr(getUnitAmount(u, performance.now(), t0Ref.current)) : "₹0";
          say(`PC 4 stopped. ${amtStr} waiting to be paid.`, "c1");
        }),
      () => {
        unitsRef.current.forEach((u, i) => {
          u.st = SNAPSHOT[i].st;
          u.base = SNAPSHOT[i].base;
          u.food = SNAPSHOT[i].food;
        });
        setToday(0);
        selectTab("All");
        cur.classList.remove("on");
        say("Live from the counter");
        setFloorSnapshot({
          units: unitsRef.current.map((item) => ({ ...item })),
          nowMs: performance.now(),
          t0Ms: t0Ref.current,
        });
      },
    ];

    const reelTimer = window.setInterval(() => {
      if (reduceRef.current || document.hidden || !reelOn) return;
      if (performance.now() - userTouchedRef.current < 8000) return;
      if (stepRef.current !== 0) return;
      script[feedI++ % script.length]();
    }, 3600);

    const floorIo = new IntersectionObserver(
      (en) => {
        reelOn = en[0].isIntersecting;
        if (!reelOn) cur.classList.remove("on");
      },
      { threshold: 0.35 }
    );
    floorIo.observe(floorEl);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      stage.removeEventListener("pointermove", onStageMove);
      stage.removeEventListener("pointerleave", onStageLeave);
      clearInterval(reelTimer);
      floorIo.disconnect();
    };
  }, [unitsRef, t0Ref]);

  const { units, nowMs, t0Ms } = floorSnapshot;
  let runCount = 0;
  let freeCount = 0;
  let payCount = 0;
  let collectSum = 0;

  units.forEach((u) => {
    if (u.st === "free") freeCount++;
    else if (u.st === "run") runCount++;
    else {
      payCount++;
      collectSum += getUnitAmount(u, nowMs, t0Ms);
    }
  });

  const s2 = units[1];
  const s2Secs = getUnitElapsed(s2, nowMs, t0Ms);
  const s2Game = Math.floor(s2Secs / 60) * s2.rate;
  const s2FoodTotal = BILL_FOOD.reduce((a, f) => a + f[2], 0);

  return (
    <section className="story" id="story" ref={storyRef} data-step={step} aria-label="How PlayLedger works">
      <div className="story-pin" ref={pinRef}>
        <div className="lamp" aria-hidden="true" />
        <div className="layer back" aria-hidden="true">
          <span className="px spx" data-d="-.5" data-r="-14" style={{ left: "36%", top: "14%", "--w": "78px" } as React.CSSProperties}>
            <svg className="ill" width="120" height="120" viewBox="0 0 120 120">
              <use href="#i-token" />
            </svg>
          </span>
          <span className="px spx m-hide" data-d=".35" data-r="18" style={{ right: "3%", top: "70%", "--w": "96px" } as React.CSSProperties}>
            <svg className="ill" width="120" height="120" viewBox="0 0 120 120">
              <use href="#i-ball" />
            </svg>
          </span>
          <span className="px spx m-hide" data-d="-.4" data-r="-24" style={{ left: "2%", top: "12%", "--w": "110px" } as React.CSSProperties}>
            <svg className="ill" width="120" height="120" viewBox="0 0 120 120">
              <use href="#i-chalk" />
            </svg>
          </span>
        </div>

        <div className="story-grid">
          <div className="caps" id="caps">
            <div className={`cap${step === 0 ? " on" : ""}`}>
              <span className="n">01</span>
              <h2>See which table is earning</h2>
              <p>
                Free, running or waiting to pay. One glance from the counter, even on a packed Saturday
                night.
              </p>
            </div>
            <div className={`cap${step === 1 ? " on" : ""}`}>
              <span className="n">02</span>
              <h2>Start a timer. Walk away</h2>
              <p>
                Snooker, PlayStation, Xbox or PC. Each one runs its own clock and bills by the minute.
              </p>
            </div>
            <div className={`cap${step === 2 ? " on" : ""}`}>
              <span className="n">03</span>
              <h2>One bill for game and chai</h2>
              <p>
                Food and drink orders land on the same bill as the game time. Stop the timer and the total
                is ready.
              </p>
            </div>
            <div
              className="steps"
              id="steps"
              ref={stepsRef}
              style={{ position: "absolute", left: 0, top: "calc(100% + 10px)" }}
            >
              <i />
              <i />
              <i />
            </div>
            <a className="btn btn-primary cap-cta" data-wa href={WA_URL} target="_blank" rel="noopener">
              Book a demo on WhatsApp
            </a>
          </div>

          <div className="stage" id="stage" ref={stageRef}>
            <figure
              className="panel ui"
              id="floor"
              ref={floorRef}
              aria-label="Design preview of the live floor view with sample data"
            >
              <div className="ui-top">
                <div>
                  <div className="ui-title">Floor view</div>
                  <div className="ui-sub">Sample centre, Saturday night</div>
                </div>
                <div className="ui-collect">
                  <span className="num" id="fCollect">
                    {inr(collectSum)}
                  </span>
                  <small>still to collect</small>
                </div>
              </div>
              <div className="pills" id="fPills">
                <span className="pill">
                  <i style={{ background: "var(--yellow)" }} />
                  {runCount} running
                </span>
                <span className="pill">
                  <i style={{ background: "var(--chalk)" }} />
                  {freeCount} free
                </span>
                <span className="pill">
                  <i style={{ background: "var(--red)" }} />
                  {payCount} to pay
                </span>
              </div>
              <div className="feed" id="feed" aria-live="off">
                <i />
                <span id="feedTxt" ref={feedTxtRef}>
                  Live from the counter
                </span>
              </div>
              <div className="tabs" id="fTabs" role="group" aria-label="Filter by platform">
                {(["All", "Snooker", "PlayStation", "Xbox", "PC"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    data-k={k}
                    aria-pressed={tab === k}
                    onClick={() => {
                      userTouchedRef.current = performance.now();
                      tabRef.current = k;
                      setTab(k);
                    }}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <div className="floor-grid plan" id="fGrid" ref={gridRef}>
                <div className="pl-counter" id="till" ref={tillRef}>
                  <span className="pl-lbl">Counter</span>
                  <b className="num" id="today">
                    {inr(today)}
                  </b>
                  <small>collected today</small>
                  <i className="pos" />
                </div>
                <div className="pl-legend">
                  <span>
                    <i style={{ background: "var(--yellow)" }} />
                    Running
                  </span>
                  <span>
                    <i style={{ background: "var(--chalk)" }} />
                    Free
                  </span>
                  <span>
                    <i style={{ background: "var(--red)" }} />
                    To collect
                  </span>
                </div>
                <div className="pl-door">Entrance</div>

                {units.map((u) => {
                  const P = UNIT_LAYOUT[u.id];
                  const hiddenByTab = tab !== "All" && u.kind !== tab;
                  const scene = UNIT_SCENE[u.id] || "race";
                  const elapsed = getUnitElapsed(u, nowMs, t0Ms);
                  const amount = getUnitAmount(u, nowMs, t0Ms);
                  const ttText =
                    u.st === "free" ? "Free" : u.st === "run" ? fmt(elapsed) : inr(amount);
                  const taText =
                    u.st === "free"
                      ? "Ready to play"
                      : u.st === "run"
                        ? `${inr(amount)} so far`
                        : `To collect, ${fmt(u.base)} played`;

                  return (
                    <div
                      key={u.id}
                      id={`t_${u.id}`}
                      role="button"
                      tabIndex={0}
                      className={`tile ${u.kc} ${u.st}${u.focus ? " focus" : ""}${hiddenByTab ? " hid" : ""}`}
                      style={
                        {
                          "--l": `${P[0]}%`,
                          "--t": `${P[1]}%`,
                          "--w": `${P[2]}%`,
                          "--h": `${P[3]}%`,
                          "--ml": `${P[4]}%`,
                          "--mt": `${P[5]}%`,
                          "--mw": `${P[6]}%`,
                          "--mh": `${P[7]}%`,
                        } as React.CSSProperties
                      }
                      onClick={() => flipUnit(u.id, true)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          flipUnit(u.id, true);
                        }
                      }}
                    >
                      <div className="deco">
                        {u.kc !== "k-snk" &&
                          (u.kc === "k-pc" ? (
                            <PcScreenUnit scene={scene} />
                          ) : (
                            <div className="gs">
                              <div className={`sc ${scene}`}>
                                <i />
                                <b />
                              </div>
                              <span className="gs-off">
                                <PowerIcon />
                              </span>
                              <span className="gs-pause">Paused</span>
                            </div>
                          ))}
                        <i className="ball c" />
                        <i className="ball r1" />
                        <i className="ball r2" />
                        <i className="ball r3" />
                        <i className="ball r4" />
                        <i className="pp a" />
                        <i className="pp b" />
                      </div>
                      <div className="bd">
                        <div className="tn">
                          <UnitIcon kind={u.kind} />
                          {u.short || u.name}
                        </div>
                        <div className="tt num">{ttText}</div>
                        <div className="ta num">{taText}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="tap-hint">Try it: tap a table to start it, stop it or settle it.</div>
              <div className="cur" id="cur" ref={curRef} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="30" height="30">
                  <path
                    d="M5 3l14 8-6 1.500L10 19 5 3Z"
                    fill="#fff"
                    stroke="#031510"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
                <i />
              </div>
              <div className="preview-tag">Design preview with sample data. Timers shown at 8x speed.</div>
            </figure>

            <div className="spot" id="spot" aria-hidden="true">
              <div>
                <b>Snooker 2</b>
                <small>Timer running, billed by the minute</small>
              </div>
              <div className="num" id="spotT">
                {s2.st === "run" ? fmt(s2Secs) : s2.st === "pay" ? "To collect" : "Free"}
              </div>
              <div className="num" id="spotA">
                {s2.st === "free" ? "" : `${inr(getUnitAmount(s2, nowMs, t0Ms))} so far`}
              </div>
            </div>

            <figure
              className="panel ui"
              id="bill"
              aria-label="Design preview of a combined bill with sample data"
            >
              <div className="ui-top">
                <div>
                  <div className="ui-title">Snooker 2</div>
                  <div className="ui-sub">Table bill for Rohit</div>
                </div>
                <div className="ui-collect" style={{ color: "var(--yellow)" }}>
                  <span className="num" id="bTimer">
                    {fmt(s2Secs)}
                  </span>
                  <small>timer running</small>
                </div>
              </div>
              <div className="bill-lines" id="bLines">
                <div className="bl game">
                  <span>
                    Game time<small>{Math.floor(s2Secs / 60)} min at ₹4 a minute</small>
                  </span>
                  <b>{inr(s2Game)}</b>
                </div>
                {BILL_FOOD.map(([item, detail, price]) => (
                  <div className="bl" key={item}>
                    <span>
                      {item}
                      <small>{detail}</small>
                    </span>
                    <b>{inr(price)}</b>
                  </div>
                ))}
              </div>
              <div className="bill-total">
                <span>Total</span>
                <strong id="bTotal" ref={bTotalRef}>
                  {inr(s2Game + s2FoodTotal)}
                </strong>
              </div>
              <button
                className={`ui-btn${billPaid ? " done" : ""}`}
                id="bBtn"
                type="button"
                onClick={() => setBillPaid((p) => !p)}
              >
                {billPaid ? "Paid. Table 2 is free" : "Stop timer and mark paid"}
              </button>
              <div className="preview-tag">Design preview with sample data.</div>
            </figure>
          </div>
        </div>

        <div className="layer front" aria-hidden="true">
          <span
            className="px spx m-hide"
            data-d="-.6"
            data-r="8"
            style={{ left: "calc(36% - 78px)", bottom: "12%", "--w": "100px" } as React.CSSProperties}
          >
            <svg className="ill" width="120" height="120" viewBox="0 0 120 120">
              <use href="#i-chai" />
            </svg>
          </span>
          <span
            className="px spx m-hide"
            data-d="-.6"
            data-r="-10"
            style={{ right: "2%", top: "16%", "--w": "104px" } as React.CSSProperties}
          >
            <svg className="ill" width="120" height="120" viewBox="0 0 120 120">
              <use href="#i-tag" />
            </svg>
          </span>
        </div>

        <div className="coin" id="coin" ref={coinRef} aria-hidden="true">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <use href="#i-coin" />
          </svg>
        </div>
        <div className="landed-chip" id="landedChip" ref={landedChipRef} aria-hidden="true">
          Logged on the bill
        </div>
      </div>
    </section>
  );
}
