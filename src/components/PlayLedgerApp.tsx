"use client";

import { useEffect, useRef, useState } from "react";
import { HeroSection } from "./HeroSection";
import { TourHandle, TourSection } from "./TourSection";
import { FeaturesSection } from "./FeaturesSection";
import { PricingSection } from "./PricingSection";
import { ClosingSection } from "./ClosingSection";
import { Brand, Book, Trial, Icon } from "./UI";

export function PlayLedgerApp() {
  const tour = useRef<TourHandle>(null);
  const [billingStation, setBillingStation] = useState({
    index: 0,
    revision: 0,
  });
  const [menu, setMenu] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape") setMenu(false);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
        }}
      >
        <div className="wrap bar">
          <div onClick={() => setMenu(false)}>
            <Brand />
          </div>
          <nav
            id="navigation"
            className={menu ? "open" : ""}
            aria-label="Main"
            onClick={() => setMenu(false)}
          >
            <a href="#features">Features</a>
            <a href="#tour">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
            <Book />
          </nav>
          <div className="actions">
            <Book />
            <Trial compact />
            <button
              className="menu"
              aria-label="Toggle navigation"
              aria-controls="navigation"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <Icon name={menu ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
      <main id="top" onClick={() => setMenu(false)}>
        <HeroSection
          onBill={(index) =>
            setBillingStation((prev) => ({
              index,
              revision: prev.revision + 1,
            }))
          }
          onWatchTour={() => tour.current?.playFromHero()}
        />
        <FeaturesSection
          key={billingStation.revision}
          initialStation={billingStation.index}
        />
        <TourSection ref={tour} />
        <PricingSection />
        <ClosingSection reduceMotion={reduced} />
      </main>
    </>
  );
}
