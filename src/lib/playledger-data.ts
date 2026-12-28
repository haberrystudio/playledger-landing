export const APP_URL = "https://app.getplayledger.xyz";

export const WA_URL =
  "https://wa.me/918590186881?text=Hi%20Haberry%20team%2C%20I%27d%20like%20to%20book%20a%20demo%20of%20PlayLedger%20for%20my%20game%20centre.%0A%0AName%3A%0ACentre%20and%20city%3A%0ATables%2C%20consoles%20and%20PCs%3A";

export type UnitKind = "Snooker" | "PlayStation" | "Xbox" | "PC";
export type UnitStatus = "run" | "free" | "pay";

export interface FloorUnit {
  id: string;
  name: string;
  short?: string;
  kind: UnitKind;
  kc: "k-snk" | "k-pod" | "k-pc";
  rate: number;
  base: number;
  st: UnitStatus;
  focus?: boolean;
  food: number;
}

export const SPEED = 8;

export const INITIAL_UNITS: FloorUnit[] = [
  { id: "s1", name: "Snooker 1", kind: "Snooker", kc: "k-snk", rate: 4, base: 2890, st: "run", food: 0 },
  { id: "s2", name: "Snooker 2", kind: "Snooker", kc: "k-snk", rate: 4, base: 4320, st: "run", focus: true, food: 0 },
  { id: "s3", name: "Snooker 3", kind: "Snooker", kc: "k-snk", rate: 4, base: 0, st: "free", food: 0 },
  { id: "s4", name: "Snooker 4", kind: "Snooker", kc: "k-snk", rate: 4, base: 5400, st: "pay", food: 140 },
  { id: "p1", name: "PlayStation 1", short: "PS 1", kind: "PlayStation", kc: "k-pod", rate: 3, base: 2180, st: "run", food: 0 },
  { id: "p2", name: "PlayStation 2", short: "PS 2", kind: "PlayStation", kc: "k-pod", rate: 3, base: 7500, st: "pay", food: 60 },
  { id: "x1", name: "Xbox 1", short: "Xbox 1", kind: "Xbox", kc: "k-pod", rate: 3, base: 0, st: "free", food: 0 },
  { id: "c1", name: "PC 4", short: "PC 4", kind: "PC", kc: "k-pc", rate: 2, base: 1325, st: "run", food: 0 },
];

export const UNIT_LAYOUT: Record<string, [number, number, number, number, number, number, number, number]> = {
  s1: [3, 4, 28, 24, 2, 2, 47, 20],
  s2: [36, 4, 28, 24, 51, 2, 47, 20],
  s3: [69, 4, 28, 24, 2, 24, 47, 20],
  s4: [3, 36, 28, 24, 51, 24, 47, 20],
  p1: [36, 36, 13, 26, 2, 47, 23, 22],
  p2: [51, 36, 13, 26, 27, 47, 23, 22],
  x1: [69, 36, 13, 26, 51, 47, 23, 22],
  c1: [84, 36, 13, 26, 75, 47, 23, 22],
};

export const UNIT_SCENE: Record<string, "race" | "field" | "space" | "neon"> = {
  p1: "race",
  p2: "field",
  x1: "space",
  c1: "neon",
};

export const BILL_FOOD: [string, string, number][] = [
  ["Chai", "4 × ₹20", 80],
  ["Samosa", "2 × ₹30", 60],
  ["Cold coffee", "2 × ₹80", 160],
];

export const MENU_ITEMS: [string, number][] = [
  ["Chai", 20],
  ["Samosa", 30],
  ["Maggi", 70],
  ["Cold coffee", 80],
];

export const INITIAL_OWE = [
  { w: "Snooker 4", s: "Stopped 22 min ago", a: 540, p: false },
  { w: "PlayStation 2", s: "Stopped 8 min ago", a: 285, p: false },
  { w: "PC 7", s: "Stopped 1 min ago", a: 160, p: false },
];

export const DEVICES: [string, ("r" | "f" | "p")[]][] = [
  ["Snooker", ["r", "r", "f", "p", "r", "f"]],
  ["PlayStation", ["r", "p", "f", "r"]],
  ["Xbox", ["f", "r"]],
  ["PC", ["r", "r", "r", "f", "r", "p", "r", "f"]],
];

export const TOUR_CHAPTERS = [
  { t: 0, label: "0:00", title: "Intro" },
  { t: 7.5, label: "0:07", title: "Your floor" },
  { t: 16.1, label: "0:16", title: "3D view" },
  { t: 22.5, label: "0:22", title: "Start a session" },
  { t: 29.4, label: "0:29", title: "Snacks on the bill" },
  { t: 35, label: "0:35", title: "End and bill" },
  { t: 40.5, label: "0:40", title: "Payments and dues" },
  { t: 47, label: "0:47", title: "Members" },
];

export function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

export function inr(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function fmt(s: number): string {
  const sec = Math.floor(s);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const x = sec % 60;
  return `${h}:${m < 10 ? "0" : ""}${m}:${x < 10 ? "0" : ""}${x}`;
}

export function getUnitElapsed(u: FloorUnit, nowMs: number, t0Ms: number): number {
  return u.st === "run" ? u.base + ((nowMs - t0Ms) / 1000) * SPEED : u.base || 0;
}

export function getUnitAmount(u: FloorUnit, nowMs: number, t0Ms: number): number {
  return u.st === "free" ? 0 : Math.floor(getUnitElapsed(u, nowMs, t0Ms) / 60) * u.rate + (u.food || 0);
}
