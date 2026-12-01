import { useState } from "react";
import { base44 } from "@/api/base44Client";
import AnywhereForm from "@/components/anywhere/AnywhereForm";
import AnywherePlan from "@/components/anywhere/AnywherePlan";
import DownloadItineraryButton from "@/components/DownloadItineraryButton";
import { buildAnywhereDraft } from "@/lib/tripDraft";

// Invited-testing experiment: an AI-written draft itinerary for any place in the
// world. Not linked from anywhere, and not part of the public beta — the content
// is unreviewed, which is the same reason Door 2 is invited-only. Access is the
// real check in betaAccess.js, applied on the route in App.jsx; the `?key=` URL it
// used at first was not access control and has been dropped. Shares no code with
// the real planner and saves nothing — the plan lives on screen until reload.

const MIN_DAYS = 3;
const MAX_DAYS = 30;

const BLANK_FORM = { place: "", days: 7, startingFrom: "", endingAt: "", month: "", travellers: "", needs: "" };

export default function Anywhere() {
  const [form, setForm] = useState(BLANK_FORM);
  const [showOptional, setShowOptional] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [plan, setPlan] = useState(null);
  // The starting point the plan on screen was written for, so the header keeps showing
  // what it assumed even if the form is edited afterwards.
  const [planStartingFrom, setPlanStartingFrom] = useState("");
  const [planEndingAt, setPlanEndingAt] = useState("");
  const [error, setError] = useState(null);

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));
  const days = Number(form.days);
  const canSubmit =
    form.place.trim().length > 0 && Number.isInteger(days) && days >= MIN_DAYS && days <= MAX_DAYS;

  async function handleSubmit() {
    if (!canSubmit || status === "loading") return;
    setStatus("loading");
    setError(null);
    setPlan(null);
    try {
      const startingFrom = form.startingFrom.trim();
      const endingAt = form.endingAt.trim();
      const response = await base44.functions.invoke("anywhereItinerary", {
        place: form.place.trim(),
        days,
        startingFrom,
        endingAt,
        month: form.month === "" ? null : Number(form.month),
        travellers: form.travellers.trim(),
        needs: form.needs.trim(),
      });
      const data = response?.data ?? {};
      if (!data.plan) throw new Error(data.error || "The AI didn't send back a plan.");
      setPlan(data.plan);
      setPlanStartingFrom(startingFrom);
      setPlanEndingAt(endingAt);
      setStatus("done");
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Something went wrong.");
      setStatus("error");
    }
  }

  const handoff = plan ? buildAnywhereDraft(plan) : null;

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="max-w-2xl mx-auto px-4 py-10 space-y-4">
        <header className="space-y-0.5">
          <p className="text-xs font-medium text-slate-600 uppercase tracking-wide">
            WhereNova · Experiment
          </p>
        </header>

        <AnywhereForm
          form={form}
          onChange={update}
          showOptional={showOptional}
          onToggleOptional={() => setShowOptional((v) => !v)}
          onSubmit={handleSubmit}
          canSubmit={canSubmit}
          loading={status === "loading"}
        />

        {status === "loading" && (
          <div role="status" className="rounded-xl bg-slate-800 border border-slate-700 p-5 space-y-1">
            <p className="text-sm font-medium text-white">Writing your plan…</p>
            <p className="text-xs text-slate-500">This usually takes a few seconds.</p>
          </div>
        )}

        {status === "error" && (
          <div role="alert" className="rounded-xl bg-red-950/60 border border-red-700/50 p-5 space-y-1">
            <h2 className="font-semibold text-red-300">No plan this time</h2>
            <p className="text-sm text-slate-300">{error}</p>
          </div>
        )}

        {status === "done" && plan && (
          <>
            <AnywherePlan plan={plan} startingFrom={planStartingFrom} endingAt={planEndingAt} />
            <div className="rounded-xl border border-slate-700 bg-slate-800 p-5 space-y-3">
              <p className="text-sm font-semibold text-white">Use this draft in your trip organizer</p>
              {handoff?.ok ? (
                <>
                  <p className="text-sm text-slate-300">
                    Download the day titles and any matched overnight stops, then open Import itinerary in the organizer.
                    Your full plan and what to check before booking stay here.
                  </p>
                  <DownloadItineraryButton draft={handoff.draft} />
                </>
              ) : (
                <p className="text-sm text-slate-300">This plan is available here, but its days or destination could not be matched for export.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
