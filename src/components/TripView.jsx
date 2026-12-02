import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import TravelFit from "@/components/TravelFit";
import TravelFitRing from "@/components/TravelFitRing";
import DayCard from "@/components/DayCard";
import PlanCoverage from "@/components/PlanCoverage";
import { UNKNOWN_ORIGIN_TRAVEL_TIME } from "@/lib/planScope";
import PackingView, { packingCategorySummaries } from "@/components/PackingView";
import { TRAVEL_FALLBACK_IMAGE } from "@/lib/fallbackImage";
import { nameWithCountry } from "@/lib/destinationLabel";
import { flagForCountry } from "@/lib/countryFlag";
import { BUDGET_ORDER } from "@/lib/options";
import { cn } from "@/lib/utils";
import { scrollToId } from "@/lib/scrollNav";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { useMeasuredHeight } from "@/hooks/useMeasuredHeight";
import { useIsMobile } from "@/hooks/use-mobile";
import { ArrowLeft, ArrowRightLeft, ChevronDown, ChevronRight, ShieldCheck, ExternalLink, PlaneTakeoff, Footprints } from "lucide-react";

// The shared tab bar sticks at top-16 (see the wrapper below) -- 64px,
// matching TravelUpLayout's fixed header. Kept as a literal here rather than
// importing NAV_HEIGHT from that layout component: this is a Tailwind
// utility value (top-16), not a runtime measurement, and the two are
// independent surfaces that happen to agree today.
const TAB_BAR_STICKY_TOP = 64;

// Single-entry arrays labelled "Emergency" are the common case (a unified
// number) -- show just the number since the "Emergency" label is redundant
// next to the "Emergency" row heading. Multi-entry arrays differ by service.
function formatEmergencyNumbers(list) {
  if (!Array.isArray(list) || list.length === 0) return "";
  if (list.length === 1 && String(list[0].service || "").trim().toLowerCase() === "emergency") {
    return list[0].number;
  }
  return list.map((e) => `${e.service} ${e.number}`).join(" · ");
}

// entry_last_reviewed is an ISO date string; presented as "Checked <Month
// Year>" per product decision so users can judge staleness at a glance
// rather than parsing a raw date. timeZone: "UTC" avoids the review month
// shifting backward a day in negative-UTC-offset browsers.
function formatReviewedDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `Checked ${d.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}`;
}

// budget_categories arrays aren't stored in canonical order in the backend
// (e.g. ["Moderate","Comfortable","Budget"]), so a raw join produced garbled
// output like "Moderate – Comfortable – Budget". Sort to BUDGET_ORDER first.
function orderedBudgetLabel(categories) {
  return (categories || [])
    .slice()
    .sort((a, b) => BUDGET_ORDER.indexOf(a) - BUDGET_ORDER.indexOf(b))
    .join(" – ");
}

const INTENSITY_COLOR = {
  Light: "bg-wn-surface-2-l text-wn-text-2-l",
  Moderate: "bg-wn-text-l/10 text-wn-text-l",
  High: "bg-wn-text-l text-white",
  "Highly active": "bg-wn-text-l text-white"
};

// Which Overview subsections actually have content for this destination --
// mirrors each section's own hide-when-empty check below so the jump-nav
// pill list never points at a section that would render nothing.
function overviewSectionFlags(display) {
  const hasVisa = !!(
    display.entryOverview ||
    display.passportValidity ||
    display.typicalTouristStay ||
    (Array.isArray(display.entryRequirementsNotes) && display.entryRequirementsNotes.length > 0) ||
    formatReviewedDate(display.entryLastReviewed)
  );
  const hasBudget =
    typeof display.dailyCostLow === "number" &&
    typeof display.dailyCostMid === "number" &&
    typeof display.dailyCostHigh === "number";
  const hasClimate = (display.climateTags || []).length > 0;
  const hasPractical = !!(
    display.currencyCode || display.currencyName ||
    (display.languages || []).length ||
    (display.plugTypes || []).length || display.voltage ||
    formatEmergencyNumbers(display.emergencyNumbers) ||
    display.connectivityNote || display.paymentNorm || display.tippingNorm ||
    (Array.isArray(display.etiquetteNotes) && display.etiquetteNotes.length > 0)
  );
  return { summary: !!display.intro, visa: hasVisa, budget: hasBudget, climate: hasClimate, practical: hasPractical };
}

// Multi-stop strip: "Delhi · 3d → Agra · 2d → Jaipur · 3d"
function MultiStopStrip({ legs }) {
  if (!legs || legs.length === 0) return null;
  return (
    <p className="text-wn-text-2 text-[14px] sm:text-[15px] mt-2 leading-snug">
      {legs.map((l, i) => (
        <span key={l.destinationId || l.name || i}>
          {i > 0 && <span className="mx-1.5 text-wn-text-3" aria-hidden="true">→</span>}
          <span className="text-wn-text font-medium">{l.name}</span>
          <span className="text-wn-text-3 ml-1">· {l.days}d</span>
        </span>
      ))}
    </p>
  );
}

// Full-bleed dark hero -- the trip page's entry point, so the destination
// name lives here as a real H1 on a real route (not only inside a modal).
// Same treatment as the Results page hero card: photo, scrim, Travel Fit
// ring, name. The light tab content (rendered by the caller, below this)
// overlaps its top edge with a negative margin so it visually slides up
// over the hero instead of cutting to light abruptly.
//
// Multi-stop extension (§6): pass `legs` ([{name, days, country}]) to branch
// into the multi-stop header. A scoped single-entry plan can pass its own title.
export function TripHeader({ display, title, score, backHref, backLabel, legs }) {
  const isMultiStop = Array.isArray(legs) && legs.length >= 2;
  return (
    <div data-trip-hero className="relative w-full h-[52vh] sm:h-[58vh] min-h-[380px] max-h-[620px] bg-wn-page overflow-hidden">
      <Image
        src={display.imageUrl}
        alt={isMultiStop ? (display.country || "Multi-stop trip") : nameWithCountry(display.name, display.country)}
        fittingType="fill"
        fallbackSrc={TRAVEL_FALLBACK_IMAGE}
        className="w-full h-full"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(6,16,31,0.92) 0%, rgba(6,16,31,0.45) 55%, rgba(6,16,31,0.1) 100%)"
        }}
      />
      {backHref && (
        <Link
          to={backHref}
          aria-label={backLabel || "Back"}
          className="glass-badge absolute top-4 left-4 sm:left-6 h-11 w-11 rounded-full flex items-center justify-center text-wn-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
      )}
      {!isMultiStop && typeof score === "number" && (
        <span className="absolute top-4 right-4 sm:right-6">
          <TravelFitRing score={score} size="lg" />
        </span>
      )}
      <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 pb-8 sm:pb-10">
        <div className="max-w-3xl mx-auto">
          {isMultiStop ? (
            <>
              <h1 className="font-display font-extrabold tracking-[-0.02em] text-wn-text text-4xl sm:text-5xl">
                {display.country || "Multi-stop trip"}
              </h1>
              <MultiStopStrip legs={legs} />
            </>
          ) : (
            <>
              <h1 className="font-display font-extrabold tracking-[-0.02em] text-wn-text text-4xl sm:text-5xl">
                {title ?? display.name}
              </h1>
              <p className="text-wn-text-2 text-[15px] sm:text-base mt-2 flex items-center gap-2">
                {flagForCountry(display.country) && <span aria-hidden="true">{flagForCountry(display.country)}</span>}
                {display.country} · {display.region}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Sticky jump-nav pill row shared by all three tabs. `items` is
// [{id, label, filled}] -- `filled` renders a small teal dot (Packing's
// fully-packed-category indicator; unused by Overview/Itinerary).
//
// `level` picks the tab-hierarchy weight (see docs/wherenova-fixes brief,
// Build A #3): "section" is L2 (Overview pills, Packing category pills),
// "day" is L3 (Itinerary day chips). Both stay inside the same left/right
// edges as the L1 bar and the content column -- no `-mx-4` bleed, which is
// what let the old day-chip row render wider than the tab bar above it.
// Shared jump-nav pill row for all three tabs.
// B2: outer container uses px-3 padding + scroll-padding-inline so the
//   active pill is never flush-clipped at either edge; the inner track uses
//   mx-auto so pills centre when they fit and scroll normally when they don't
//   (replaces the reported "Summary pill sliced off at the left" on mobile).
// B3: active day chip (L3) gets a stronger treatment — fill, cyan border,
//   halo, weight 700 — so it's clearly readable at arm's length.
// B5: active L2 section pill adds .wn-pill-sweep for the conic ring sweep.
function JumpNav({ items, activeId, onSelect, ariaLabel, level = "section" }) {
  const isDay = level === "day";
  const containerRef = useRef(null);

  // Scroll the active pill into view (inline-nearest) whenever the active
  // id changes, so activating a pill that's off-screen brings it fully in.
  useEffect(() => {
    if (!containerRef.current) return;
    const active = containerRef.current.querySelector('[aria-selected="true"]');
    if (active) active.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeId]);

  if (!items.length) return null;

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      ref={containerRef}
      className="w-full overflow-x-auto no-scrollbar pt-2 px-3"
      style={{ scrollPaddingInline: "12px" }}
    >
      <div className="flex gap-2 pb-0.5 w-max mx-auto">
        {items.map((item) => {
          const active = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelect(item.id)}
              className={cn(
                "flex items-center gap-1.5 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan focus-visible:ring-offset-2",
                isDay
                  ? cn(
                      "h-7 px-3 rounded-[7px] text-[12.5px] border",
                      active
                        ? "border-wn-cyan bg-[#E9FAFC] text-wn-cyan font-bold shadow-[0_0_0_3px_rgba(22,196,216,.16)]"
                        : "border-wn-line-2-l bg-wn-surface-l text-wn-text-2-l font-medium hover:bg-wn-surface-2-l"
                    )
                  : cn(
                      "h-8 px-3.5 rounded-lg text-[13px] border font-medium",
                      active
                        ? "border-wn-text-l bg-wn-text-l text-white"
                        : "border-wn-line-l bg-transparent text-wn-text-2-l hover:bg-wn-surface-2-l"
                    )
              )}
            >
              {item.label}
              {item.filled && (
                <span
                  aria-hidden="true"
                  className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", active ? "bg-white" : "bg-wn-cyan")}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// "Time at destination" for plans that have no Travel Fit summary. A combined
// itinerary deliberately carries no single travel score or travel-time estimate
// (TripDetail sets travelFit null for a planned multi-leg entry), which left the
// strip above the tabs empty even when the result collapses to one place.
//
// The count is read from the itinerary actually on screen and nothing else: a day
// holds time at a destination when it is explicitly marked isTravel === false --
// a folded travel/activity day still counts -- while outbound, return and
// internal transfer-only days are isTravel === true (makeTransitDay tags its
// rows both isTravel and isTransitBoundary, so the boundary check is belt and
// braces). No proposed allocation, preference total, dropped leg or text is
// consulted. One entry whose flag is missing or not a boolean makes the count
// unknowable -- an older saved trip, say -- so the summary is omitted rather
// than shown with a number that could be wrong.
function destinationDayCount(itinerary) {
  if (!Array.isArray(itinerary) || itinerary.length === 0) return null;
  if (itinerary.some((d) => !d || typeof d.isTravel !== "boolean")) return null;
  const days = itinerary.filter((d) => d.isTravel === false && d.isTransitBoundary !== true).length;
  return days > 0 ? days : null;
}

function TimeAtDestination({ days }) {
  return (
    <section aria-label="Time at destination" className="rounded-2xl bg-wn-surface-l p-4 mb-5">
      <h3 className="font-display text-sm font-bold text-wn-text-l">Time at destination</h3>
      <p className="text-[15px] font-medium text-wn-text-l mt-2">
        About {days} day{days === 1 ? "" : "s"}
      </p>
      <p className="text-xs text-wn-text-2-l mt-1 leading-snug">
        Counts days with time at a destination. Travel-only days are excluded.
      </p>
    </section>
  );
}

// Shared Itinerary / Packing / Overview tabs. Both the live Trip Detail page and
// the Saved Trip detail page render through this component. `travelFit` is
// optional and, when present, renders the Travel Fit summary strip.
// `legs` is optional: [{name, days, destinationId}] for multi-stop trips —
// passed to ItineraryView to render leg-boundary dividers (§6).
// `planScope` is optional and set only for the Japan route opt-in: it states what
// the generated plan actually covers and carries the travel copy that matches it.
// Every other plan, and every saved trip, leaves it undefined and renders as
// before.
// `originKnown` is optional and passed by the trip page for fresh classic plans:
// whether a usable departure city was actually assessed (not merely typed). It
// decides how each day card presents its travel estimate. Saved/organizer trips
// leave it undefined and render exactly as before.
export default function TripView({
  display, itinerary, packingGroups, packingState, packingHandlers, travelFit, legs, planScope, originKnown
}) {
  const [activeTab, setActiveTab] = useState("itinerary");
  const [openDay, setOpenDay] = useState(1);
  const isMobile = useIsMobile();
  const [stickyRef, stickyHeight] = useMeasuredHeight();
  const scrollOffset = TAB_BAR_STICKY_TOP + stickyHeight;

  const overviewFlags = overviewSectionFlags(display);
  // Pill order must equal DOM section order (the pills are scroll anchors) --
  // Summary, Budget, Travel essentials, Visa & entry. The Weather pill was
  // removed: its content (a month-resolved weather string) doesn't exist in
  // the destination data model today -- only an annual climateTags label
  // does, and that already renders as the "Climate" row inside Summary's
  // Good to know block. Nothing to relocate without fabricating data.
  const overviewItems = [
    overviewFlags.summary && { id: "ov-summary", label: "Summary" },
    overviewFlags.budget && { id: "ov-budget", label: "Budget" },
    overviewFlags.practical && { id: "ov-practical", label: "Travel essentials" },
    overviewFlags.visa && { id: "ov-visa", label: "Visa & entry" }
  ].filter(Boolean);

  const itineraryItems = (itinerary || []).map((d) => ({ id: `day-${d.day}`, label: `Day ${d.day}` }));

  const packingSummaries = packingCategorySummaries(packingGroups, packingState);
  const packingItems = packingSummaries.map((g) => ({ id: g.id, label: g.category, filled: g.allPacked }));

  // Fallback only: wherever Travel Fit exists its own estimate is the one shown.
  const destinationDays = travelFit ? null : destinationDayCount(itinerary);

  // How each day card presents its travel estimate. Japan's plan scope already
  // answers this for its own plan; every other fresh classic plan uses the
  // assessed origin state the trip page passes, so a Combine plan — which has no
  // Travel Fit to carry the statement — no longer prints the origin-unknown
  // planning figure as a route estimate, and no longer prints the same journey
  // sentence twice on one card.
  const hoursDisplay = planScope
    ? (planScope.travelTimeUnknown ? "none" : "once")
    : typeof originKnown === "boolean"
      ? (originKnown ? "once" : travelFit ? "none" : "unknown")
      : undefined;

  // A stitched plan that starts at one stop and ends at another makes two
  // different journeys, so neither card may claim "each way" symmetry for them.
  //
  // Fresh trips only: the trip page passes `originKnown` for every plan it
  // generates, which is what makes this a statement about the journey the card
  // is showing. A saved trip renders its stored snapshot and passes no
  // presentation input at all -- there is no origin to re-assess and nothing to
  // correct, so its cards keep the sentence exactly as it was saved.
  const oneDirectionJourneys =
    typeof originKnown === "boolean" &&
    Array.isArray(legs) && legs.length >= 2 &&
    legs[0].destinationId !== legs[legs.length - 1].destinationId;

  // B1: suppress scroll-spy during programmatic smooth-scroll so the
  // click's optimistic active-state is never overwritten by an intermediate
  // scroll position. Cleared on scrollend or after a 700ms fallback.
  const programmaticScrollRef = useRef(false);
  const programmaticScrollTimer = useRef(null);

  // F1: offsetPx passed here must include the 12px scrollMarginTop gap so the
  // reference line (offsetPx + 1) sits just inside the anchored element after
  // scrollIntoView, not 11px above it. Without this, rect.top (scrollOffset+12)
  // > referenceLine (scrollOffset+1) → target falls into firstBelow, previous
  // section wins as lastAbove → consistent N-1 highlight bug.
  const [overviewActiveId, setOverviewActiveId] = useScrollSpy(
    overviewItems.map((i) => i.id),
    { active: activeTab === "overview", offsetPx: scrollOffset + 12, pauseRef: programmaticScrollRef }
  );
  const [itineraryActiveId, setItineraryActiveId] = useScrollSpy(
    itineraryItems.map((i) => i.id),
    { active: activeTab === "itinerary", offsetPx: scrollOffset + 12, pauseRef: programmaticScrollRef }
  );
  const [packingActiveId, setPackingActiveId] = useScrollSpy(
    packingItems.map((i) => i.id),
    { active: activeTab === "packing", offsetPx: scrollOffset + 12, pauseRef: programmaticScrollRef }
  );

  const jumpTo = (id, setter) => {
    setter(id);
    if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current);
    programmaticScrollRef.current = true;
    // E1: Defer scrollToId one frame so React has already flushed the
    // setOpenDay render (closing/opening DayCards) before scrollIntoView
    // measures the target. Without the defer, scrollIntoView computes the
    // anchor's pre-render offset, then the layout shifts as cards open/close,
    // and the scroll lands one card off. One rAF is enough — React flushes
    // user-event state updates synchronously before the browser paints.
    //
    // C1: After the scroll ends, one instant corrective scroll fixes any
    // remaining drift (e.g. a card further up the page also changed height).
    // The 700ms fallback covers browsers that never fire scrollend (iOS < 16).
    // clear() now cancels the fallback timer when scrollend fires first, so
    // correct() is never called twice on the same jump.
    const correct = () => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const expected = scrollOffset + 12; // mirrors scrollMarginTop on anchors
      if (Math.abs(top - expected) > 8) {
        window.scrollBy({ top: top - expected, behavior: "instant" });
      }
    };
    const clear = () => {
      programmaticScrollRef.current = false;
      if (programmaticScrollTimer.current) {
        clearTimeout(programmaticScrollTimer.current);
        programmaticScrollTimer.current = null;
      }
    };
    const onScrollEnd = () => {
      window.removeEventListener("scrollend", onScrollEnd);
      correct();
      clear();
    };
    window.addEventListener("scrollend", onScrollEnd, { once: true });
    programmaticScrollTimer.current = setTimeout(() => {
      window.removeEventListener("scrollend", onScrollEnd);
      correct();
      clear();
    }, 700);
    requestAnimationFrame(() => scrollToId(id));
  };

  // C3: Switching L1 tabs resets scroll to the top of the new tab and resets
  // the secondary row to its first item. Instant (no smooth scroll) so a tab
  // switch feels like a new screen. Uses the same pauseRef mechanism as B1.
  const handleTabChange = (newTab) => {
    const firstOverviewId = overviewItems[0]?.id ?? null;
    const firstItineraryId = itineraryItems[0]?.id ?? null;
    const firstPackingId = packingItems[0]?.id ?? null;

    if (newTab === "overview") setOverviewActiveId(firstOverviewId);
    else if (newTab === "itinerary") {
      setItineraryActiveId(firstItineraryId);
      setOpenDay(1);
    } else if (newTab === "packing") setPackingActiveId(firstPackingId);

    if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current);
    programmaticScrollRef.current = true;

    setActiveTab(newTab);

    const sentinelId = `tab-top-${newTab}`;
    requestAnimationFrame(() => {
      const el = document.getElementById(sentinelId);
      if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
      programmaticScrollRef.current = false;
      programmaticScrollTimer.current = null;
    });
  };

  // On desktop the Packing tab uses a scroll-to-anchor sidebar instead of
  // the top pill row (see PackingView) -- showing both would be redundant
  // navigation for the same five-category list.
  const showPackingPillRow = isMobile;

  let currentJumpNav = null;
  if (activeTab === "overview") {
    currentJumpNav = (
      <JumpNav
        items={overviewItems}
        activeId={overviewActiveId}
        onSelect={(id) => jumpTo(id, setOverviewActiveId)}
        ariaLabel="Jump to Overview section"
      />
    );
  } else if (activeTab === "itinerary") {
    currentJumpNav = (
      <JumpNav
        items={itineraryItems}
        activeId={itineraryActiveId}
        onSelect={(id) => {
          const day = Number(id.replace("day-", ""));
          if (!Number.isNaN(day)) setOpenDay(day);
          jumpTo(id, setItineraryActiveId);
        }}
        ariaLabel="Jump to day"
        level="day"
      />
    );
  } else if (activeTab === "packing" && showPackingPillRow) {
    currentJumpNav = (
      <JumpNav
        items={packingItems}
        activeId={packingActiveId}
        onSelect={(id) => jumpTo(id, setPackingActiveId)}
        ariaLabel="Jump to packing category"
      />
    );
  }

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
      {planScope && <PlanCoverage coverage={planScope.coverage} />}
      {travelFit ? (
        <div className="mb-6">
          <TravelFit
            prac={travelFit}
            notes={planScope ? planScope.travelNotes : {
              airportTransferNote: display.airportTransferNote,
              localTransportNote: display.localTransportNote,
              intercityNote: display.intercityNote
            }}
            travelTimeText={
              (planScope ? planScope.travelTimeUnknown : originKnown === false)
                ? UNKNOWN_ORIGIN_TRAVEL_TIME
                : undefined
            }
            hideTravelMode={!!(planScope && planScope.hideTravelMode)}
          />
        </div>
      ) : (
        destinationDays !== null && (
          <div className="mb-6">
            <TimeAtDestination days={destinationDays} />
          </div>
        )
      )}
      {/* L1/L2/L3 sticky stack: all three bars share the content column's own
          left/right edges (no -mx-4 bleed) so nothing below L1 can render
          wider than it -- see docs/wherenova-fixes brief, Build A #3. */}
      <div ref={stickyRef} className="sticky top-16 z-20 py-2 bg-wn-page-l border-b border-wn-line-l">
        <TabsList
          className="grid grid-cols-3 w-full h-11 p-1 rounded-xl bg-wn-surface-2-l"
        >
          <TabsTrigger
            value="itinerary"
            className="h-full rounded-[9px] text-[14px] font-medium text-wn-text-2-l data-[state=active]:bg-white data-[state=active]:text-wn-text-l data-[state=active]:font-semibold data-[state=active]:shadow-[0_1px_3px_rgba(15,27,45,.13)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan focus-visible:ring-offset-2"
          >
            Itinerary
          </TabsTrigger>
          <TabsTrigger
            value="packing"
            className="h-full rounded-[9px] text-[14px] font-medium text-wn-text-2-l data-[state=active]:bg-white data-[state=active]:text-wn-text-l data-[state=active]:font-semibold data-[state=active]:shadow-[0_1px_3px_rgba(15,27,45,.13)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan focus-visible:ring-offset-2"
          >
            Packing
          </TabsTrigger>
          <TabsTrigger
            value="overview"
            className="h-full rounded-[9px] text-[14px] font-medium text-wn-text-2-l data-[state=active]:bg-white data-[state=active]:text-wn-text-l data-[state=active]:font-semibold data-[state=active]:shadow-[0_1px_3px_rgba(15,27,45,.13)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan focus-visible:ring-offset-2"
          >
            Overview
          </TabsTrigger>
        </TabsList>
        {currentJumpNav}
      </div>
      <TabsContent value="itinerary" className="mt-6">
        {/* C3 sentinel: instant-scroll target for tab switch, zero height */}
        <div id="tab-top-itinerary" style={{ scrollMarginTop: scrollOffset + 12, height: 0 }} />
        <ItineraryView
          itinerary={itinerary}
          openDay={openDay}
          setOpenDay={setOpenDay}
          scrollOffset={scrollOffset}
          legs={legs}
          hoursDisplay={hoursDisplay}
          oneDirectionJourneys={oneDirectionJourneys}
        />
      </TabsContent>
      <TabsContent value="packing" className="mt-6">
        {/* C3 sentinel */}
        <div id="tab-top-packing" style={{ scrollMarginTop: scrollOffset + 12, height: 0 }} />
        <PackingView
          groups={packingGroups}
          state={packingState}
          handlers={packingHandlers}
          scrollOffset={scrollOffset}
          nav={{ items: packingItems, activeId: packingActiveId, onSelect: (id) => jumpTo(id, setPackingActiveId) }}
        />
      </TabsContent>
      <TabsContent value="overview" className="mt-6">
        {/* C3 sentinel */}
        <div id="tab-top-overview" style={{ scrollMarginTop: scrollOffset + 12, height: 0 }} />
        <OverviewView display={display} scrollOffset={scrollOffset} flags={overviewFlags} travelFit={travelFit} planScope={planScope} />
      </TabsContent>
    </Tabs>
  );
}

// Build a lookup of destinationId → name for leg-boundary labels
function buildLegNameMap(legs) {
  if (!Array.isArray(legs)) return {};
  const map = {};
  for (const l of legs) {
    if (l.destinationId) map[l.destinationId] = l.name;
  }
  return map;
}

function ItineraryView({ itinerary, openDay, setOpenDay, scrollOffset, legs, hoursDisplay, oneDirectionJourneys }) {
  const isMultiStop = Array.isArray(legs) && legs.length >= 2;
  const legNameMap = isMultiStop ? buildLegNameMap(legs) : {};

  // All legs except the first are collapsed by default for easier scanning.
  const [collapsedLegIds, setCollapsedLegIds] = useState(
    () => new Set(isMultiStop ? legs.slice(1).map((l) => l.destinationId) : [])
  );

  if (!itinerary || !itinerary.length) {
    return <p className="text-wn-text-2-l">No itinerary available for this combination.</p>;
  }

  const toggleLeg = (destId) => {
    setCollapsedLegIds((prev) => {
      const next = new Set(prev);
      if (next.has(destId)) next.delete(destId);
      else next.add(destId);
      return next;
    });
  };

  return (
    <div>
      <p className="text-[15px] text-wn-text-2-l mb-5">
        A suggested {itinerary.length}-day plan including outbound and return travel. Indicative
        only — verify opening hours and tickets before you go.
      </p>
      <div className="relative">
        <span className="absolute left-4 top-4 bottom-4 w-px bg-wn-line-l" aria-hidden="true" />
        <div className="space-y-5">
          {itinerary.map((d, idx) => {
            // Show a leg-boundary label before the first day of a new leg,
            // but not before transit days (they already name both cities) and
            // not before the very first day.
            const prevDay = idx > 0 ? itinerary[idx - 1] : null;
            const showLegLabel =
              isMultiStop &&
              d.legDestinationId &&
              !d.isTransitBoundary &&
              (idx === 0 || !prevDay || prevDay.isTransitBoundary || prevDay.legDestinationId !== d.legDestinationId);
            const legName = showLegLabel ? (legNameMap[d.legDestinationId] || null) : null;

            // Transit-boundary days always render; they're the divider rows
            // between sections and are already short one-line entries.
            const isHidden =
              isMultiStop &&
              d.legDestinationId &&
              collapsedLegIds.has(d.legDestinationId) &&
              !d.isTransitBoundary;

            return (
              <div key={d.day}>
                {legName && (
                  <button
                    type="button"
                    onClick={() => toggleLeg(d.legDestinationId)}
                    aria-expanded={!collapsedLegIds.has(d.legDestinationId)}
                    aria-label={`${legName} leg`}
                    className="flex items-center gap-2 mb-3 px-1 w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan rounded"
                  >
                    <span className="h-px flex-1 bg-wn-line-l" aria-hidden="true" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-wn-cyan px-2 inline-flex items-center gap-1">
                      {legName}
                      {collapsedLegIds.has(d.legDestinationId)
                        ? <ChevronRight className="w-3 h-3" aria-hidden="true" />
                        : <ChevronDown className="w-3 h-3" aria-hidden="true" />
                      }
                    </span>
                    <span className="h-px flex-1 bg-wn-line-l" aria-hidden="true" />
                  </button>
                )}
                {!isHidden && (
                  <div
                    id={`day-${d.day}`}
                    style={{ scrollMarginTop: scrollOffset + 12 }}
                    className="relative flex gap-4"
                  >
                    <span
                      className="relative z-10 flex-shrink-0 w-8 h-8 rounded-full bg-wn-surface-l ring-1 ring-wn-line-l flex items-center justify-center font-display text-xs font-bold text-wn-text-l"
                      aria-hidden="true"
                    >
                      {/* A stitched inter-stop transfer day names no mode, so its
                          marker must not imply one — the plane icon stays for
                          every other travel day. */}
                      {d.isTravel ? (
                        d.isTransitBoundary ? (
                          <ArrowRightLeft className="w-4 h-4" />
                        ) : (
                          <PlaneTakeoff className="w-4 h-4" />
                        )
                      ) : d.flexible ? (
                        <Footprints className="w-4 h-4" />
                      ) : (
                        d.day
                      )}
                    </span>
                    <div className="flex-1 min-w-0">
                      <DayCard
                        day={d}
                        isOpen={openDay === d.day}
                        badge={INTENSITY_COLOR[d.intensity] || ""}
                        hoursDisplay={hoursDisplay}
                        oneDirectionJourneys={oneDirectionJourneys}
                        onToggle={() => setOpenDay((cur) => (cur === d.day ? null : d.day))}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// C2: Plain navy title — matches "Top experiences" / "Good to know" style;
// gradient accent rule removed.
function OverviewCard({ id, title, scrollOffset, children }) {
  return (
    <section
      id={id}
      style={{ scrollMarginTop: scrollOffset + 12 }}
      className="bg-wn-surface-l border border-wn-line-l rounded-xl p-4 sm:p-[18px]"
    >
      <h3 style={{ fontSize: "15.5px" }} className="font-display font-bold text-wn-text-l leading-snug mb-4">{title}</h3>
      {children}
    </section>
  );
}

// Budget content: three daily cost tiers + trip-total estimate. All-or-nothing:
// any missing tier causes the Budget card to be skipped by OverviewView's
// flags.budget check, so this component can assume all three values exist.
function TripBudgetContent({ display, travelFit }) {
  const { dailyCostLow, dailyCostMid, dailyCostHigh } = display;
  const days = travelFit && typeof travelFit.usableDestinationDays === "number" ? travelFit.usableDestinationDays : null;
  const tiers = [
    { label: "Budget", daily: dailyCostLow },
    { label: "Mid-range", daily: dailyCostMid },
    { label: "Comfort", daily: dailyCostHigh }
  ];
  return (
    <div>
      <dl className="grid grid-cols-3 gap-2 sm:gap-4">
        {tiers.map((t) => (
          <div key={t.label} className="min-w-0">
            <dt className="text-[11px] uppercase tracking-wide text-wn-text-2-l truncate">{t.label}</dt>
            <dd className="text-[15px] font-semibold text-wn-text-l mt-1 tabular-nums">
              ${t.daily}<span className="text-wn-text-2-l font-normal">/day</span>
            </dd>
            {days != null && (
              <dd className="text-xs text-wn-text-2-l mt-0.5 tabular-nums">
                ~${Math.round(t.daily * days)} total
              </dd>
            )}
          </div>
        ))}
      </dl>
      <p className="text-xs text-wn-text-2-l mt-3 pt-3 border-t border-wn-line-l">
        Per-person daily estimate in USD{days != null ? ` for ${days} day${days === 1 ? "" : "s"} at the destination` : ""} —
        accommodation, food, local transport and activities. <span className="font-semibold text-wn-text-l">Flights are not included.</span>
      </p>
    </div>
  );
}

// Overview: four titled cards (Summary, Budget, Travel essentials, Visa & entry).
// The Budget card guards on flags.budget; the other three are always rendered
// when the tab is active (each content component is empty-safe).
function OverviewView({ display, scrollOffset, flags, travelFit, planScope }) {
  return (
    <div className="space-y-3">
      {flags.summary && (
        <OverviewCard id="ov-summary" title="Summary" scrollOffset={scrollOffset}>
          <div className="space-y-5">
            <p className="text-wn-text-l/80 leading-relaxed">{display.intro}</p>
            <div>
              {/* The record's own highlights, not this plan's days. On a scoped
                  plan the heading says so, so a Tokyo-only trip never sells the
                  catalogue's Kyoto entries as activities it has scheduled. The
                  data is untouched — only what the section claims to be. */}
              <h4 className="font-display font-bold text-wn-text-l mb-3">
                {planScope ? "Catalogue highlights" : "Top experiences"}
              </h4>
              <ul className="space-y-2 text-sm text-wn-text-l/80">
                {(display.topExperiences || []).map((e, i) => (
                  <li key={i} className="flex gap-2"><span className="text-wn-text-l/40">•</span>{e}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-display font-bold text-wn-text-l mb-3">Good to know</h4>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-4 py-2 border-b border-wn-line-l"><dt className="text-wn-text-2-l">Best for</dt><dd className="text-wn-text-l text-right">{display.bestForSummary}</dd></div>
                <div className="flex justify-between gap-4 py-2 border-b border-wn-line-l"><dt className="text-wn-text-2-l">Suggested length</dt><dd className="text-wn-text-l">{display.minDays}–{display.maxDays} days</dd></div>
                <div className="flex justify-between gap-4 py-2 border-b border-wn-line-l"><dt className="text-wn-text-2-l">Budget</dt><dd className="text-wn-text-l text-right">{orderedBudgetLabel(display.budgetCategories)}</dd></div>
                {flags.climate && (
                  <div className="flex justify-between gap-4 py-2 border-b border-wn-line-l">
                    <dt className="text-wn-text-2-l">Climate</dt><dd className="text-wn-text-l text-right">{(display.climateTags || []).join(", ")}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-4 py-2 border-b border-wn-line-l"><dt className="text-wn-text-2-l">Suited to</dt><dd className="text-wn-text-l text-right">{(display.travellerTypes || []).join(", ")}</dd></div>
                <div className="flex justify-between gap-4 py-2"><dt className="text-wn-text-2-l">Dietary notes</dt><dd className="text-wn-text-l text-right">{display.dietaryNotes}</dd></div>
              </dl>
            </div>
          </div>
        </OverviewCard>
      )}

      {flags.budget && (
        <OverviewCard id="ov-budget" title="Budget" scrollOffset={scrollOffset}>
          <TripBudgetContent display={display} travelFit={travelFit} />
        </OverviewCard>
      )}

      {flags.practical && (
        <OverviewCard id="ov-practical" title="Travel essentials" scrollOffset={scrollOffset}>
          <TravelEssentialsContent display={display} />
        </OverviewCard>
      )}

      {flags.visa && (
        <OverviewCard id="ov-visa" title="Visa &amp; entry" scrollOffset={scrollOffset}>
          <EntryRequirementsContent display={display} />
        </OverviewCard>
      )}
    </div>
  );
}

// Travel essentials content: currency, language, power, emergency numbers,
// connectivity/payment/tipping prose, etiquette notes. Rendered inside an
// OverviewCard; the null-guard lives in OverviewView's flags.practical check.
function TravelEssentialsContent({ display }) {
  const {
    currencyCode, currencyName, languages, plugTypes, voltage,
    emergencyNumbers, connectivityNote, etiquetteNotes, tippingNorm, paymentNorm
  } = display;

  const currency = [currencyCode, currencyName].filter(Boolean).join(" – ");
  const languageLine = (languages || []).join(", ");
  const power = [
    (plugTypes || []).length ? `Type ${plugTypes.join("/")}` : "",
    voltage || ""
  ].filter(Boolean).join(" · ");
  const emergencyLine = formatEmergencyNumbers(emergencyNumbers);

  const glanceRows = [
    currency && ["Currency", currency],
    languageLine && ["Languages", languageLine],
    power && ["Power", power]
  ].filter(Boolean);

  const proseRows = [
    connectivityNote && ["Connectivity", connectivityNote],
    paymentNorm && ["Payment", paymentNorm],
    tippingNorm && ["Tipping", tippingNorm]
  ].filter(Boolean);

  const hasEtiquette = Array.isArray(etiquetteNotes) && etiquetteNotes.length > 0;

  return (
    <div>
      {glanceRows.length > 0 && (
        <dl className="space-y-2 text-sm">
          {glanceRows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2 border-b border-wn-line-l">
              <dt className="text-wn-text-2-l">{label}</dt>
              <dd className="text-wn-text-l text-right">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {emergencyLine && (
        <div className="flex items-center justify-between gap-4 rounded-xl bg-wn-surface-2-l ring-1 ring-wn-line-l px-4 py-3 mt-3">
          <span className="text-sm text-wn-text-2-l">Emergency</span>
          <span className="text-sm font-semibold text-wn-text-l text-right">{emergencyLine}</span>
        </div>
      )}
      {(proseRows.length > 0 || hasEtiquette) && (
        <div className={`space-y-2.5 text-sm ${glanceRows.length || emergencyLine ? "mt-4" : ""}`}>
          {proseRows.map(([label, text]) => (
            <p key={label} className="text-wn-text-l/80 leading-relaxed">
              <span className="font-medium text-wn-text-l">{label}: </span>{text}
            </p>
          ))}
          {hasEtiquette && (
            <ul className="space-y-1.5 pt-1">
              {etiquetteNotes.map((note, i) => (
                <li key={i} className="flex gap-2 text-wn-text-l/80"><span className="text-wn-text-l/40">•</span>{note}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

// Visa & entry content: entry overview, official-source callout, fact rows,
// notes list. The "verify before you travel" callout is its own section so
// it's prominent without looking legally defensive.
function EntryRequirementsContent({ display }) {
  const {
    entryOverview, passportValidity, typicalTouristStay, entryRequirementsNotes,
    officialSourceName, officialSourceUrl, entryLastReviewed
  } = display;

  const factRows = [
    passportValidity && ["Passport validity", passportValidity],
    typicalTouristStay && ["Typical stay", typicalTouristStay]
  ].filter(Boolean);

  const hasNotes = Array.isArray(entryRequirementsNotes) && entryRequirementsNotes.length > 0;
  const reviewedLabel = formatReviewedDate(entryLastReviewed);

  return (
    <div>
      {entryOverview && (
        <p className="text-sm text-wn-text-l/80 leading-relaxed mb-4">{entryOverview}</p>
      )}
      {reviewedLabel && (
        <div className="rounded-xl bg-wn-surface-2-l ring-1 ring-wn-line-l p-4 mb-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-wn-text-l flex-shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-wn-text-l">
                Confirm entry requirements with an official source before you travel
              </p>
              <p className="text-xs text-wn-text-2-l mt-1">{reviewedLabel}</p>
              {officialSourceUrl && (
                <a
                  href={officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 -ml-1 mt-2 px-1 py-2 min-h-11 text-sm font-semibold text-wn-text-l underline decoration-wn-line-2-l underline-offset-2 hover:decoration-wn-text-l focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan rounded"
                >
                  {officialSourceName || "Official source"}
                  <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
      {factRows.length > 0 && (
        <div className="space-y-2.5 text-sm">
          {factRows.map(([label, text]) => (
            <p key={label} className="text-wn-text-l/80 leading-relaxed">
              <span className="font-medium text-wn-text-l">{label}: </span>{text}
            </p>
          ))}
        </div>
      )}
      {hasNotes && (
        <ul className={`space-y-1.5 text-sm ${factRows.length ? "mt-4" : ""}`}>
          {entryRequirementsNotes.map((note, i) => (
            <li key={i} className="flex gap-2 text-wn-text-l/80"><span className="text-wn-text-l/40">•</span>{note}</li>
          ))}
        </ul>
      )}
    </div>
  );
}