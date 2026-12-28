import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  paint,
  wallPaint,
  floorPaint,
  felt,
  fabric,
  billiard,
  keys,
} from "./room-surfaces";
import { R, pockets, hole, order } from "./pool";
import { createArcade } from "./arcade";

export const tableX = -0.12,
  tableZ = 2.74,
  tableY = 1.17;
export const screens = [
  [-3.606, 2.04, 0.04, 4.1],
  ...[-2.22, 0, 2.22].map((x) => [x - 0.17, 1.62, -3.26, 1.41]),
];

export function buildRoom(scene) {
  const colors = new Map(),
    pi = Math.PI;
  const basic = (color) => new T.MeshBasicMaterial({ color });
  const solid = (color, roughness = 0.52, metalness = 0.12) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const dark = solid(0x171421, 0.36, 0.39),
    black = solid(0x0d0c13, 0.42, 0.22),
    chrome = solid(0xcac2dd, 0.2, 0.86),
    purple = solid(0x853ae8, 0.56, 0.2);
  const neon = basic(0xffcaff),
    led = basic(0xd024ff),
    blue = basic(0x6292ff);
  let parent;
  const groups = [];
  function group(station = -1, angle = 0) {
    parent = new T.Group();
    parent.rotation.y = angle;
    parent.userData.station = station;
    scene.add(parent);
    groups.push(parent);
    return parent;
  }
  function mesh(g, m, x, y, z, to = parent) {
    if (!m.isMaterial) {
      if (!colors.has(m)) colors.set(m, solid(m));
      m = colors.get(m);
    }
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    to.add(o);
    o.castShadow = o.receiveShadow = !m.isMeshBasicMaterial;
    return o;
  }
  const box = (x, y, z, w, h, d, m, r = 0) =>
    mesh(
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
    );
  const cyl = (x, y, z, top, bottom, h, m) =>
    mesh(new T.CylinderGeometry(top, bottom, h, 24), m, x, y, z);
  function oval(x, y, z, rx, ry, rz, m) {
    const o = mesh(new T.SphereGeometry(1, 14, 10), m, x, y, z);
    o.scale.set(rx, ry, rz);
    return o;
  }
  const face = (x, y, z, w, h, m) =>
    mesh(new T.PlaneGeometry(w, h), m, x, y, z);
  const top = (x, y, z, w, d, m) => {
    const f = face(x, y, z, w, d, m);
    f.rotation.x = -pi / 2;
    return f;
  };
  const shadow = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#0a0416dd");
    g.addColorStop(0.5, "#0a041672");
    g.addColorStop(1, "#0a041600");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  shadow.transparent = true;
  shadow.depthWrite = false;
  group();
  box(0, -0.18, 0, 8.34, 0.38, 8.34, dark, 0.13);
  top(0, 0.014, 0, 8.12, 8.12, floorPaint());
  for (const back of [true, false]) {
    group(-1, back ? 0 : pi / 2).userData.wall = true;
    box(0, 1.86, -4, 8.32, 3.94, 0.3, dark, 0.11);
    face(0, 1.88, -3.843, 8.1, 3.71, wallPaint(back));
    box(0, 3.685, -3.823, 8.1, 0.035, 0.035, neon);
    box(0, 0.108, -3.811, 8, 0.038, 0.035, led);
    box(0, 0.056, -3.831, 8.18, 0.094, 0.1, black);
    for (const x of [-4.05, 4.05])
      box(x, 1.84, -3.85, 0.09, 3.82, 0.16, dark, 0.04);
  }
  const arcade = [];
  function monitor(id, x, y, z, w) {
    const canvas = document.createElement("canvas"),
      game = createArcade(id, canvas);
    game.draw(false);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.minFilter = T.LinearFilter;
    map.generateMipmaps = false;
    const h = (w * 9) / 16;
    box(x, y, z - 0.075, w + 0.09, h + 0.09, 0.135, black, 0.04);
    face(x, y, z, w, h, new T.MeshBasicMaterial({ map }));
    arcade[id] = { game, map };
  }
  // Console, AV cabinet and upholstered lounge
  group(1, pi / 2);
  monitor(1, -0.04, 2.04, -3.606, 4.1);
  box(0, 0.43, -3.33, 4.48, 0.55, 0.9, dark, 0.055);
  for (const x of [-1.5, 0, 1.5])
    box(x, 0.44, -2.875, 1.47, 0.48, 0.03, black, 0.015);
  box(0, 0.17, -2.88, 4.38, 0.038, 0.03, neon);
  box(0, 0.79, -3.29, 1.77, 0.13, 0.19, black, 0.045);
  for (const x of [-0.72, 0.72]) face(x, 0.79, -3.192, 0.09, 0.045, chrome);
  box(-1.67, 1.13, -3.19, 0.16, 0.82, 0.4, black, 0.04);
  for (const k of [-1, 1])
    box(
      -1.67 + 0.104 * k,
      1.13,
      -3.19,
      0.055,
      0.86,
      0.46,
      0xfafafa,
      0.025,
    ).rotation.z = -k * 0.065;
  box(-1.59, 1.12, -2.98, 0.017, 0.74, 0.022, blue);
  for (const x of [-1.21, 1.33]) {
    oval(x, 0.8, -3.1, 0.19, 0.074, 0.105, 0xeeeeff);
    for (const k of [-1, 1]) {
      oval(
        x + k * 0.147,
        0.765,
        -3.022,
        0.054,
        0.055,
        0.116,
        0xeeeeff,
      ).rotation.y = 0.34 * k;
      cyl(x + k * 0.08, 0.871, -3.075, 0.033, 0.033, 0.02, black);
    }
  }
  const velvet = fabric("#502576"),
    cushion = fabric("#7134ab");
  top(0, 0.029, -1.89, 3.29, 2.76, fabric("#4d465c"));
  box(0, 0.31, -1.42, 2.94, 0.38, 1.17, velvet, 0.13);
  for (const k of [-1, 1]) {
    for (const z of [-0.98, -1.83])
      cyl(k * 1.3, 0.115, z, 0.062, 0.052, 0.21, chrome);
    box(0.637 * k, 0.58, -1.52, 1.254, 0.25, 0.89, cushion, 0.1);
    box(0.655 * k, 0.877, -1.03, 1.32, 0.88, 0.31, velvet, 0.14).rotation.x =
      0.12;
    box(0.65 * k, 0.93, -1.197, 1.22, 0.69, 0.22, cushion, 0.1).rotation.x =
      0.18;
    box(1.383 * k, 0.633, -1.438, 0.258, 0.654, 1.144, velvet, 0.117);
    box(k * 0.71, 0.225, -2.56, 0.063, 0.41, 0.52, black, 0.02);
  }
  box(0, 0.447, -2.56, 1.67, 0.094, 0.61, dark, 0.04);
  cyl(-0.25, 0.56, -2.56, 0.199, 0.117, 0.15, 0xf3dcab);
  for (let i = 0; i < 23; i++)
    oval(
      -0.25 + 0.129 * Math.sin(i * 3.4),
      0.64 + 0.02 * Math.sin(i),
      -2.56 + 0.106 * Math.cos(i * 5),
      0.048,
      0.05,
      0.044,
      i % 2 ? 0xf1b347 : 0xffebad,
    );

  const keyboard = keys();
  const leather = fabric("#1c1928");
  // Individually selectable workstations
  for (const [i, x] of [-2.22, 0, 2.22].entries()) {
    group(i + 2);
    box(x, 0.911, -3.17, 2.21, 0.121, 1.206, dark, 0.049);
    for (const dx of [-1.027, 1.027])
      box(x + dx, 0.45, -3.2, 0.085, 0.9, 1.02, black);
    box(x, 0.835, -2.586, 2.124, 0.028, 0.032, led);
    box(x - 0.17, 1.184, -3.42, 0.108, 0.4, 0.09, dark);
    box(x - 0.17, 1, -3.34, 0.54, 0.053, 0.26, black, 0.024);
    monitor(i + 2, x - 0.17, 1.62, -3.26, 1.41);
    box(x - 0.164, 1.014, -2.865, 0.883, 0.076, 0.298, black, 0.03);
    top(x - 0.164, 1.055, -2.865, 0.846, 0.262, keyboard);
    oval(x + 0.49, 1.03, -2.856, 0.08, 0.067, 0.131, black);
    box(x + 0.49, 1.095, -2.887, 0.015, 0.009, 0.045, led);
    box(x + 0.847, 1.446, -3.22, 0.431, 0.94, 0.729, black, 0.046);
    for (const y of [1.222, 1.641]) {
      for (const r of [0.15, 0.114])
        mesh(
          new T.TorusGeometry(r, 0.015, 6, 32),
          r > 0.12 ? led : blue,
          x + 0.847,
          y,
          -2.844,
        );
      for (let j = 0; j < 6; j++) {
        const a = (j * pi) / 3;
        oval(
          x + 0.847 + 0.07 * Math.sin(a),
          y + 0.07 * Math.cos(a),
          -2.852,
          0.033,
          0.074,
          0.009,
          purple,
        ).rotation.z = -a + 0.28;
      }
    }
    // Racing seats with bolsters, piping, wheels and gas lift
    const chair = group(i + 2);
    chair.scale.set(1.09, 1.13, 1.05);
    chair.position.set(x - 0.125, 0, -1.835);
    chair.rotation.y = [0.055, -0.15, -0.27][i];
    cyl(0, 0.31, 0, 0.063, 0.065, 0.447, chrome);
    cyl(0, 0.23, 0, 0.099, 0.105, 0.239, dark);
    for (let j = 0; j < 5; j++) {
      const a = (j * 2 * pi) / 5,
        u = Math.sin(a),
        v = Math.cos(a);
      box(
        0.219 * u,
        0.179,
        0.219 * v,
        0.063,
        0.064,
        0.49,
        black,
        0.026,
      ).rotation.y = a;
      cyl(0.411 * u, 0.104, 0.411 * v, 0.074, 0.074, 0.091, black).rotation.z =
        pi / 2;
    }
    box(0, 0.552, 0, 0.792, 0.209, 0.768, leather, 0.083);
    box(0, 0.491, 0, 0.778, 0.039, 0.725, purple, 0.017);
    box(0, 1.103, 0.319, 0.67, 1.286, 0.213, leather, 0.103).rotation.x = 0.14;
    box(0, 1.626, 0.412, 0.542, 0.344, 0.253, black, 0.114).rotation.x = 0.14;
    box(0, 1.486, 0.516, 0.312, 0.078, 0.042, purple, 0.018).rotation.x = 0.14;
    for (const k of [-1, 1]) {
      oval(k * 0.322, 1.066, 0.289, 0.103, 0.523, 0.166, dark).rotation.x =
        0.14;
      box(
        k * 0.309,
        1.163,
        0.448,
        0.038,
        0.95,
        0.033,
        purple,
        0.016,
      ).rotation.x = 0.139;
      box(k * 0.415, 0.658, 0, 0.056, 0.412, 0.08, black, 0.02);
      box(k * 0.415, 0.877, 0, 0.106, 0.075, 0.483, dark, 0.032);
      box(k * 0.331, 0.647, 0.01, 0.085, 0.096, 0.665, purple, 0.042);
    }
  }
  // Solid wood rails, silver pocket surrounds and inlaid diamonds
  const pool = group(0);
  pool.position.set(tableX, 0, tableZ);
  for (const dx of [-1.551, 1.551])
    for (const dz of [-0.705, 0.705]) {
      cyl(dx, 0.501, dz, 0.184, 0.119, 0.946, black);
      cyl(dx, 0.09, dz, 0.144, 0.163, 0.108, chrome);
      cyl(dx, 0.047, dz, 0.16, 0.16, 0.042, black);
      top(dx, 0.021, dz, 0.743, 0.743, shadow);
    }
  box(0, 0.972, 0, 3.899, 0.403, 2.17, dark, 0.121);
  box(0, 1.086, 0, 3.967, 0.12, 2.233, chrome, 0.054);
  box(0, 1.122, 0, 3.995, 0.125, 2.251, black, 0.058);
  top(0, tableY + 0.016, 0, 3.59, 1.869, felt());
  for (const k of [-1, 1]) {
    for (const side of [-1, 1]) {
      box(side * 0.857, 1.206, k * 0.891, 1.473, 0.111, 0.081, 0x065739, 0.037);
      box(side * 0.855, 1.194, k * 1.011, 1.54, 0.163, 0.226, dark, 0.055);
      for (let i = 1; i <= 3; i++)
        box(
          side * i * 0.43,
          1.277,
          k * 1.009,
          0.025,
          0.006,
          0.025,
          chrome,
        ).rotation.y = 0.785;
    }
    box(k * 1.754, 1.205, 0, 0.089, 0.117, 1.5, 0x065739, 0.036);
    box(k * 1.87, 1.194, 0, 0.246, 0.163, 1.628, dark, 0.055);
    for (let j = -1; j <= 1; j++)
      box(k * 1.86, 1.277, j * 0.43, 0.025, 0.006, 0.025, chrome).rotation.y =
        0.785;
  }
  for (const [x, z] of pockets) {
    box(
      x * 1.073,
      1.199,
      z * 1.126,
      x ? 0.33 : 0.24,
      0.139,
      0.317,
      chrome,
      0.064,
    );
    cyl(x, 1.272, z, hole + 0.011, hole + 0.011, 0.023, black);
    cyl(x, 1.285, z, hole, hole, 0.006, basic(0x030208));
  }
  const balls = Array.from({ length: order.length }, (_, i) => {
    const ball = mesh(
      new T.SphereGeometry(R, 32, 24),
      billiard(order[i]),
      0,
      1.186 + R,
      0,
    );
    ball.castShadow = false;
    ball.rotation.set(-1, 0.5 + i * 0.41, 0.25 * i);
    return { ball, shade: top(0, 1.188, 0, 0.25, 0.25, shadow) };
  });
  const cue = new T.Group();
  pool.add(cue);
  const shaft = mesh(
    new T.CylinderGeometry(0.012, 0.027, 1.87, 14),
    0xfad5a0,
    -0.935,
    0,
    0,
    cue,
  );
  shaft.rotation.z = -pi / 2;
  mesh(
    new T.CylinderGeometry(0.028, 0.033, 0.796, 14),
    dark,
    -2.26,
    0,
    0,
    cue,
  ).rotation.z = -pi / 2;
  mesh(
    new T.CylinderGeometry(0.029, 0.029, 0.056, 14),
    chrome,
    -1.874,
    0,
    0,
    cue,
  ).rotation.z = -pi / 2;
  mesh(
    new T.CylinderGeometry(0.014, 0.014, 0.025, 14),
    0x288cd6,
    0,
    0,
    0,
    cue,
  ).rotation.z = -pi / 2;
  cue.children.forEach((part) => {
    part.castShadow = false;
  });
  const aim = new T.Group();
  pool.add(aim);
  const ring = mesh(
    new T.RingGeometry(R - 0.006, R, 40),
    basic(0xffffff),
    0,
    0.003,
    0,
    aim,
  );
  ring.rotation.x = -pi / 2;
  const dots = Array.from({ length: 42 }, () => {
    const o = mesh(
      new T.CircleGeometry(0.009, 8),
      basic(0xfdfdfd),
      0,
      0,
      0,
      aim,
    );
    o.rotation.x = -pi / 2;
    return o;
  });

  // Checkout counter and refreshments
  const desk = group(5);
  desk.position.z = 0.24;
  box(3.09, 0.609, 0.077, 1.139, 1.174, 2.855, black, 0.152);
  for (let j = 0; j < 34; j++)
    box(3.658, 0.599, -1.181 + j * 0.076, 0.025, 1.002, 0.029, dark);
  box(3.09, 1.143, 0.077, 1.18, 0.086, 2.9, led, 0.035);
  box(3.09, 1.149, 0.077, 1.19, 0.04, 2.91, neon, 0.019);
  box(3.09, 0.1, 0.077, 1.11, 0.069, 2.82, led, 0.029);
  for (let j = 0; j < 13; j++)
    box(2.636 + j * 0.076, 0.599, 1.513, 0.027, 1, 0.025, dark);
  box(3.09, 1.239, 0.077, 1.214, 0.151, 2.94, dark, 0.071);
  box(3.11, 1.351, 0.869, 0.44, 0.06, 0.623, black, 0.03);
  box(3.11, 1.498, 0.869, 0.11, 0.376, 0.213, black);
  box(3.11, 1.707, 0.869, 0.116, 0.543, 0.781, black, 0.04).rotation.z = 0.34;
  box(3.247, 1.382, 0.341, 0.337, 0.108, 0.212, 0x434359, 0.041).rotation.z =
    -0.19;
  box(3.263, 1.447, 0.341, 0.211, 0.023, 0.148, blue).rotation.z = -0.19;
  for (const z of [-0.155, -0.596]) {
    cyl(3.243, 1.532, z, 0.19, 0.168, 0.428, solid(0xe2a965, 0.21));
    for (let j = 0; j < 19; j++)
      oval(
        3.242 + 0.163 * Math.sin(j * 2.2),
        1.388 + j * 0.017,
        z + 0.16 * Math.cos(j * 2.2),
        0.058,
        0.053,
        0.051,
        [0xfcb430, 0xf3714e, 0xfaf4ce][j % 3],
      );
    cyl(3.243, 1.761, z, 0.159, 0.191, 0.044, chrome);
    oval(3.243, 1.813, z, 0.044, 0.052, 0.044, chrome);
  }
  for (let j = 0; j < 4; j++) {
    const x = 2.838 + (j % 2) * 0.294,
      z = -0.84 - Math.floor(j / 2) * 0.237;
    box(
      x,
      1.631,
      z,
      0.232,
      0.598,
      0.177,
      [0xd24726, 0xffab04, 0x2b57cf, 0xa62533][j],
      0.05,
    ).rotation.x = -0.14;
    oval(x + 0.12, 1.681, z, 0.024, 0.109, 0.069, 0xffdb84);
  }
  // Curved leaves with a central rib and fine secondary veins.
  const leafMat = paint(
    128,
    256,
    (c) => {
      const g = c.createLinearGradient(0, 0, 128, 0);
      g.addColorStop(0, "#214414");
      g.addColorStop(0.47, "#689f2d");
      g.addColorStop(0.52, "#385f18");
      g.addColorStop(1, "#1d5019");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 256);
      c.strokeStyle = "#a4cf6e88";
      c.lineWidth = 2;
      for (let j = 0; j < 10; j++)
        for (const side of [-1, 1]) {
          c.beginPath();
          c.moveTo(64, 69 + j * 20);
          c.quadraticCurveTo(
            64 + side * 53,
            40 + j * 20,
            64 + side * 65,
            13 + j * 20,
          );
          c.stroke();
        }
      c.fillStyle = "#9abc51";
      c.fillRect(62, 0, 4, 256);
    },
    0.51,
  );
  leafMat.side = T.DoubleSide;
  const leafShape = new T.PlaneGeometry(1, 1, 6, 12);
  const pos = leafShape.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = 0.5 + pos.getY(i),
      u = pos.getX(i);
    pos.setXYZ(
      i,
      u * 0.424 * Math.sin(Math.PI * t) ** 0.62,
      0.165 * Math.sin(t * Math.PI) - 0.15 * t * t - 0.124 * Math.abs(u),
      t * 0.766,
    );
  }
  leafShape.computeVertexNormals();
  group();
  for (const [x, z] of [
    [-3.423, 3.442],
    [3.542, -3.333],
    [-3.486, -3.399],
  ]) {
    top(x, 0.024, z, 1.352, 1.352, shadow);
    cyl(x, 0.393, z, 0.376, 0.296, 0.744, dark);
    cyl(x, 0.763, z, 0.387, 0.383, 0.047, chrome);
    cyl(x, 0.791, z, 0.35, 0.35, 0.012, 0x30201a);
    for (let j = 0; j < 16; j++) {
      const a = j * 2.4,
        h = 0.59 + 0.06 * j,
        dx = Math.sin(a),
        dz = Math.cos(a);
      const radius = 0.444 - j * 0.015;
      const path = new T.QuadraticBezierCurve3(
        new T.Vector3(x, 0.77, z),
        new T.Vector3(x + dx * 0.11, 0.88 + h, z + dz * 0.11),
        new T.Vector3(x + dx * radius, 0.773 + h, z + dz * radius),
      );
      mesh(new T.TubeGeometry(path, 7, 0.013, 5, false), 0x38601e, 0, 0, 0);
      const leaf = mesh(
        leafShape.clone(),
        leafMat,
        x + dx * radius,
        0.78 + h,
        z + dz * radius,
      );
      leaf.rotation.order = "YXZ";
      leaf.rotation.set(0.68 - 0.103 * j, a, 0.48 * Math.sin(j));
    }
  }
  leafShape.dispose();
  // Batch static geometry per station so picking still knows which game was selected.
  const dynamic = new Set(balls.flatMap(({ ball, shade }) => [ball, shade]));
  for (const g of groups) {
    const batches = new Map();
    for (const child of [...g.children]) {
      if (!child.isMesh || dynamic.has(child)) continue;
      if (!batches.has(child.material)) batches.set(child.material, []);
      batches.get(child.material).push(child);
    }
    for (const [m, items] of batches) {
      if (items.length < 2) continue;
      const parts = items.map((o) => {
        o.updateMatrix();
        const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
        geo.applyMatrix4(o.matrix);
        g.remove(o);
        o.geometry.dispose();
        return geo;
      });
      mesh(mergeGeometries(parts), m, 0, 0, 0, g);
      parts.forEach((p) => p.dispose());
    }
  }
  const ripples = Array.from({ length: 6 }, () => {
    const material = basic(0x96ffd6);
    material.transparent = true;
    material.depthWrite = false;
    const o = mesh(new T.RingGeometry(0.92, 1, 32), material, 0, 1.19, 0, pool);
    o.rotation.x = -pi / 2;
    return o;
  });
  for (const o of [...dynamic, cue, aim, ...ripples])
    o.traverse((child) => child.layers.set(1));
  scene.traverse((o) => {
    if (o.material?.map && arcade.some((a) => a?.map === o.material.map))
      o.layers.set(1);
  });
  return { arcade, balls, cue, aim, ring, dots, groups, ripples };
}
