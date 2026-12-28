"use client";

import { useState } from "react";
import { Icon } from "./UI";
import { inr, MENU_ITEMS } from "@/lib/playledger-data";

const options = [
  { name: "Pool", icon: "pool", rate: 4 },
  { name: "PS5", icon: "console", rate: 3 },
  { name: "PC", icon: "pc", rate: 2 },
] as const;

export function FeaturesSection({
  initialStation,
}: {
  initialStation: number;
}) {
  const [station, setStation] = useState(initialStation);
  const [minutes, setMinutes] = useState(45);
  const [cart, setCart] = useState<number[]>([]);
  const [step, setStep] = useState("playing");
  const unit = options[station];
  const food = MENU_ITEMS.reduce(
    (sum, [, price], i) => sum + price * (cart[i] || 0),
    0,
  );
  const total = minutes * unit.rate + food;
  const playing = step === "playing";
  function reset() {
    setMinutes(45);
    setCart([]);
    setStep("playing");
  }
  return (
    <section id="features" className="wrap section feature">
      <div>
        <p className="kicker">Features</p>
        <h2>From the first minute to the final bill.</h2>
        <div className="benefits">
          <article>
            <Icon name="timer" />
            <div>
              <h3>See who’s playing</h3>
              <p>
                Check every table, console and PC from your phone. Each station
                has its own timer and rate.
              </p>
            </div>
          </article>
          <article>
            <Icon name="bill" />
            <div>
              <h3>Put snacks on the same bill</h3>
              <p>
                Add chai or a quick bite to a session. Settle up with cash, UPI
                or card, or keep track of dues.
              </p>
            </div>
          </article>
          <article>
            <Icon name="people" />
            <div>
              <h3>Remember your regulars</h3>
              <p>
                Manage memberships and prepaid hours so staff can check a
                player’s balance at the counter.
              </p>
            </div>
          </article>
        </div>
      </div>
      <div className="sim" id="demo">
        <div className="receipt">
          <div className="row">
            <h3>
              {playing
                ? "Try a session"
                : step === "bill"
                  ? "Review bill"
                  : "Session closed"}
            </h3>
            <button className="reset" onClick={reset}>
              <Icon name="reset" />
              Reset
            </button>
          </div>
          {playing ? (
            <>
              <div className="switch">
                {options.map(({ name, icon }, i) => (
                  <button
                    key={name}
                    aria-pressed={i === station}
                    onClick={() => setStation(i)}
                  >
                    <Icon name={icon} />
                    {name}
                  </button>
                ))}
              </div>
              <label htmlFor="minutes" className="row">
                Play time · {inr(unit.rate)}/min <b>{minutes} min</b>
              </label>
              <input
                id="minutes"
                type="range"
                min="5"
                max="180"
                step="5"
                value={minutes}
                onChange={(e) => setMinutes(+e.target.value)}
              />
              <p>Add to the bill</p>
              <div className="food">
                {MENU_ITEMS.map(([item, price], i) => (
                  <button
                    key={item}
                    onClick={() =>
                      setCart(
                        MENU_ITEMS.map(
                          (_, n) => (cart[n] || 0) + (n === i ? 1 : 0),
                        ),
                      )
                    }
                  >
                    {item} · {inr(price)} <b>{cart[i] ? "×" + cart[i] : "+"}</b>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="summary">
              <p className="row">
                {unit.name} · {minutes} min <b>{inr(unit.rate * minutes)}</b>
              </p>
              {MENU_ITEMS.map(([item, price], i) =>
                cart[i] ? (
                  <p key={item} className="row">
                    {item} × {cart[i]} <b>{inr(price * cart[i])}</b>
                  </p>
                ) : null,
              )}
              {step !== "bill" && (
                <strong role="status">
                  {step === "Due" ? "Added to dues" : "Paid by " + step}
                </strong>
              )}
            </div>
          )}
          <div className="total row" aria-live="polite">
            Total <b>{inr(total)}</b>
          </div>
          {playing ? (
            <button className="btn primary" onClick={() => setStep("bill")}>
              End &amp; bill <Icon name="arrow" />
            </button>
          ) : step === "bill" ? (
            <>
              <div className="pay">
                {["UPI", "Cash", "Card", "Due"].map((method) => (
                  <button key={method} onClick={() => setStep(method)}>
                    {method}
                  </button>
                ))}
              </div>
              <button className="edit" onClick={() => setStep("playing")}>
                Edit session
              </button>
            </>
          ) : (
            <button className="btn primary" onClick={reset}>
              Try another session
            </button>
          )}
        </div>
        <small>Interactive demo with sample rates. No real payments.</small>
      </div>
    </section>
  );
}
