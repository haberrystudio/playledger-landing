import { CheckIcon, WhatsAppIcon } from "@/components/Icons";
import { WA_URL } from "@/lib/playledger-data";

export function WhatAndLeaksSection() {
  return (
    <>
      {/* WHAT IS IT */}
      <section className="what" id="what" aria-labelledby="whatH">
        <figure className="what-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/snooker-rack.webp"
            width={900}
            height={1350}
            loading="lazy"
            decoding="async"
            alt="Rows of snooker and pool tables in a dimly lit club, with a rack of balls on the nearest table"
          />
        </figure>
        <div className="what-text">
          <p className="kicker">What is PlayLedger?</p>
          <h2 id="whatH">The billing counter for your game centre</h2>
          <p className="lead">
            PlayLedger is software that runs on your counter. It times every table, console and PC, adds
            food and drinks to the same bill, and shows who still has to pay. No notebook, no missed
            minutes, no arguments at the till.
          </p>
          <ol className="what-steps">
            <li>
              <b>Start a timer</b>
              <span>Snooker, pool, PlayStation, Xbox or PC. Each runs its own clock.</span>
            </li>
            <li>
              <b>Add chai and snacks</b>
              <span>Orders land on the same bill as the game time.</span>
            </li>
            <li>
              <b>Stop and collect</b>
              <span>The total is ready. Unpaid bills stay on screen until you settle them.</span>
            </li>
          </ol>
          <div className="what-cta">
            <a className="btn btn-primary" data-wa href={WA_URL} target="_blank" rel="noopener">
              <WhatsAppIcon />
              Book a demo on WhatsApp
            </a>
            <a className="btn btn-ghost" href="#pricing">
              See pricing
            </a>
          </div>
          <ul className="trust">
            <li>
              <CheckIcon />
              Booking a demo is free
            </li>
            <li>
              <CheckIcon />
              Talk to a real person on WhatsApp
            </li>
            <li>
              <CheckIcon />
              Made for Indian game centres, priced in rupees
            </li>
          </ul>
        </div>
      </section>

      {/* LEAKS */}
      <section className="leaks" id="leaks" aria-labelledby="leaksH">
        <p className="kicker">Why game centres use it</p>
        <h2 id="leaksH">Small leaks add up every night</h2>
        <div className="leak-grid">
          <article>
            <b>Forgotten timers</b>
            <p>Someone finishes, nobody notes the time, and the last half hour is never billed.</p>
          </article>
          <article>
            <b>Chai off the bill</b>
            <p>Snacks and drinks are written on a slip, or not written at all.</p>
          </article>
          <article>
            <b>Walk-outs and &quot;pay later&quot;</b>
            <p>You cannot see who still owes money until the shift is over.</p>
          </article>
        </div>
        <p className="leak-fix">
          PlayLedger puts all three on one screen, so nothing slips past the counter.
        </p>
      </section>
    </>
  );
}
