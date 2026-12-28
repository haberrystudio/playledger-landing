// Adapted from PlayLedger's original hero pool game. The solver uses the
// tabletop's local X/Z plane, so camera changes never move the balls.
export const R = 0.069,
  X = 1.71,
  Z = 0.855,
  hole = 0.137;
export const order = [0, 1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15];
const scale = (2 * X) / 440;
// Even at full power the ball travels less than 0.6 radii per step.
const step = 1 / 240;
const start = -X + 2 * X * 0.24;
const opening = R * 0.7 + hole;
export const pockets = [-X, 0, X].flatMap((x) => [-Z, Z].map((z) => [x, z]));
const centers = pockets.map(([x, z]) => [
  x + Math.sign(x) * hole * 0.28,
  z + Math.sign(z) * hole * (x ? 0.28 : 0.45),
]);
const dist = Math.hypot;
function makeBall(x, z, id) {
  return { x, z, id, u: 0, v: 0, sc: 1, sink: 0, pocket: -1 };
}

export function poolGame(rows = 5) {
  const balls = [],
    ripples = [];
  let moving,
    shots,
    scratch,
    angle,
    remainder,
    clock,
    elapsed,
    cueAt,
    rerackAt,
    lastImpact;
  const count = (rows * (rows + 1)) / 2;
  function rack() {
    const d = R * 2.004,
      row = d * 0.8660254,
      front = -X + 2 * X * 0.66;
    balls.length = 0;
    balls.push(makeBall(start, 0, 0));
    for (let r = 0; r < rows; r++)
      for (let k = 0; k <= r; k++)
        balls.push(
          makeBall(front + r * row, (k - r / 2) * d, order[balls.length]),
        );
    moving = scratch = false;
    remainder = 0;
    shots = angle = clock = elapsed = cueAt = rerackAt = 0;
    ripples.length = 0;
    lastImpact = -1;
  }
  rack();
  function ripple(x, z, force) {
    if (clock - lastImpact < 0.05) return;
    lastImpact = clock;
    ripples.push({ x, z, time: clock, force });
    if (ripples.length > 6) ripples.shift();
  }
  function sub(h) {
    const damp = Math.exp(-h * 0.9),
      decel = 28 * scale * h;
    for (const b of balls) {
      if (!b.sc) continue;
      if (b.sink > 0) {
        const [x, z] = pockets[b.pocket];
        b.sink += h * 3;
        b.x += (x - b.x) * Math.min(1, h * 10);
        b.z += (z - b.z) * Math.min(1, h * 10);
        b.sc = Math.max(0, 1 - b.sink);
        if (!b.sc && !b.id) cueAt = clock + 0.8;
        continue;
      }
      const speed = dist(b.u, b.v);
      if (speed) {
        const v = speed * damp - decel;
        const factor = v < 6 * scale ? 0 : v / speed;
        b.u *= factor;
        b.v *= factor;
      }
      b.x += b.u * h;
      b.z += b.v * h;
      for (let i = 0; i < 6; i++) {
        if (dist(b.x - centers[i][0], b.z - centers[i][1]) < opening) {
          b.pocket = i;
          b.sink = 0.001;
          b.u = b.v = 0;
          if (!b.id) scratch = true;
          ripple(...pockets[i], 0.5);
          break;
        }
      }
      if (b.sink) continue;
      let hit = false;
      if (Math.abs(b.x) > X - R) {
        b.x = Math.sign(b.x) * (X - R);
        b.u = -Math.sign(b.x) * Math.abs(b.u) * 0.8;
        hit = true;
      }
      if (Math.abs(b.z) > Z - R) {
        b.z = Math.sign(b.z) * (Z - R);
        b.v = -Math.sign(b.z) * Math.abs(b.v) * 0.8;
        hit = true;
      }
      if (hit && dist(b.u, b.v) > 80 * scale) ripple(b.x, b.z, 0.4);
    }
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      if (!a.sc || a.sink) continue;
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        if (!b.sc || b.sink) continue;
        const dx = b.x - a.x,
          dz = b.z - a.z,
          d = dist(dx, dz);
        if (d >= 2 * R || d < 1e-8) continue;
        const nx = dx / d,
          nz = dz / d,
          overlap = R - d / 2;
        a.x -= nx * overlap;
        a.z -= nz * overlap;
        b.x += nx * overlap;
        b.z += nz * overlap;
        const rv = (b.u - a.u) * nx + (b.v - a.v) * nz;
        if (rv < 0) {
          const impulse = (-(1 + 0.96) * rv) / 2;
          a.u -= impulse * nx;
          a.v -= impulse * nz;
          b.u += impulse * nx;
          b.v += impulse * nz;
          if (-rv > 90 * scale)
            ripple(
              (a.x + b.x) / 2,
              (a.z + b.z) / 2,
              Math.min(0.7, -rv / (700 * scale)),
            );
        }
      }
    }
  }
  function respot() {
    // Try the original head spot first, then search both sides for a clear spot.
    for (let n = 0; n < 80; n++) {
      const x = start + ((n % 16) - 5) * 2.2 * R,
        z = (Math.floor(n / 16) - 2) * 2.2 * R;
      const px = n === 0 ? start : x,
        pz = n === 0 ? 0 : z;
      if (
        balls.every((b) => !b.id || !b.sc || dist(px - b.x, pz - b.z) > R * 2.1)
      ) {
        Object.assign(balls[0], makeBall(px, pz, 0));
        cueAt = 0;
        return;
      }
    }
  }
  function guide() {
    const cue = balls[0],
      dx = Math.cos(angle),
      dz = Math.sin(angle);
    let t = Math.min(
      dx ? ((X - R) * Math.sign(dx) - cue.x) / dx : Infinity,
      dz ? ((Z - R) * Math.sign(dz) - cue.z) / dz : Infinity,
    );
    for (const b of balls) {
      if (!b.id || !b.sc) continue;
      const x = b.x - cue.x,
        z = b.z - cue.z,
        k = x * dx + z * dz,
        h = 4 * R * R - (x * dz - z * dx) ** 2;
      if (k > 0 && h >= 0) t = Math.min(t, k - Math.sqrt(h));
    }
    return Math.max(0, t);
  }
  return {
    balls,
    ripples,
    count,
    reset: rack,
    guide,
    get moving() {
      return moving || !!cueAt;
    },
    get angle() {
      return angle;
    },
    get active() {
      return moving || !!cueAt || !!rerackAt || ripples.length > 0;
    },
    get score() {
      return balls.filter((b) => b.id && !b.sc).length;
    },
    get won() {
      return !!rerackAt;
    },
    get elapsed() {
      return elapsed;
    },
    get clock() {
      return clock;
    },
    get shots() {
      return shots;
    },
    get scratch() {
      return scratch;
    },
    aim(x, z) {
      if (!moving) angle = Math.atan2(z - balls[0].z, x - balls[0].x);
    },
    turn(delta) {
      if (!moving) angle += delta;
    },
    shoot(power) {
      if (this.moving || this.won) return;
      const speed = Math.min(power * 1.7 * 7.4, 1250) * scale;
      balls[0].u = speed * Math.cos(angle);
      balls[0].v = speed * Math.sin(angle);
      shots++;
      moving = true;
      scratch = false;
      remainder = elapsed = 0;
    },
    tick(dt) {
      remainder += dt;
      while (remainder + 1e-10 >= step) {
        remainder -= step;
        clock += step;
        while (ripples.length && clock - ripples[0].time > 0.36)
          ripples.shift();
        if (cueAt && clock >= cueAt) respot();
        if (rerackAt && clock >= rerackAt) {
          rack();
          return;
        }
        if (!moving) continue;
        elapsed += step;
        sub(step);
        moving = balls.some((b) => b.sc && (b.sink || b.u || b.v));
        if (!moving && !balls.some((b) => b.id && b.sc)) rerackAt = clock + 1.3;
      }
    },
  };
}
