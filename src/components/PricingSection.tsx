"use client";
import { useState } from "react";
import { Book, Icon } from "./UI";
import { inr, WA_URL } from "@/lib/playledger-data";

interface PlanCard {
  id: string;
  name: string;
  badge?: string;
  desc: string;
  monthly: number | null;
  monthlyOriginal?: number;
  yearly: number | null;
  yearlyOriginal?: number;
  saveLabel?: string;
  featured?: boolean;
  features: string[];
}

const plans: PlanCard[] = [
  {
    id: "trial",
    name: "PlayLedger Free Trial",
    desc: "Try every feature on your floor",
    monthly: 0,
    yearly: 0,
    features: [
      "30 days full access, no credit card",
      "All station types (Snooker, PS5, Xbox, PC, VR)",
      "Live floor map & interactive 3D view",
      "Per-minute live session timers",
      "Chai & snacks on the same bill",
      "UPI, cash, card & dues tracking",
      "Members & prepaid hour packs",
      "Guided WhatsApp setup with your menu",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    badge: "Launch offer",
    desc: "For single centres · Up to 5 devices",
    monthly: 349,
    monthlyOriginal: 599,
    yearly: 3499,
    yearlyOriginal: 5999,
    saveLabel: "Save ₹2,500 a year",
    featured: true,
    features: [
      "Up to 5 stations / devices",
      "Live floor map, list & 3D view",
      "Per-minute billing & custom station rates",
      "Chai & snacks on the same bill",
      "UPI, cash & card settlement",
      "Dues tracking until collected",
      "Members & prepaid hour packs",
      "Staff access on phone, tablet & PC",
      "WhatsApp onboarding & support",
    ],
  },
  {
    id: "owner",
    name: "Owner",
    badge: "Multi-centre",
    desc: "For growing & multi-centre owners",
    monthly: 1199,
    yearly: 8999,
    saveLabel: "Save ₹5,389 a year",
    features: [
      "Unlimited stations & devices",
      "Manage up to 4 game centres",
      "Everything in Starter included",
      "Multi-centre floor overview",
      "Dues & collection ledger per centre",
      "Members & prepaid hour packs",
      "Daily shift & collection totals",
      "Priority WhatsApp setup & support",
    ],
  },
];

type CellValue = string | boolean;

interface CompareGroup {
  group: string;
  rows: {
    label: string;
    trial: CellValue;
    starter: CellValue;
    owner: CellValue;
  }[];
}

const compareGroups: CompareGroup[] = [
  {
    group: "Centres & Stations",
    rows: [
      {
        label: "Stations / devices included",
        trial: "All your stations (30 days)",
        starter: "Up to 5 devices",
        owner: "Unlimited devices",
      },
      {
        label: "Game centres covered",
        trial: "1 centre",
        starter: "1 centre",
        owner: "Up to 4 centres",
      },
      {
        label: "Snooker, Pool, PS5, Xbox, PC & VR",
        trial: true,
        starter: true,
        owner: true,
      },
      {
        label: "Staff access on phone, tablet & PC",
        trial: true,
        starter: true,
        owner: true,
      },
    ],
  },
  {
    group: "Floor, Timers & Billing",
    rows: [
      {
        label: "Live floor map & list view",
        trial: true,
        starter: true,
        owner: true,
      },
      {
        label: "Interactive 3D floor view",
        trial: true,
        starter: true,
        owner: true,
      },
      {
        label: "Per-minute timers & custom station rates",
        trial: true,
        starter: true,
        owner: true,
      },
      {
        label: "Chai & snacks on the same game bill",
        trial: true,
        starter: true,
        owner: true,
      },
    ],
  },
  {
    group: "Payments, Regulars & Support",
    rows: [
      {
        label: "UPI, cash & card settlement",
        trial: true,
        starter: true,
        owner: true,
      },
      {
        label: "Unpaid bills & Dues tracking",
        trial: true,
        starter: true,
        owner: true,
      },
      {
        label: "Members & prepaid hour packs",
        trial: true,
        starter: true,
        owner: true,
      },
      {
        label: "Multi-centre owner switching",
        trial: false,
        starter: false,
        owner: true,
      },
      {
        label: "Guided WhatsApp setup & support",
        trial: "Included",
        starter: "Included",
        owner: "Priority",
      },
    ],
  },
];

const questions = [
  [
    "What types of game centres can use PlayLedger?",
    "Snooker and pool clubs, PC cafés, PlayStation and Xbox lounges, VR arenas and mixed gaming zones can track sessions at different rates on the same floor.",
  ],
  [
    "What does the 30-day free trial include?",
    "You can use every feature for 30 days without a credit card. Tap Start free trial to request setup with the Haberry team on WhatsApp.",
  ],
  [
    "How does the ₹3,499/year Starter launch offer work?",
    "Our regular yearly rate for Starter (up to 5 devices) is ₹5,999/year, and our initial launch offer brings it down to ₹3,499/year (or ₹349/month if billed monthly). GST is extra.",
  ],
  [
    "Can I use my phone to manage the floor?",
    "Yes. Staff can check timers and manage sessions from phones, tablets or PCs.",
  ],
  [
    "What happens when a customer pays later?",
    "Mark the bill as due. It stays in your dues list until you record the payment.",
  ],
  [
    "How do I get a demo for my centre?",
    "Choose Book a demo and tell us your city, station types and menu on WhatsApp. We’ll walk you through a setup for your centre.",
  ],
];

function renderCell(val: CellValue) {
  if (val === true) {
    return (
      <span className="cmp-yes" aria-label="Included">
        <Icon name="check" />
      </span>
    );
  }
  if (val === false) {
    return (
      <span className="cmp-no" aria-label="Not included">
        —
      </span>
    );
  }
  return <span className="cmp-txt">{val}</span>;
}

export function PricingSection() {
  const [yearly, setYearly] = useState(true);

  return (
    <>
      <section className="section wrap pricing" id="pricing">
        <p className="kicker">Pricing</p>
        <h2>Simple pricing built for your floor</h2>
        <p className="lead">
          Start with 30 days free. Lock in our initial Starter launch offer at{" "}
          <strong>₹3,499/year</strong> (regularly ₹5,999/year) or ₹349/month.
        </p>

        <div className="pricing-controls">
          <div className="switch pricing-switch" role="group" aria-label="Billing cycle">
            <button
              type="button"
              aria-pressed={yearly}
              onClick={() => setYearly(true)}
            >
              <span>Yearly</span>
              <small className="sw-save">Save up to 42%</small>
            </button>
            <button
              type="button"
              aria-pressed={!yearly}
              onClick={() => setYearly(false)}
            >
              <span>Monthly</span>
            </button>
          </div>
          <div className="pricing-region" aria-label="Currency">
            <i /> India · Priced in INR (₹)
          </div>
        </div>

        <div className="plans plans-3">
          {plans.map((plan) => {
            const isFree = plan.yearly === 0;
            const amount = yearly ? plan.yearly : plan.monthly;
            const orig = yearly ? plan.yearlyOriginal : plan.monthlyOriginal;
            const perMonthEq =
              yearly && plan.yearly && plan.yearly > 0
                ? Math.round(plan.yearly / 12)
                : null;

            return (
              <article
                key={plan.id}
                className={plan.featured ? "plan-featured" : undefined}
              >
                <div className="plan-head">
                  <div>
                    <h3>{plan.name}</h3>
                    <p>{plan.desc}</p>
                  </div>
                  {plan.badge && (
                    <span
                      className={`plan-badge${plan.featured ? " hot" : ""}`}
                    >
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="price-block">
                  {isFree ? (
                    <>
                      <div className="price">
                        <b>Free</b>
                      </div>
                      <p className="price-sub">
                        30 days free · No credit card required
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="price">
                        {orig ? (
                          <s className="price-orig">{inr(orig)}</s>
                        ) : null}
                        <b>{inr(amount || 0)}</b>{" "}
                        <span>/{yearly ? "year" : "month"}</span>
                      </div>
                      <p className="price-sub">
                        {yearly && perMonthEq
                          ? `₹${perMonthEq}/month billed yearly · GST extra`
                          : "Billed monthly · GST extra"}
                      </p>
                      {yearly && plan.saveLabel ? (
                        <span className="save-pill">{plan.saveLabel}</span>
                      ) : plan.id === "starter" ? (
                        <span className="save-pill muted">
                          Or ₹3,499/year on Yearly (orig. ₹5,999)
                        </span>
                      ) : null}
                    </>
                  )}
                </div>

                {isFree ? (
                  <a
                    className="btn plan-outline"
                    href={
                      "https://wa.me/918590186881?text=" +
                      encodeURIComponent(
                        "Hi Haberry team, I'd like to start a 30-day free trial of PlayLedger."
                      )
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Start free trial <Icon name="arrow" />
                  </a>
                ) : (
                  <a
                    className={`btn ${plan.featured ? "primary" : "plan-outline"}`}
                    href={
                      "https://wa.me/918590186881?text=" +
                      encodeURIComponent(
                        `Hi Haberry team, I'd like to get the PlayLedger ${plan.name} plan (${inr(amount || 0)}/${yearly ? "year" : "month"}).`
                      )
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get {plan.name} <Icon name="arrow" />
                  </a>
                )}

                <div className="plan-inc">
                  <p className="inc-label">What&apos;s included</p>
                  <ul>
                    {plan.features.map((feat) => (
                      <li key={feat}>
                        <Icon name="check" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>

        <p className="pricing-note">
          GST extra on all paid plans. Initial launch pricing on Starter (₹3,499/yr vs ₹5,999/yr) is available for early centres.{" "}
          <a href={WA_URL} target="_blank" rel="noopener noreferrer">
            Need a custom setup? Talk to us on WhatsApp
          </a>
        </p>

        {/* Detailed Feature Comparison Chart */}
        <div className="compare-wrap" id="pricing-chart">
          <div className="compare-head">
            <h3>Detailed pricing &amp; feature comparison</h3>
            <p>Compare every PlayLedger plan side by side.</p>
          </div>
          <div className="compare-scroll">
            <table className="compare-table">
              <thead>
                <tr>
                  <th scope="col">Feature</th>
                  <th scope="col">
                    Free Trial
                    <small>30 days free</small>
                  </th>
                  <th scope="col" className="col-hot">
                    Starter
                    <small>
                      {yearly
                        ? "₹3,499/yr (orig. ₹5,999)"
                        : "₹349/mo · up to 5 devices"}
                    </small>
                  </th>
                  <th scope="col">
                    Owner
                    <small>{yearly ? "₹8,999/yr" : "₹1,199/mo"}</small>
                  </th>
                </tr>
              </thead>
              <tbody>
                {compareGroups.map((grp) => (
                  <FragmentGroup key={grp.group} group={grp} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section wrap faq" id="faq">
        <div>
          <p className="kicker">FAQ</p>
          <h2>Questions from owners</h2>
          <Book />
        </div>
        <div>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

function FragmentGroup({ group }: { group: CompareGroup }) {
  return (
    <>
      <tr className="cmp-group">
        <th colSpan={4} scope="colgroup">
          {group.group}
        </th>
      </tr>
      {group.rows.map((row) => (
        <tr key={row.label}>
          <th scope="row">{row.label}</th>
          <td>{renderCell(row.trial)}</td>
          <td className="col-hot">{renderCell(row.starter)}</td>
          <td>{renderCell(row.owner)}</td>
        </tr>
      ))}
    </>
  );
}
