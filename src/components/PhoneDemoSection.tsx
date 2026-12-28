"use client";

import { useEffect, useRef } from "react";
import { CheckIcon, PowerIcon, UnitIcon, WhatsAppIcon } from "@/components/Icons";
import { WA_URL, fmt, inr } from "@/lib/playledger-data";

function PcRig({ scene }: { scene: "neon" | "space" }) {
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

export function PhoneDemoSection({ reduceMotion }: { reduceMotion: boolean }) {
  const scrRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  const fingerRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const progRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const shScrRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<HTMLSpanElement>(null);
  const ringTRef = useRef<HTMLSpanElement>(null);
  const ringFgRef = useRef<SVGCircleElement>(null);
  const amtRef = useRef<HTMLElement>(null);
  const billRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const chaiRef = useRef<HTMLSpanElement>(null);
  const chaiNRef = useRef<HTMLElement>(null);
  const todayRef = useRef<HTMLElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const cardTRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<HTMLSpanElement>(null);
  const stopRef = useRef<HTMLSpanElement>(null);
  const paidRef = useRef<HTMLSpanElement>(null);
  const reduceRef = useRef(reduceMotion);
  useEffect(() => {
    reduceRef.current = reduceMotion;
  }, [reduceMotion]);

  useEffect(() => {
    const scr = scrRef.current;
    const stepsEl = stepsRef.current;
    const fin = fingerRef.current;
    const sub = subRef.current;
    const prog = progRef.current;
    const sheet = sheetRef.current;
    const shScr = shScrRef.current;
    const stEl = stateRef.current;
    const ringT = ringTRef.current;
    const ringFg = ringFgRef.current;
    const amtEl = amtRef.current;
    const bill = billRef.current;
    const done = doneRef.current;
    const chai = chaiRef.current;
    const chaiN = chaiNRef.current;
    const todayEl = todayRef.current;
    const pillsEl = pillsRef.current;
    const card = cardRef.current;
    const cardT = cardTRef.current;
    const start = startRef.current;
    const stop = stopRef.current;
    const paid = paidRef.current;

    if (
      !scr ||
      !stepsEl ||
      !fin ||
      !sub ||
      !prog ||
      !sheet ||
      !shScr ||
      !stEl ||
      !ringT ||
      !ringFg ||
      !amtEl ||
      !bill ||
      !done ||
      !chai ||
      !chaiN ||
      !todayEl ||
      !pillsEl ||
      !card ||
      !cardT ||
      !start ||
      !stop ||
      !paid
    ) {
      return;
    }

    const lis = Array.from(stepsEl.querySelectorAll("li"));
    const cards = Array.from(scr.querySelectorAll<HTMLElement>(".pc"));
    const RATE = 2;
    const MIN = 60;
    const LEN = 17000;
    const TODAY = 8300;
    const C = 226.2;
    let timers: number[] = [];
    let raf = 0;
    let t0 = 0;
    let running = false;
    let runFrom = -1;
    let cq = 0;
    let today = TODAY;
    let m = 0;

    function at(ms: number, fn: () => void) {
      timers.push(window.setTimeout(fn, ms));
    }

    function pos(n: HTMLElement) {
      let x = 0;
      let y = 0;
      let el: HTMLElement | null = n;
      while (el && el !== scr) {
        x += el.offsetLeft;
        y += el.offsetTop;
        el = el.offsetParent as HTMLElement | null;
      }
      return [x, y];
    }

    function point(n: HTMLElement) {
      const p = pos(n);
      fin!.classList.add("on");
      fin!.style.transform = `translate(${p[0] + n.offsetWidth * 0.5}px,${p[1] + n.offsetHeight * 0.55}px)`;
    }

    function tap(n: HTMLElement) {
      fin!.classList.remove("tap");
      void fin!.offsetWidth;
      fin!.classList.add("tap");
      n.classList.add("hit");
      window.setTimeout(() => n.classList.remove("hit"), 260);
    }

    function step(i: number, txt: string) {
      lis.forEach((l, k) => l.classList.toggle("on", k === i));
      sub!.textContent = txt;
    }

    function setState(c: string, t: string) {
      stEl!.className = `ph-state ${c}`;
      stEl!.textContent = t;
      shScr!.className = `sh-scr ${c}`;
    }

    function setCard(st: string) {
      card!.className = `pc ${st}`;
    }

    function clockTxt(v: number) {
      const h = Math.floor(v / 60);
      const mm = Math.floor(v % 60);
      const ss = Math.floor((v - Math.floor(v)) * 60);
      return `${h}:${mm < 10 ? "0" : ""}${mm}:${ss < 10 ? "0" : ""}${ss}`;
    }

    function paint(v: number) {
      m = v;
      ringT!.textContent = clockTxt(v);
      ringFg!.style.strokeDashoffset = (C * (1 - Math.min(1, v / 60))).toFixed(1);
      amtEl!.textContent = inr(Math.floor(v) * RATE + cq * 20);
    }

    function pills() {
      let r = 0;
      let f = 0;
      let p = 0;
      cards.forEach((c) => {
        if (c.classList.contains("run")) r++;
        else if (c.classList.contains("pay")) p++;
        else f++;
      });
      pillsEl!.innerHTML = `<span><i style="background:var(--yellow)"></i>${r} playing</span><span><i style="background:var(--chalk)"></i>${f} free</span><span><i style="background:var(--red)"></i>${p} to pay</span>`;
    }

    function paintCards(now: number) {
      const e = (now - t0) / 1000;
      cards.forEach((c) => {
        if (c === card) return;
        if (c.classList.contains("run")) {
          const tNode = c.querySelector(".pc-t");
          if (tNode) tNode.textContent = fmt(Number(c.dataset.b || 0) + e);
        }
      });
      if (card!.classList.contains("run")) cardT!.textContent = clockTxt(m);
      else if (card!.classList.contains("pay")) {
        cardT!.innerHTML = `${inr(MIN * RATE + cq * 20)}<small>to pay</small>`;
      } else {
        cardT!.textContent = "Free";
      }
    }

    function badge() {
      chaiN!.textContent = String(cq);
      chaiN!.classList.toggle("on", cq > 0);
    }

    function reset() {
      timers.forEach(clearTimeout);
      timers = [];
      runFrom = -1;
      cq = 0;
      today = TODAY;
      badge();
      sheet!.classList.remove("on");
      bill!.classList.remove("on");
      done!.classList.remove("on");
      fin!.classList.remove("on", "tap");
      setCard("free");
      setState("free", "Free");
      paint(0);
      pills();
      todayEl!.textContent = inr(today);
    }

    function loop() {
      if (!running) return;
      const now = performance.now();
      const e = (now - t0) % LEN;
      prog!.style.width = `${(e / LEN) * 100}%`;
      if (runFrom >= 0) paint(MIN * Math.min(1, (now - runFrom) / 3400));
      paintCards(now);
      raf = requestAnimationFrame(loop);
    }

    function play() {
      reset();
      t0 = performance.now();
      step(0, "Yellow is playing. Blue is free.");
      at(900, () => point(card!));
      at(1700, () => {
        tap(card!);
        sheet!.classList.add("on");
      });
      at(2500, () => {
        step(0, "Tap Start. The timer runs.");
        point(start!);
      });
      at(3300, () => {
        tap(start!);
        setCard("run");
        setState("run", "Playing");
        runFrom = performance.now();
        pills();
      });
      at(7000, () => {
        step(1, "Tap Chai. It goes on the bill.");
        point(chai!);
      });
      at(7700, () => {
        tap(chai!);
        cq = 1;
        badge();
      });
      at(8400, () => {
        tap(chai!);
        cq = 2;
        badge();
      });
      at(9200, () => {
        step(2, "Tap Stop. The total is ready.");
        point(stop!);
      });
      at(9900, () => {
        tap(stop!);
        runFrom = -1;
        paint(MIN);
        setState("pay", "To pay");
        setCard("pay");
        pills();
        bill!.classList.add("on");
      });
      at(11900, () => {
        step(3, "Tap Paid. Done.");
        point(paid!);
      });
      at(12600, () => {
        tap(paid!);
        done!.classList.add("on");
        fin!.classList.remove("on");
      });
      at(14300, () => {
        const got = MIN * RATE + cq * 20;
        done!.classList.remove("on");
        sheet!.classList.remove("on");
        bill!.classList.remove("on");
        setCard("free");
        setState("free", "Free");
        pills();
        today += got;
        todayEl!.textContent = inr(today);
        todayEl!.classList.remove("pop");
        void todayEl!.offsetWidth;
        todayEl!.classList.add("pop");
        sub!.textContent = `${inr(got)} added to today. PC 3 is free again.`;
      });
      at(LEN, () => {
        if (running) play();
      });
    }

    function staticView() {
      reset();
      t0 = performance.now();
      sheet!.classList.add("on");
      setCard("run");
      setState("run", "Playing");
      cq = 2;
      badge();
      paint(42);
      pills();
      paintCards(t0);
      step(0, "Tap Start. The timer runs.");
      prog!.style.width = "100%";
    }

    function setOn(on: boolean) {
      if (on === running) return;
      running = on;
      if (on) {
        if (reduceRef.current) {
          running = false;
          staticView();
          return;
        }
        play();
        raf = requestAnimationFrame(loop);
      } else {
        cancelAnimationFrame(raf);
        timers.forEach(clearTimeout);
        timers = [];
      }
    }

    const io = new IntersectionObserver(
      (en) => setOn(en[0].isIntersecting && !document.hidden),
      { threshold: 0.3 }
    );
    io.observe(scr);

    const onVis = () => {
      if (document.hidden) setOn(false);
    };
    document.addEventListener("visibilitychange", onVis);

    if (reduceRef.current) {
      staticView();
    } else {
      reset();
      t0 = performance.now();
      paintCards(t0);
    }

    return () => {
      setOn(false);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reduceMotion]);

  return (
    <section className="demo" id="demo" aria-labelledby="demoH">
      <div className="demo-copy">
        <p className="kicker">Watch it work</p>
        <h2 id="demoH">One game. Four taps. Bill ready</h2>
        <ol className="demo-steps" id="dSteps" ref={stepsRef}>
          <li>
            <b>1</b>
            <span>
              Tap <em>Start</em>. The timer runs.
            </span>
          </li>
          <li>
            <b>2</b>
            <span>
              Tap <em>Chai</em>. It goes on the bill.
            </span>
          </li>
          <li>
            <b>3</b>
            <span>
              Tap <em>Stop</em>. The total is ready.
            </span>
          </li>
          <li>
            <b>4</b>
            <span>
              Tap <em>Paid</em>. Done.
            </span>
          </li>
        </ol>
        <a className="btn btn-primary demo-cta" data-wa href={WA_URL} target="_blank" rel="noopener">
          <WhatsAppIcon />
          Book a demo on WhatsApp
        </a>
      </div>
      <div className="demo-rec">
        <div className="phone" aria-hidden="true">
          <div className="ph-notch" />
          <div className="ph-screen" id="phScreen" ref={scrRef}>
            <span className="ph-sb">9:41</span>
            <div className="ph-rec">
              <i />
              REC
            </div>
            <div className="ph-hd">
              <div>
                <small>PlayLedger</small>
                <b>Your Game Zone</b>
              </div>
              <div className="ph-today">
                <small>Today</small>
                <b className="num" id="phToday" ref={todayRef}>
                  ₹8,300
                </b>
              </div>
            </div>
            <div className="ph-pills" id="phPills" ref={pillsRef} />
            <div className="ph-grid">
              <div className="pc run" data-b="3130">
                <div className="pc-art">
                  <div className="mt">
                    <i className="b1" />
                    <i className="b2" />
                    <i className="b3" />
                    <i className="cb" />
                  </div>
                </div>
                <div className="pc-n">
                  <UnitIcon kind="Snooker" />
                  Snooker 1
                </div>
                <div className="pc-t num" />
              </div>
              <div className="pc run" data-b="2290">
                <div className="pc-art">
                  <div className="gs">
                    <div className="sc race">
                      <i />
                      <b />
                    </div>
                    <span className="gs-off">
                      <PowerIcon />
                    </span>
                    <span className="gs-pause">Paused</span>
                  </div>
                </div>
                <div className="pc-n">
                  <UnitIcon kind="PlayStation" />
                  PS 1
                </div>
                <div className="pc-t num" />
              </div>
              <div className="pc run" data-b="1480">
                <div className="pc-art">
                  <div className="gs">
                    <div className="sc field">
                      <i />
                      <b />
                    </div>
                    <span className="gs-off">
                      <PowerIcon />
                    </span>
                    <span className="gs-pause">Paused</span>
                  </div>
                </div>
                <div className="pc-n">
                  <UnitIcon kind="PlayStation" />
                  PS 2
                </div>
                <div className="pc-t num" />
              </div>
              <div className="pc free" id="pc3" ref={cardRef}>
                <div className="pc-art">
                  <PcRig scene="neon" />
                </div>
                <div className="pc-n">
                  <UnitIcon kind="PC" />
                  PC 3
                </div>
                <div className="pc-t num" id="pc3t" ref={cardTRef}>
                  Free
                </div>
              </div>
              <div className="pc run" data-b="2710">
                <div className="pc-art">
                  <PcRig scene="space" />
                </div>
                <div className="pc-n">
                  <UnitIcon kind="PC" />
                  PC 4
                </div>
                <div className="pc-t num" />
              </div>
              <div className="pc pay">
                <div className="pc-art">
                  <div className="gs">
                    <div className="sc race">
                      <i />
                      <b />
                    </div>
                    <span className="gs-off">
                      <PowerIcon />
                    </span>
                    <span className="gs-pause">Paused</span>
                  </div>
                </div>
                <div className="pc-n">
                  <UnitIcon kind="Xbox" />
                  Xbox 1
                </div>
                <div className="pc-t num">
                  ₹180<small>to pay</small>
                </div>
              </div>
            </div>
            <div className="ph-tabs">
              <span className="on">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                Floor
              </span>
              <span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" />
                  <path d="M9 8h6M9 12h6" />
                </svg>
                Bills
              </span>
              <span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Z" />
                  <path d="M17 11h1.5a2 2 0 0 1 0 4H17" />
                </svg>
                Menu
              </span>
              <span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
                </svg>
                Reports
              </span>
            </div>
            <div className="ph-sheet" id="phSheet" ref={sheetRef}>
              <div className="sh-hd">
                <b>
                  <UnitIcon kind="PC" />
                  PC 3
                </b>
                <span id="phState" ref={stateRef} className="ph-state free">
                  Free
                </span>
              </div>
              <div className="sh-scr free" id="shScr" ref={shScrRef}>
                <PcRig scene="neon" />
              </div>
              <div className="sh-mid">
                <div className="ring">
                  <svg viewBox="0 0 80 80" aria-hidden="true">
                    <circle className="bg" cx="40" cy="40" r="36" />
                    <circle className="fg" id="phRingFg" ref={ringFgRef} cx="40" cy="40" r="36" />
                  </svg>
                  <span className="num" id="phRingT" ref={ringTRef}>
                    0:00:00
                  </span>
                </div>
                <div className="sh-amt">
                  <small>So far</small>
                  <b className="num" id="phAmt" ref={amtRef}>
                    ₹0
                  </b>
                  <small>₹2 a minute</small>
                </div>
              </div>
              <div className="sh-menu">
                <span className="ph-chip" id="phChai" ref={chaiRef}>
                  Chai ₹20<em id="phChaiN" ref={chaiNRef}>0</em>
                </span>
                <span className="ph-chip">Samosa ₹30</span>
              </div>
              <div className="ph-btns">
                <span className="ph-btn go" id="phStart" ref={startRef}>
                  Start
                </span>
                <span className="ph-btn stop" id="phStop" ref={stopRef}>
                  Stop
                </span>
              </div>
              <div className="ph-bill" id="phBill" ref={billRef}>
                <div className="ph-bl">
                  <span>PC 3, 60 min</span>
                  <b className="num">₹120</b>
                </div>
                <div className="ph-bl">
                  <span>Chai × 2</span>
                  <b className="num">₹40</b>
                </div>
                <div className="ph-tot">
                  <span>Total</span>
                  <b className="num">₹160</b>
                </div>
                <span className="ph-btn paid" id="phPaid" ref={paidRef}>
                  Paid
                </span>
              </div>
            </div>
            <div className="ph-done" id="phDone" ref={doneRef}>
              <div className="ph-check">
                <CheckIcon />
              </div>
              <b>₹160 paid</b>
              <small>PC 3 is free again</small>
            </div>
            <div className="ph-finger" id="phFinger" ref={fingerRef}>
              <i />
            </div>
          </div>
          <div className="ph-prog">
            <i id="phProg" ref={progRef} />
          </div>
        </div>
        <p className="ph-sub" id="phSub" ref={subRef}>
          Tap Start. The timer runs.
        </p>
        <p className="ph-note">Screen recording of a design preview with sample data. Time is sped up.</p>
      </div>
    </section>
  );
}
