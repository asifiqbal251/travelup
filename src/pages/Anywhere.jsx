import { useState } from "react";
import { useLocation } from "react-router-dom";
import PageNotFound from "@/lib/PageNotFound";
import { base44 } from "@/api/base44Client";
import AnywhereForm from "@/components/anywhere/AnywhereForm";
import AnywherePlan from "@/components/anywhere/AnywherePlan";

// Hidden experiment: an AI-written draft itinerary for any place in the world
// (/anywhere?key=anywhere). Not linked from anywhere. Shares no code with the real
// planner and saves nothing — the plan lives on screen until the page is reloaded.

const MIN_DAYS = 3;
const MAX_DAYS = 30;

const BLANK_FORM = { place: "", days: 7, startingFrom: "", month: "", travellers: "" };

export default function Anywhere() {
  const location = useLocation();
  const allowed = new URLSearchParams(location.search).get("key") === "anywhere";
  const [form, setForm] = useState(BLANK_FORM);
  const [showOptional, setShowOptional] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [plan, setPlan] = useState(null);
  // The starting point the plan on screen was written for, so the header keeps showing
  // what it assumed even if the form is edited afterwards.
  const [planStartingFrom, setPlanStartingFrom] = useState("");
  const [error, setError] = useState(null);

  if (!allowed) return <PageNotFound />;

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
      const response = await base44.functions.invoke("anywhereItinerary", {
        place: form.place.trim(),
        days,
        startingFrom,
        month: form.month === "" ? null : Number(form.month),
        travellers: form.travellers.trim(),
      });
      const data = response?.data ?? {};
      if (!data.plan) throw new Error(data.error || "The AI didn't send back a plan.");
      setPlan(data.plan);
      setPlanStartingFrom(startingFrom);
      setStatus("done");
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Something went wrong.");
      setStatus("error");
    }
  }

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

        {status === "done" && plan && <AnywherePlan plan={plan} startingFrom={planStartingFrom} />}
      </div>
    </div>
  );
}