const MONTH_OPTIONS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const fieldClass =
  "w-full border border-slate-600 rounded-lg px-4 py-3 text-sm bg-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal";

/** Two required answers plus a starting point, and two more optional ones behind a toggle. */
export default function AnywhereForm({ form, onChange, showOptional, onToggleOptional, onSubmit, canSubmit, loading }) {
  return (
    <form
      className="rounded-xl bg-slate-800 border border-slate-700 p-6 space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div>
        <h1 className="text-xl font-bold text-white mb-1">Anywhere</h1>
        <p className="text-sm text-slate-500">A rough draft plan for any place in the world.</p>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-slate-400">Where do you want to go?</span>
        <input
          type="text"
          value={form.place}
          onChange={(e) => onChange({ place: e.target.value })}
          maxLength={80}
          placeholder="A city, a region, a country, an island"
          className={fieldClass}
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-slate-400">How many days?</span>
        <input
          type="number"
          min={3}
          max={30}
          value={form.days}
          onChange={(e) => onChange({ days: e.target.value })}
          className={fieldClass}
        />
        <span className="block text-xs text-slate-500">Between 3 and 30.</span>
      </label>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-slate-400">Where are you starting from?</span>
        <input
          type="text"
          value={form.startingFrom}
          onChange={(e) => onChange({ startingFrom: e.target.value })}
          maxLength={80}
          placeholder="e.g. Vancouver"
          className={fieldClass}
        />
        <span className="block text-xs text-slate-500">
          Optional. The first and last days become travel days. Leave blank if you&apos;re already there.
        </span>
      </label>

      <div className="space-y-3">
        <button
          type="button"
          onClick={onToggleOptional}
          aria-expanded={showOptional}
          className="text-sm text-teal font-medium underline underline-offset-2 hover:opacity-80"
        >
          {showOptional ? "Hide the optional details" : "Add a month, who's travelling, or anything we should know (optional)"}
        </button>

        {showOptional && (
          <div className="space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-400">Month</span>
              <select
                value={form.month}
                onChange={(e) => onChange({ month: e.target.value })}
                className={fieldClass}
              >
                <option value="">Any month</option>
                {MONTH_OPTIONS.map((name, i) => (
                  <option key={name} value={i + 1}>{name}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-400">Who&apos;s travelling?</span>
              <input
                type="text"
                value={form.travellers}
                onChange={(e) => onChange({ travellers: e.target.value })}
                maxLength={40}
                placeholder="e.g. two of us"
                className={fieldClass}
              />
            </label>

            {/* Without somewhere to say "tight budget", "a toddler who needs
                breaks" or "can't walk far", there is no way to judge whether a
                plan actually answers what the traveller asked for. */}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-400">Anything we should know?</span>
              <textarea
                value={form.needs}
                onChange={(e) => onChange({ needs: e.target.value })}
                maxLength={300}
                rows={3}
                placeholder="e.g. tight budget; a toddler who needs afternoon breaks; can't walk far; we love food markets and history"
                className={fieldClass}
              />
              <span className="block text-xs text-slate-500">
                Budget, mobility, children, interests, anything to avoid.
              </span>
            </label>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={!canSubmit || loading}
        className="w-full bg-teal text-slate-900 rounded-lg px-6 py-3 font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? "Drafting…" : "Draft a plan"}
      </button>
    </form>
  );
}