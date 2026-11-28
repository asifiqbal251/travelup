import { createContext, useContext } from "react";
import { connectionDisplay } from "@/lib/door2/connectionEvidence";
import { modeLabel, nightsLabel, placeName } from "@/components/door2/labels";

// The trip the day rows read connection evidence from. Created here so the page
// and these rows share one context object.
export const EvidenceTripContext = createContext(null);

export function ActivityLine({ block, onSwap }) {
  const a = block.activity;
  return (
    <div className="space-y-1">
      <p className="font-medium text-white text-sm">{a.title}</p>
      <p className="text-sm text-slate-400">{a.summary}</p>
      {a.foodNote && <p className="text-sm text-slate-500">{a.foodNote}</p>}
      <button
        type="button"
        onClick={() => onSwap(block.id)}
        className="text-xs text-teal hover:opacity-80 font-medium transition-opacity"
      >
        Swap
      </button>
    </div>
  );
}

export function BlockRow({ block, dayNumber, onSwap, blockError }) {
  const evidenceTrip = useContext(EvidenceTripContext);
  const display = block.type === 'travel' ? connectionDisplay(evidenceTrip, block) : { experiences: [] };
  const displayPlace = id => (!display.readOnly && evidenceTrip?.evidence?.entries?.find(e => e.values.originSnapshot?.id === id)?.values.originSnapshot.name) || placeName(id);
  const isGap = !!block.gap;
  const isActivity = block.type === "activity" && !isGap;
  const isTravel = block.type === "travel";

  return (
    <li className="py-3.5 border-b border-slate-700/70 last:border-0">
      <div className="flex items-start gap-3">
        <span className="font-mono text-xs text-slate-500 w-11 shrink-0 mt-0.5">
          {block.startTime}
        </span>
        <div className="flex-1 min-w-0">
          {isTravel && block.transport && (
            <p className="text-sm text-slate-300">
              <span className="capitalize">{modeLabel(block.transport.mode)}</span>
              {" · "}
              {displayPlace(block.transport.fromPlaceId)} → {displayPlace(block.transport.toPlaceId)}
              {" · arrive "}
              {block.transport.arriveTime}
              {block.transport.arriveDayNumber && block.transport.arriveDayNumber !== dayNumber && (
                <span className="text-slate-500"> (day {block.transport.arriveDayNumber})</span>
              )}
              {block.transport.overnight && (
                <span className="text-slate-500"> · overnight</span>
              )}
            </p>
          )}

          {isTravel && display.estimated && <p className="text-xs text-amber-400">Estimated transport · approximate flight time; no timetable</p>}
          {isTravel && display.experiences.map(x => <div key={x.id} className="text-sm text-slate-300"><p>{x.title}</p><p>{x.description}</p></div>)}
          {display.error && <p role="alert">{display.error}</p>}
          {isActivity && <ActivityLine block={block} onSwap={onSwap} />}

          {isGap && (
            <p className="text-sm text-amber-400">
              Nothing curated for this slot yet in {placeName(block.placeId)}.
            </p>
          )}

          {!isTravel && !isActivity && !isGap && (
            <p className="text-sm text-slate-300">
              {block.type === "arrive" ? "Arrive in " : "Free time in "}
              {placeName(block.placeId)}
            </p>
          )}

          {blockError && <p className="text-xs text-rose-400 mt-1">{blockError}</p>}
        </div>
      </div>
    </li>
  );
}

export function DayMenu({ day, menuState, onSwapActivity, onMakeLighter, onSwapWithAnotherDay, onKeep }) {
  if (menuState?.dayNumber !== day.dayNumber) return null;
  // The menu swaps only when the day has exactly one activity. With more than one
  // it has no way to know which row the traveller means, so it doesn't guess: the
  // per-row Swap buttons do that job instead.
  const activityBlocks = day.blocks.filter((b) => b.type === "activity");
  const singleActivityId = activityBlocks.length === 1 ? activityBlocks[0].id : null;
  return (
    <div className="absolute right-5 top-11 z-10 w-56 rounded-lg bg-slate-900 border border-slate-600 shadow-xl overflow-hidden">
      {singleActivityId && (
        <button
          type="button"
          onClick={() => onSwapActivity(singleActivityId)}
          className="w-full text-left px-4 py-2.5 text-sm text-white hover:bg-slate-800 border-b border-slate-700 transition-colors"
        >
          Swap activity
        </button>
      )}
      <button
        type="button"
        onClick={() => onMakeLighter(day.dayNumber)}
        className="w-full text-left px-4 py-2.5 text-sm text-white hover:bg-slate-800 border-b border-slate-700 transition-colors"
      >
        Make lighter
      </button>
      {menuState.candidates.length > 0 && (
        <button
          type="button"
          onClick={() => onSwapWithAnotherDay(day.dayNumber, menuState.candidates)}
          className="w-full text-left px-4 py-2.5 text-sm text-white hover:bg-slate-800 border-b border-slate-700 transition-colors"
        >
          Swap with another day
        </button>
      )}
      <button
        type="button"
        onClick={onKeep}
        className="w-full text-left px-4 py-2.5 text-sm text-slate-400 hover:bg-slate-800 transition-colors"
      >
        Keep this
      </button>
    </div>
  );
}

export function DayView({ day, notice, dayError, onMakeLighter, onSwap, blockErrors, menuState, onToggleMenu, onSwapWithAnotherDay }) {
  return (
    <div className="relative rounded-xl bg-slate-800 border border-slate-700 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-700">
        <span className="font-semibold text-white">Day {day.dayNumber}</span>
        <button
          type="button"
          onClick={() => onToggleMenu(day.dayNumber)}
          aria-label={`Day ${day.dayNumber} options`}
          className="text-slate-400 hover:text-white text-lg leading-none px-1.5 py-0.5 rounded transition-colors"
        >
          ⋯
        </button>
      </div>
      <DayMenu
        day={day}
        menuState={menuState}
        onSwapActivity={onSwap}
        onMakeLighter={onMakeLighter}
        onSwapWithAnotherDay={onSwapWithAnotherDay}
        onKeep={() => onToggleMenu(null)}
      />
      {(notice || dayError) && (
        <p className={`px-5 pt-3 text-xs ${dayError ? "text-rose-400" : "text-slate-500"}`}>
          {dayError || notice}
        </p>
      )}
      <ul className="px-5">
        {day.blocks.map((block) => (
          <BlockRow
            key={block.id}
            block={block}
            dayNumber={day.dayNumber}
            onSwap={onSwap}
            blockError={blockErrors[block.id]}
          />
        ))}
      </ul>
    </div>
  );
}

export function PlaceSection({ placeId, nights, days, dayNotices, dayErrors, blockErrors, onMakeLighter, onSwap, menuState, onToggleMenu, onSwapWithAnotherDay }) {
  return (
    <div className="space-y-3">
      {placeId && (
        <h3 className="text-sm font-semibold text-teal uppercase tracking-wide px-1">
          {placeName(placeId)} · {nightsLabel(nights)}
        </h3>
      )}
      <div className="space-y-3">
        {days.map((day) => (
          <DayView
            key={day.id}
            day={day}
            notice={dayNotices[day.dayNumber]}
            dayError={dayErrors[day.dayNumber]}
            blockErrors={blockErrors}
            onMakeLighter={onMakeLighter}
            onSwap={onSwap}
            menuState={menuState}
            onToggleMenu={onToggleMenu}
            onSwapWithAnotherDay={onSwapWithAnotherDay}
          />
        ))}
      </div>
    </div>
  );
}