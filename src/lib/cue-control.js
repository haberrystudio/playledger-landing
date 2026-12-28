import * as T from "three";
import { R } from "./pool";
import { tableX, tableY, tableZ } from "./room-model";

// Keep a touch-sized handle on the projected cue ball in both camera views.
// Project the drag back onto the felt before calculating the shot direction.
export function cueControl(canvas, camera, table, request, launch) {
  const handle = document.createElement("button"),
    timer = document.createElement("span");
  handle.className = "white-ball";
  handle.type = "button";
  handle.setAttribute(
    "aria-label",
    "Cue ball. Pull back and release to shoot, press Enter to break, or shoot with the arrow keys.",
  );
  timer.className = "shot-clock";
  timer.setAttribute("aria-hidden", "true");
  const plane = new T.Plane(new T.Vector3(0, 1, 0), -(tableY + 0.016 + R));
  const ray = new T.Raycaster(),
    center = new T.Vector3();
  let pull = null,
    hideTimer = 0,
    previousMoving = false;
  function local(e) {
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - rect.left)) / rect.width - 1,
        1 - (2 * (e.clientY - rect.top)) / rect.height,
      ),
      camera,
    );
    return ray.ray.intersectPlane(plane, new T.Vector3());
  }
  function start(e) {
    if (!e.isPrimary || e.button !== 0 || table.moving) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    const p = local(e);
    if (!p) return;
    pull = { id: e.pointerId, p, x: e.clientX, y: e.clientY, length: 0 };
    handle.classList.add("pulling");
    request();
  }
  function move(e) {
    if (pull?.id !== e.pointerId) return;
    const hit = local(e);
    if (!hit) return;
    const b = table.balls[0];
    const pixels = Math.hypot(e.clientX - pull.x, e.clientY - pull.y);
    pull.length = Math.min(170, pixels * (canvas.clientWidth < 500 ? 1.45 : 1));
    if (pixels > 2) table.aim(b.x + pull.p.x - hit.x, b.z + pull.p.z - hit.z);
    request();
  }
  function finish(e) {
    if (pull?.id !== e.pointerId) return;
    if (e.type === "pointerup") move(e);
    const length = pull.length;
    pull = null;
    handle.classList.remove("pulling");
    if (e.type === "pointerup" && length > 14) launch(length / 1.7);
    request();
  }
  function key(e) {
    if (e.repeat || table.moving || pull) return;
    const dir = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
    }[e.key];
    const b = table.balls[0];
    if (dir) table.aim(b.x + dir[0], b.z + dir[1]);
    else if (e.key === "Enter" || e.code === "Space") {
      const next = table.balls.find((o) => o.id && o.sc);
      if (!next) return;
      table.aim(next.x, next.z);
    } else return;
    e.stopPropagation();
    e.preventDefault();
    launch(820 / 12.58);
  }
  handle.addEventListener("pointerdown", start);
  handle.addEventListener("pointermove", move);
  handle.addEventListener("pointerup", finish);
  handle.addEventListener("pointercancel", finish);
  handle.addEventListener("lostpointercapture", finish);
  handle.addEventListener("keydown", key);
  handle.addEventListener("click", (e) => {
    if (!e.detail) launch(820 / 12.58);
  });
  function position(el, dx, dy) {
    el.style.left = ((center.x + 1) * canvas.clientWidth) / 2 + dx + "px";
    el.style.top = ((1 - center.y) * canvas.clientHeight) / 2 + dy + "px";
  }
  return {
    attach(container) {
      pull = null;
      handle.classList.remove("pulling");
      handle.hidden = timer.hidden = true;
      container.append(handle, timer);
    },
    get pulling() {
      return pull !== null;
    },
    get length() {
      return pull?.length || 0;
    },
    update(enabled, closeup) {
      const b = table.balls[0];
      center
        .set(tableX + b.x, tableY + 0.016 + R, tableZ + b.z)
        .project(camera);
      const inView =
        enabled && Math.abs(center.x) < 1 && Math.abs(center.y) < 1;
      handle.hidden = !inView || table.moving || table.won;
      handle.classList.toggle("overhead", closeup);
      position(handle, 0, 0);
      if (table.moving || pull) {
        clearTimeout(hideTimer);
        timer.hidden = !inView;
        const t = Math.floor(table.elapsed);
        timer.textContent = pull
          ? Math.round(pull.length / 1.7) + "%"
          : Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
        position(timer, center.x > 0.62 ? -55 : 14, center.y > 0.67 ? 12 : -35);
      } else if (previousMoving) {
        hideTimer = window.setTimeout(() => {
          timer.hidden = true;
        }, 2800);
      } else if (!inView || timer.textContent.includes("%"))
        timer.hidden = true;
      previousMoving = table.moving;
    },
    dispose() {
      clearTimeout(hideTimer);
      handle.remove();
      timer.remove();
    },
  };
}
