"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./UI";
import { fmt, inr } from "@/lib/playledger-data";

type Scene = ReturnType<typeof import("@/lib/lounge").createLounge>;
const games = [
  {
    name: "Pool table",
    title: "Clear the table",
    hint: "Pull the white ball back and release, or tap to aim and press Shoot.",
    icon: "pool",
    rate: 4,
  },
  {
    name: "TV",
    title: "Violet Run",
    hint: "Steer around traffic. Drag on the TV or use ← and →.",
    icon: "console",
    rate: 3,
  },
  {
    name: "PC 01",
    title: "Quick Draw",
    hint: "Hit the targets in 25 seconds. Five hits in a row earn double points.",
    icon: "pc",
    rate: 2,
  },
  {
    name: "PC 02",
    title: "Star Guard",
    hint: "Protect your base. Drag or use ← and → to move. Your ship fires automatically.",
    icon: "pc",
    rate: 2,
  },
  {
    name: "PC 03",
    title: "Prism Break",
    hint: "Clear all the blocks. Drag or use ← and → to move the paddle.",
    icon: "pc",
    rate: 2,
  },
] as const;
const pins = [
  { id: 1, name: "TV · PS5", elapsed: 1932 },
  { id: 4, name: "PC · 03", elapsed: 0 },
  { id: 0, name: "Pool Table · 01", elapsed: 2715 },
];
const initial: {
  phase: string;
  score: number;
  shots: number;
  scratch: boolean;
  count?: number;
} = { phase: "ready", score: 0, shots: 0, scratch: false };

export function FloorViewer({ onBill }: { onBill: (index: number) => void }) {
  const hero = useRef<HTMLDivElement>(null),
    stage = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const scene = useRef<Scene | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, retry] = useState(0);
  const [station, setStation] = useState(-1);
  const [seconds, setSeconds] = useState(0);
  const [info, report] = useState(initial);
  const [power, setPower] = useState(55);
  const game = games[station];
  function select(id: number) {
    if (id === 5) {
      dialog.current?.close();
      document.getElementById("demo")?.scrollIntoView({ block: "center" });
      return;
    }
    setStation(id);
    if (!dialog.current?.open) dialog.current?.showModal();
    if (stage.current) scene.current?.attach(stage.current, id, true);
  }
  function pressArrow(e: React.PointerEvent<HTMLButtonElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    scene.current?.steer(Number(e.currentTarget.value));
  }
  function releaseArrow() {
    scene.current?.steer(0);
  }
  function keyboardArrow(e: React.MouseEvent<HTMLButtonElement>) {
    if (!e.detail) {
      scene.current?.steer(Number(e.currentTarget.value));
      window.setTimeout(releaseArrow, 110);
    }
  }
  function close() {
    dialog.current?.close();
  }
  useEffect(() => {
    let cancelled = false;
    import("@/lib/lounge")
      .then(({ createLounge }) => {
        if (cancelled || !hero.current) return;
        scene.current = createLounge(hero.current, select, report);
        setState("ready");
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("3D room could not load", error);
          setState("error");
        }
      });
    const start = performance.now();
    const tick = setInterval(
      () => setSeconds(Math.floor((performance.now() - start) / 1000)),
      1000,
    );
    return () => {
      cancelled = true;
      clearInterval(tick);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [attempt]);
  const moving = info.phase === "playing";
  const action =
    station === 0
      ? info.phase === "over"
        ? "Play again"
        : moving
          ? "Rolling…"
          : "Shoot"
      : moving
        ? "Pause"
        : info.phase === "paused"
          ? "Resume"
          : info.phase === "over"
            ? "Play again"
            : "Start game";

  return (
    <div className="preview">
      <div className="lounge">
        <div
          className="room-home"
          ref={hero}
          aria-label="Interactive gaming lounge. Drag to rotate or choose a station."
        />
        {state === "loading" && (
          <div role="status" className="room-load">
            <Icon name="cube" />
            Loading 3D room…
          </div>
        )}
        {state === "error" && (
          <div className="room-load">
            <p>
              The room needs WebGL 2. Check that hardware acceleration is
              enabled.
            </p>
            <button
              onClick={() => {
                setState("loading");
                retry((n) => n + 1);
              }}
            >
              Retry 3D
            </button>
            <a href="#demo">Try billing instead</a>
          </div>
        )}
        {state === "ready" &&
          pins.map(({ name, id, elapsed }) => (
            <button
              key={name}
              className={"pin pin-" + games[id].icon}
              onClick={() => select(id)}
              aria-label={"Play " + games[id].title + " on " + name}
            >
              <span className="pin-icon">
                <Icon name={games[id].icon} />
              </span>
              <span>
                <b>{name}</b>
                <span className="status">
                  <i />
                  {id === 0 && !info.shots
                    ? "Pull back, let go"
                    : elapsed
                      ? fmt(elapsed + seconds).padStart(8, "0")
                      : "Available"}
                  {id === 0 && info.shots > 0 && (
                    <small>
                      {" "}
                      ·{" "}
                      {inr(
                        Math.floor((elapsed + seconds) / 60) * games[id].rate,
                      )}
                    </small>
                  )}
                </span>
              </span>
            </button>
          ))}
      </div>
      {state === "ready" && (
        <button className="explore" onClick={() => select(-1)}>
          <Icon name="rotate" />
          Explore &amp; play
        </button>
      )}
      <dialog
        ref={dialog}
        className="viewer"
        aria-labelledby="viewer-title"
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        onClose={() => {
          if (hero.current) scene.current?.attach(hero.current, -1, false);
          setStation(-1);
        }}
      >
        <div>
          <div className="viewer-bar">
            <h2 id="viewer-title">{game?.title || "Play the room"}</h2>
            {game && (
              <span className="score">
                {station === 0
                  ? info.score +
                    "/" +
                    (info.count ?? 15) +
                    " potted · " +
                    info.shots +
                    (info.shots === 1 ? " shot" : " shots")
                  : "Score " + info.score}
              </span>
            )}
            <button aria-label="Close room" onClick={close}>
              <Icon name="close" />
            </button>
          </div>
          <div className={"viewport" + (game ? " gaming" : "")}>
            <div ref={stage} className="scene" />
            {!game && (
              <>
                <span>Drag to rotate</span>
                <div className="tools">
                  <button
                    aria-label="Zoom in"
                    onClick={() => scene.current?.zoom(1.18)}
                  >
                    <Icon name="plus" />
                  </button>
                  <button
                    aria-label="Zoom out"
                    onClick={() => scene.current?.zoom(1 / 1.18)}
                  >
                    <Icon name="minus" />
                  </button>
                  <button
                    aria-label="Reset camera"
                    onClick={() => scene.current?.resetView()}
                  >
                    <Icon name="reset" />
                  </button>
                </div>
              </>
            )}
          </div>
          {game && (
            <div className="play-panel">
              <p role="status">
                {station === 0 && info.phase === "over"
                  ? "Table cleared in " + info.shots + " shots!"
                  : station === 0 && info.scratch && !moving
                    ? "Scratch. The cue ball is back in play."
                    : game.hint}
              </p>
              <div className="play-controls">
                {station === 0 && (
                  <label>
                    Power{" "}
                    <input
                      type="range"
                      min="5"
                      max="100"
                      step="1"
                      value={power}
                      onChange={(e) => {
                        const p = +e.target.value;
                        setPower(p);
                        scene.current?.setPower(p);
                      }}
                    />
                    {power}%
                  </label>
                )}
                {station !== 2 &&
                  [-1, 1].map((dir) => (
                    <button
                      key={dir}
                      className="direction"
                      aria-label={
                        (station === 0 ? "Aim " : "Move ") +
                        (dir < 0 ? "left" : "right")
                      }
                      value={dir}
                      onPointerDown={pressArrow}
                      onLostPointerCapture={releaseArrow}
                      onClick={keyboardArrow}
                    >
                      {dir < 0 ? "←" : "→"}
                    </button>
                  ))}
                <button
                  className="btn primary small"
                  disabled={station === 0 && moving}
                  onClick={() => scene.current?.action()}
                >
                  {action}
                </button>
                <button
                  className="restart"
                  aria-label="Restart game"
                  onClick={() => scene.current?.reset()}
                >
                  <Icon name="reset" />
                </button>
              </div>
            </div>
          )}
          <div className="station-options">
            <button aria-pressed={!game} onClick={() => select(-1)}>
              Room
            </button>
            {games.map(({ name, title }, id) => (
              <button
                key={name}
                title={title}
                aria-pressed={station === id}
                onClick={() => select(id)}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="viewer-detail">
            <p>
              {game
                ? game.name + " · " + inr(game.rate) + "/min"
                : "Drag the white ball to shoot, or select a station."}
            </p>
            <a
              href="#demo"
              onClick={() => {
                close();
                onBill(Math.min(2, Math.max(0, station)));
              }}
            >
              Try billing <Icon name="arrow" />
            </a>
          </div>
        </div>
      </dialog>
    </div>
  );
}
