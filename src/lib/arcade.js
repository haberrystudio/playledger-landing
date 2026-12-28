// Original games running on the physical monitor textures. Coordinates are in screen space.
const W = 800,
  H = 450;
const limit = (n, a, b) => Math.max(a, Math.min(n, b));
function rect(c, x, y, w, h, color, r = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function poly(c, color, ...points) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fill();
}
function text(c, msg, x, y, size = 21, color = "white") {
  c.font = "700 " + size + "px Arial";
  c.fillStyle = color;
  c.textAlign = "center";
  c.fillText(msg, x, y);
}
function skyline(race) {
  const bg = document.createElement("canvas");
  bg.width = W;
  bg.height = H;
  const c = bg.getContext("2d");
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#170c60");
  sky.addColorStop(0.35, race ? "#f661b7" : "#cd6bff");
  sky.addColorStop(0.48, race ? "#ffca65" : "#ffbfed");
  sky.addColorStop(1, "#3211a4");
  rect(c, 0, 0, W, H, sky);
  for (let i = 0; i < 110; i++)
    dot(c, (i * 379) % W, (i * 197) % 143, (i % 3) * 0.62, "#fff9");
  const sx = race ? 400 : 545;
  c.shadowBlur = 48;
  c.shadowColor = "#fff9ce";
  dot(c, sx, 155, race ? 84 : 49, "#fff7cb");
  c.shadowBlur = 0;
  if (race) {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 28; i++) {
        const x = (i * 93) % 800,
          w = 18 + (i % 6) * 7,
          h = 22 + Math.abs(400 - x) * (0.1 + ((i * 73) % 31) / 63);
        rect(c, x, 222 - h, w, h, j ? "#201052" : "#671887");
        rect(c, x, 222 - h, 3, h, i % 2 ? "#ec3cff" : "#68eaff");
        for (let u = 5; u < w - 3; u += 8)
          for (let v = 9; v < h; v += 12)
            rect(
              c,
              x + u,
              222 - h + v,
              4,
              4,
              (u * v) % 7 < 4 ? "#fec967" : "#7948c3",
            );
      }
  } else {
    for (let k = 0; k < 4; k++) {
      const base = 217 + k * 47;
      for (let i = 0; i < 9; i++) {
        const x = i * 123 - 75 + (k % 2) * 45,
          y = base - 40 - 90 * Math.cos(i * 6.8 + k);
        poly(
          c,
          ["#b84bf3", "#7727ce", "#5025b5", "#210c68"][k],
          x - 180,
          base + 80,
          x,
          y,
          x + 180,
          base + 80,
        );
        poly(
          c,
          ["#fedfff", "#f099ff", "#a24ded", "#6834ec"][k],
          x - 180,
          base + 80,
          x,
          y,
          x - 21,
          y + 52,
          x - 12,
          y + 45,
          x - 50,
          y + 93,
        );
      }
    }
    for (let i = 0; i < 130; i++) {
      const x = i * 7,
        h = 28 + Math.sin(i * 17) * 27 + Math.cos(i * 0.031) * 47;
      poly(c, "#170c4c", x - 20, 450, x, 405 - h, x + 20, 450);
    }
  }
  return bg;
}
function car(c, x, y, s, color) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  rect(c, -94, -24, 188, 34, "#120722");
  for (const k of [-1, 1]) rect(c, k * 79 - 17, -51, 34, 67, "#08081c", 7);
  poly(
    c,
    color,
    -103,
    -15,
    -106,
    -61,
    -76,
    -72,
    -52,
    -100,
    52,
    -100,
    76,
    -72,
    106,
    -61,
    103,
    -15,
    80,
    0,
    -80,
    0,
  );
  poly(c, "#161638", -66, -72, -48, -95, 48, -95, 66, -72);
  poly(c, "#7b78af", -57, -77, -48, -93, 38, -93, -10, -86);
  poly(c, "#ffefa8", -103, -60, -74, -72, 74, -72, 103, -60, 65, -65, -65, -65);
  rect(c, -98, -57, 196, 27, "#260e2b", 7);
  c.shadowColor = "#ff1447";
  c.shadowBlur = 15;
  for (const k of [-1, 1]) {
    rect(c, k * 61 - 32, -52, 64, 9, "#ff1b37", 5);
    rect(c, k * 61 - 30, -50, 60, 3, "#fff4b8");
    dot(c, k * 65, -13, 10, "#878fa8");
    dot(c, k * 65, -13, 7, "#140e26");
  }
  c.shadowBlur = 0;
  rect(c, -37, -24, 74, 23, "#1d172e", 6);
  rect(c, -22, -43, 44, 15, "#fff5b1", 2);
  text(c, "PLAY", -0, -31, 12, "#29203d");
  c.restore();
}
function road(c, time, offset, traffic) {
  rect(c, 0, 220, 800, 240, "#211342");
  poly(c, "#44355b", 330, 220, 470, 220, 864, 450, -64, 450);
  for (let i = 0; i < 20; i++) {
    const t = (i / 20 + time * 0.69) % 1,
      z = t * t,
      y = 220 + z * 230;
    for (const k of [-1, 1]) {
      const x = 400 + k * (70 + 394 * z);
      rect(c, x, y, 9 + z * 42, 1 + 13 * z, i % 2 ? "#df1ebd" : "#5bd9ff");
      if (i % 2)
        rect(c, 400 + k * (24 + 131 * z), y, 1 + z * 9, 2 + z * 27, "#fdf0ff");
      if (i % 3 === 0)
        rect(
          c,
          x + k * (19 + z * 81),
          y - 160 * t,
          4 + 6 * z,
          160 * t,
          "#cc73ff",
        );
    }
  }
  for (const obj of [...traffic].sort((a, b) => a.t - b.t)) {
    car(
      c,
      400 + obj.lane * (39 + 208 * obj.t * obj.t),
      224 + obj.t * obj.t * 225,
      0.16 + 0.8 * obj.t ** 2,
      obj.color,
    );
  }
  car(c, 400 + offset * 205, 407, 1.04, "#ff780b");
}

export function createArcade(id, canvas) {
  canvas.width = 960;
  canvas.height = 540;
  const c = canvas.getContext("2d");
  c.scale(1.2, 1.2);
  const bg = skyline(id === 1);
  let phase,
    score,
    clock,
    player,
    target,
    objects,
    shots,
    delay,
    ball,
    bricks,
    reason,
    chain,
    dir;
  function reset() {
    phase = "ready";
    score = clock = delay = chain = dir = 0;
    reason = "";
    player = target = 400;
    objects = [];
    shots = [];
    ball = { x: 400, y: 330, u: 205, v: -235 };
    bricks = Array.from({ length: 36 }, (_, i) => ({
      x: 35 + (i % 9) * 82,
      y: 66 + Math.floor(i / 9) * 38,
      alive: true,
    }));
    if (id === 2) spawn();
  }
  function spawn() {
    objects = [
      { x: 62 + Math.random() * 676, y: 104 + Math.random() * 288, r: 40 },
    ];
  }
  function end(msg) {
    phase = "over";
    reason = msg;
  }
  function tick(dt) {
    clock += dt;
    delay -= dt;
    if (id === 2) {
      if (clock >= 25) end("Time’s up");
      return;
    }
    const half = id === 1 ? 195 : id === 3 ? 34 : 70;
    if (dir && id !== 1)
      target = player + dir * Math.max(dt * 690, Math.abs(target - player));
    target = limit(target, half, W - half);
    player += limit(target - player, -dt * 1050, dt * 1050);
    if (id === 1) {
      if (delay <= 0) {
        const lane = Math.floor(Math.random() * 3) - 1;
        objects.push({
          lane,
          t: 0,
          color: ["#32cffd", "#ff3a77", "#9f55ff"][lane + 1],
        });
        delay = Math.max(0.86, 1.45 - clock * 0.012);
      }
      for (const o of objects) {
        o.t += dt * Math.min(0.91, 0.44 + clock * 0.008);
        if (
          o.t > 0.77 &&
          o.t < 1.04 &&
          Math.abs(400 + o.lane * (39 + 208 * o.t ** 2) - player) < 171
        )
          end("Crash");
        if (o.t > 1.04 && !o.passed) {
          o.passed = true;
          score++;
        }
      }
      objects = objects.filter((o) => o.t < 1.2);
    } else if (id === 3) {
      if (delay <= 0) {
        objects.push({
          x: 42 + Math.random() * 716,
          y: 12,
          r: 18 + Math.random() * 13,
        });
        delay = Math.max(0.36, 1 - clock * 0.013);
      }
      if (!shots.length || shots.at(-1).y < 330)
        shots.push({ x: player, y: 377 });
      for (const s of shots) s.y -= dt * 535;
      for (const o of objects) {
        o.y += dt * (93 + Math.min(155, clock * 3));
        const hit = shots.find(
          (s) => !s.dead && Math.hypot(s.x - o.x, s.y - o.y) < o.r + 6,
        );
        if (hit) {
          o.dead = true;
          hit.dead = true;
          score++;
        } else if (o.y > 430 || Math.hypot(o.x - player, o.y - 394) < o.r + 19)
          end("Base breached");
      }
      objects = objects.filter((o) => !o.dead);
      shots = shots.filter((s) => !s.dead && s.y > 0);
    } else {
      for (let n = 0; n < 4; n++) {
        const prev = ball.y;
        ball.x += (ball.u * dt) / 4;
        ball.y += (ball.v * dt) / 4;
        if (ball.x < 9 || ball.x > 791) {
          ball.u = ball.x < 9 ? Math.abs(ball.u) : -Math.abs(ball.u);
          ball.x = limit(ball.x, 9, 791);
        }
        if (ball.y < 9) ball.v = Math.abs(ball.v);
        if (
          ball.v > 0 &&
          prev <= 390 &&
          ball.y >= 390 &&
          Math.abs(ball.x - player) < 78
        ) {
          const ang = (ball.x - player) * 0.014,
            speed = Math.min(530, 320 + score * 7);
          ball.u = Math.sin(ang) * speed;
          ball.v = -Math.cos(ang) * speed;
        }
        if (ball.y > 462) {
          end("Ball lost");
          break;
        }
        const b = bricks.find(
          (b) =>
            b.alive &&
            ball.x > b.x - 9 &&
            ball.x < b.x + 81 &&
            ball.y > b.y - 9 &&
            ball.y < b.y + 37,
        );
        if (b) {
          b.alive = false;
          score++;
          if (prev <= b.y - 9 || prev >= b.y + 37) ball.v *= -1;
          else ball.u *= -1;
          if (score === bricks.length) {
            end("All clear");
            break;
          }
        }
      }
    }
  }
  function draw(active, attract = 0) {
    c.drawImage(bg, 0, 0);
    if (id === 1) {
      if (active) road(c, clock, (player - 400) / 205, objects);
      else
        road(c, attract, Math.sin(attract * 1.5) * 0.22, [
          { lane: -1, t: (attract * 0.26) % 1.27, color: "#39bffc" },
          { lane: 1, t: (0.55 + attract * 0.26) % 1.27, color: "#ff257e" },
        ]);
    }
    if (!active) return;
    if (id !== 1) rect(c, 0, 0, W, H, "#0b063799");
    if (id === 2) {
      const o = objects[0];
      for (let i = 4; i > 0; i--)
        dot(c, o.x, o.y, i * 10, i % 2 ? "#ff456d" : "white");
      text(c, Math.ceil(Math.max(0, 25 - clock)) + "s", 400, 38, 25);
    }
    if (id === 3) {
      for (const o of objects) {
        dot(c, o.x, o.y, o.r, "#ff6486");
        dot(c, o.x, o.y, o.r * 0.7, "#ab3467");
        dot(c, o.x - 5, o.y - 7, 7, "#ffd86b");
      }
      for (const s of shots) rect(c, s.x - 3, s.y, 6, 18, "#7dffff", 3);
      poly(
        c,
        "#fff",
        player - 31,
        418,
        player,
        369,
        player + 31,
        418,
        player,
        407,
      );
      poly(c, "#2ff", player - 9, 415, player, 393, player + 9, 415);
    }
    if (id === 4) {
      bricks.forEach((b, i) => {
        if (b.alive)
          rect(
            c,
            b.x,
            b.y,
            72,
            28,
            ["#ff5491", "#ffb443", "#40f2d1", "#ad81ff"][Math.floor(i / 9)],
            6,
          );
      });
      dot(c, ball.x, ball.y, 9, "white");
      rect(c, player - 70, 399, 140, 14, "#52ffec", 7);
    }
    rect(c, 16, 12, 155, 40, "#100929db", 11);
    text(c, "SCORE   " + score, 94, 40, 21);
    if (phase !== "playing") {
      rect(c, 132, 161, 536, 121, "#120a30ed", 22);
      text(
        c,
        phase === "over"
          ? reason + "  ·  " + score
          : phase === "paused"
            ? "Paused"
            : ["", "Violet Run", "Quick Draw", "Star Guard", "Prism Break"][id],
        400,
        216,
        40,
      );
      text(
        c,
        phase === "over"
          ? "Tap to play again"
          : phase === "paused"
            ? "Tap to resume"
            : "Tap to start",
        400,
        255,
        24,
        "#d9c6ff",
      );
    }
  }
  reset();
  return {
    draw,
    tick,
    reset,
    get phase() {
      return phase;
    },
    get score() {
      return score;
    },
    steer(d) {
      if (d && id !== 1 && !dir) target = player + d * 44;
      if (d && id === 1 && !dir)
        target = limit(
          400 + 205 * (Math.round((target - 400) / 205) + d),
          195,
          605,
        );
      dir = d;
    },
    pause() {
      if (phase === "playing") phase = "paused";
      dir = 0;
      target = player;
    },
    start() {
      if (phase === "over") reset();
      phase = "playing";
    },
    point(x, y, down) {
      if (phase !== "playing") {
        if (down) this.start();
        return;
      }
      if (id === 2) {
        if (!down) return;
        const o = objects[0];
        if (Math.hypot(o.x - x, o.y - y) <= o.r) {
          chain++;
          score += chain >= 5 ? 2 : 1;
          spawn();
        } else chain = 0;
      } else target = x;
    },
  };
}
