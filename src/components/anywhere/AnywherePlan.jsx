// Fixed wording: the warning is the whole point of the page.
const AI_DRAFT_NOTICE =
  "Experimental: an AI wrote this plan from scratch. Nothing in it has been checked by a person — places may be closed, travel times may be wrong, and some suggestions may not exist at all. Use it for ideas only, and please don't book from it.";

// Round 3: "seven days in Jordan" and "seven days away from home" were read as the same
// thing. The plan repeats what the number means, in one line.
const DAYS_MEANING =
  "These are days at your destination, from the day you arrive to the day you leave. Flights home can fall outside them.";

function nightsLabel(n) {
  return `${n} night${n === 1 ? "" : "s"}`;
}

/** The AI's plan, drawn in the same visual language as the trip pages. */
export default function AnywherePlan({ plan, startingFrom, endingAt }) {
  // Counted from the plan itself, never taken from the model's own words.
  const totalNights = plan.stops.reduce((sum, stop) => sum + stop.nights, 0);
  const stopsLabel = `${plan.stops.length} stop${plan.stops.length === 1 ? "" : "s"}`;

  return (
    <div className="space-y-4">
      <div role="note" className="rounded-xl bg-amber-950/40 border border-amber-700/60 p-4">
        <p className="text-sm text-amber-200 leading-relaxed">{AI_DRAFT_NOTICE}</p>
      </div>

      <div className="rounded-xl bg-slate-800 border border-slate-700 p-5 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white">{plan.tripTitle}</h2>
          <p className="text-xs text-slate-500">
            {plan.country} · {plan.days.length} days at the destination
          </p>
          <p className="text-xs text-slate-400 mt-0.5">{DAYS_MEANING}</p>
          {(startingFrom || endingAt) && (
            <p className="text-xs text-slate-400 mt-1">
              {startingFrom && !endingAt && `Starting from ${startingFrom}, finishing back there.`}
              {startingFrom && endingAt && `Starting from ${startingFrom}, finishing in ${endingAt}.`}
              {!startingFrom && endingAt && `Finishing in ${endingAt}.`}
            </p>
          )}
          {/* We hold no schedules, so this is said plainly rather than implied (round 3). */}
          {startingFrom && (
            <p className="text-xs text-slate-500 mt-1">
              Travel times between {startingFrom} and your destination are estimates. They haven&apos;t been checked against any flight, train or bus schedule.
            </p>
          )}
        </div>
        <div className="pt-1 border-t border-slate-700 space-y-1">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide pt-3">Stops</p>
          {plan.stops.map((stop, i) => (
            <div key={`${stop.place}-${i}`}>
              {i > 0 && (
                <div className="flex items-center gap-2 pl-1 py-0.5">
                  <span className="text-teal text-base leading-none">↓</span>
                </div>
              )}
              <div className="flex items-baseline gap-2">
                <span className="text-base font-semibold text-white">{stop.place}</span>
                <span className="text-sm text-slate-400">{nightsLabel(stop.nights)}</span>
              </div>
            </div>
          ))}
          <p className="text-xs text-slate-500 pt-2">
            {nightsLabel(totalNights)} across {stopsLabel}, for a {plan.days.length}-day trip.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {plan.days.map((day) => (
          <div key={day.dayNumber} className="rounded-xl bg-slate-800 border border-slate-700 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-700">
              <span className="font-semibold text-white">Day {day.dayNumber}</span>
              <span className="text-xs text-slate-400">{day.place}</span>
            </div>
            <div className="px-5 py-3.5 space-y-1">
              <p className="font-medium text-white text-sm">{day.title}</p>
              <p className="text-sm text-slate-400">{day.summary}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-slate-800 border border-slate-700 p-5 space-y-1.5">
        <h2 className="text-sm font-semibold text-slate-300">Getting around</h2>
        <p className="text-sm text-slate-300 leading-relaxed">{plan.gettingAround}</p>
      </div>

      <div className="rounded-xl bg-slate-800 border border-slate-700 p-5 space-y-1.5">
        <h2 className="text-sm font-semibold text-slate-300">Time of year</h2>
        <p className="text-sm text-slate-300 leading-relaxed">{plan.seasonNote}</p>
      </div>

      {/* Named from the plan's own content, so it points at what this trip actually
          depends on rather than at generic advice (round 3, point 6). */}
      <div className="rounded-xl bg-slate-800 border border-slate-700 p-5 space-y-2">
        <h2 className="text-sm font-semibold text-slate-300">What to check before you book</h2>
        <ul className="space-y-1.5 list-disc pl-4">
          {plan.beforeYouBook.map((item, i) => (
            <li key={i} className="text-sm text-slate-300 leading-relaxed">{item}</li>
          ))}
        </ul>
      </div>

      <p className="text-center text-xs text-slate-500">
        Nothing here is saved — this plan disappears when you reload the page.
      </p>
    </div>
  );
}