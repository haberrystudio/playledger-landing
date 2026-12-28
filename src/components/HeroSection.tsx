"use client";

import { PlayIcon } from "./Icons";
import { Icon, Trial } from "./UI";

import { FloorViewer } from "./FloorViewer";

const venues = [
  ["pool", "Snooker & Pool"],
  ["console", "Console Lounges"],
  ["pc", "PC Cafés"],
  ["vr", "VR Arenas"],
  ["arcade", "Arcades"],
] as const;

type BillingProps = { onBill: (index: number) => void };
export function HeroSection({
  onWatchTour,
  onBill,
}: BillingProps & { onWatchTour: () => void }) {
  return (
    <>
      <section className="hero" id="hero">
        <div className="wrap split">
          <div className="intro">
            <div className="eyebrow">
              <i />
              Game centre management software
            </div>
            <h1>
              Your entire
              <br />
              game centre,
              <br />
              <em>under control.</em>
            </h1>
            <p>
              Track live sessions, bill by the minute, and manage snacks,
              payments and memberships in one place.
            </p>
            <div className="cta">
              <Trial />
              <button className="btn watch" onClick={onWatchTour}>
                <span>
                  <PlayIcon />
                </span>
                Watch tour <small>0:58</small>
              </button>
            </div>
            <div className="notes">
              <span>
                <Icon name="check" />
                30 days free
              </span>
              <span>
                <Icon name="check" />
                No credit card required
              </span>
            </div>
          </div>
          <FloorViewer onBill={onBill} />
        </div>
      </section>
      <div className="venues">
        <div className="wrap">
          <b>Built for</b>
          {venues.map(([icon, name]) => (
            <span key={icon}>
              <Icon name={icon} />
              {name}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
