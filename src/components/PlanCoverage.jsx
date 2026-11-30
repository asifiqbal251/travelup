import React from "react";
import { MapPin } from "lucide-react";

// What the generated plan actually covers, stated before the itinerary.
// A catalogue record can span several cities while a short trip reaches only
// the first of them, so the record's name must not be left to imply the rest.
// Rendered only when a caller passes a scope (the Japan route opt-in today);
// every other plan and every saved trip renders exactly as before.
export default function PlanCoverage({ coverage }) {
  if (!coverage) return null;
  return (
    <section
      aria-label="Plan coverage"
      className="rounded-2xl bg-wn-surface-l border border-wn-line-l border-l-4 border-l-wn-cyan-2 p-4 mb-5"
    >
      <div className="flex items-start gap-3">
        <MapPin className="w-5 h-5 text-wn-text-2-l flex-shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0">
          <h3 className="font-display text-sm font-bold text-wn-text-l">Plan coverage</h3>
          <p className="text-[15px] font-semibold text-wn-text-l mt-1">{coverage.summary}</p>
          {coverage.route && <p className="text-sm text-wn-text-2-l mt-1">{coverage.route}</p>}
          {coverage.missing && <p className="text-sm text-wn-text-2-l mt-1">{coverage.missing}</p>}
        </div>
      </div>
    </section>
  );
}