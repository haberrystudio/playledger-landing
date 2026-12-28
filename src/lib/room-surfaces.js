import * as T from "three";

// All lighting maps and fabrics are generated locally in the room's UV space.
export function paint(w, h, draw, roughness = null) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  draw(c, w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return roughness === null
    ? new T.MeshBasicMaterial({ map })
    : new T.MeshStandardMaterial({ map, roughness });
}
function grain(c, n, scale = 1) {
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 2 ? "#ffffff0d" : "#0000000f";
    c.fillRect(
      Math.random() * c.canvas.width,
      Math.random() * c.canvas.height,
      scale,
      scale,
    );
  }
}
function halo(c, x, y, w, h, color) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
export function wallPaint(back) {
  return paint(1536, 768, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    ["#120c22", "#461561", "#322443", "#170f25", "#0c0a13"].forEach((v, i) =>
      g.addColorStop(i / 4, v),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 24) {
      if (!back && i > 209 && i < 1320) continue;
      const s = c.createLinearGradient(i, 0, i + 24, 0);
      ["#060311b3", "#090217de", "#9263b255", "#170e2188", "#190a1c44"].forEach(
        (v, j) => s.addColorStop(j / 4, v),
      );
      c.fillStyle = s;
      c.fillRect(i, 0, 24, h);
    }
    c.globalCompositeOperation = "screen";
    for (const y of [29, h - 53]) {
      const g = c.createLinearGradient(0, y, 0, y + (y > 100 ? -156 : 235));
      g.addColorStop(0, "#fd84ff");
      g.addColorStop(0.15, "#a514eeaf");
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(0, y, w, y > 100 ? -156 : 235);
    }
    if (back) {
      for (const x of [312, 725, 1140]) halo(c, x, 456, 325, 220, "#ad13ffc9");
      c.save();
      c.translate(768, 186);
      c.scale(1, 0.91);
      halo(c, 0, 0, 430, 240, "#9811fb90");
      c.lineCap = "round";
      c.lineJoin = "round";
      const path = new Path2D(
        "M-100 -74 C-155 -89 -174 -38 -186 37 C-196 109 -168 126 -113 70 L-78 38 Q0 25 78 38 L113 70 C168 126 196 109 186 37 C174 -38 155 -89 100 -74 Q0 -45 -100 -74 Z M-101 -32 V18 M-126 -7 H-76",
      );
      c.shadowColor = "#c318ff";
      for (const size of [47, 25, 12, 7]) {
        c.strokeStyle =
          size > 20 ? "#ae0dff66" : size > 8 ? "#fe81ff" : "white";
        c.lineWidth = size;
        c.shadowBlur = size * 1.3;
        c.stroke(path);
        for (const [x, y] of [
          [100, -35],
          [122, -9],
          [78, -9],
          [100, 16],
        ]) {
          c.fillStyle = c.strokeStyle;
          c.beginPath();
          c.arc(x, y, size * 0.44 + 4, 0, Math.PI * 2);
          c.fill();
        }
      }
      c.restore();
    } else {
      halo(c, 768, 355, 750, 415, "#9522ff");
      halo(c, 450, 392, 423, 315, "#ff507b65");
    }
    c.globalCompositeOperation = "source-over";
    grain(c, 43000, 1.6);
  });
}
export function floorPaint() {
  return paint(
    1024,
    1024,
    (c, w, h) => {
      c.fillStyle = "#99919f";
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          c.fillStyle = (i + j) % 3 ? "#81769128" : "#fff9ff10";
          c.fillRect(i * 128, j * 128, 128, 128);
          c.strokeStyle = "#635571a0";
          c.lineWidth = 1.3;
          c.strokeRect(i * 128, j * 128, 128, 128);
          c.strokeStyle = "#ffffff66";
          c.lineWidth = 0.8;
          c.strokeRect(i * 128 + 1, j * 128 + 1, 126, 126);
        }
      grain(c, 75000, 1.7);
      c.globalCompositeOperation = "multiply";
      for (const [x, y, a, b] of [
        [0.1, 0.53, 0.13, 0.53],
        [0.51, 0.12, 0.6, 0.23],
        [0.34, 0.51, 0.21, 0.3],
        [0.49, 0.826, 0.34, 0.185],
        [0.88, 0.495, 0.147, 0.29],
        [0.09, 0.91, 0.11, 0.11],
        [0.91, 0.09, 0.1, 0.12],
        [0.1, 0.1, 0.12, 0.14],
      ]) {
        halo(c, x * w, y * h, a * w, b * h, "#190822ef");
      }
      for (let k = 0; k < 3; k++)
        halo(c, 235 + k * 276, 253, 124, 95, "#201234ed");
      c.globalCompositeOperation = "screen";
      for (let k = 0; k < 3; k++)
        halo(c, 235 + k * 276, 183, 142, 117, "#9a1fffaa");
      halo(c, 163, 533, 84, 380, "#bc18ffda");
      halo(c, 969, 510, 114, 266, "#c008ffd1");
      halo(c, 882, 669, 132, 59, "#c320ffa5");
    },
    0.53,
  );
}
export function felt() {
  return paint(
    1024,
    512,
    (c, w, h) => {
      c.fillStyle = "#005134";
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "screen";
      halo(c, 470, 225, 690, 384, "#007348");
      c.globalCompositeOperation = "source-over";
      c.strokeStyle = "#002e24";
      c.lineWidth = 35;
      c.shadowColor = "#001d11";
      c.shadowBlur = 34;
      c.strokeRect(0, 0, w, h);
      c.shadowBlur = 0;
      grain(c, 56000, 1.3);
    },
    0.99,
  );
}
export function fabric(base) {
  return paint(
    256,
    256,
    (c) => {
      c.fillStyle = base;
      c.fillRect(0, 0, 256, 256);
      grain(c, 30000, 1.5);
    },
    0.95,
  );
}
export function billiard(number) {
  const colors = [
    "#fff9e8",
    "#ffb402",
    "#1638be",
    "#d0081b",
    "#711299",
    "#fa4c04",
    "#056249",
    "#850929",
    "#110d18",
  ];
  const mat = paint(
    256,
    128,
    (c, w, h) => {
      c.fillStyle = number > 8 ? "#fff9e8" : colors[number];
      c.fillRect(0, 0, w, h);
      if (number > 8) {
        c.fillStyle = colors[number - 8];
        c.fillRect(0, 33, w, 62);
      }
      if (number)
        for (const x of [64, 192]) {
          c.fillStyle = "white";
          c.beginPath();
          c.arc(x, 64, 19, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = "black";
          c.font = "bold 25px Arial";
          c.textAlign = "center";
          c.fillText(number, x, 73);
        }
    },
    0.14,
  );
  mat.metalness = 0.08;
  return mat;
}
export function keys() {
  return paint(384, 132, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    ["#1affff", "#3e51ff", "#a812ff", "#ff408d", "#ffa448"].forEach((v, i) =>
      g.addColorStop(i / 4, v),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#131022";
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 15; i++)
        c.fillRect(i * 25.6 + 1, j * 26.4 + 1, 22.8, 23.5);
    c.fillRect(102, 107, 140, 23);
  });
}
