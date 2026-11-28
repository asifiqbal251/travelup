/** The name this Door 2 trip will be saved under, shown in the save area and
 *  pre-filled with the automatic suggestion. Optional: clearing it falls back to
 *  the suggestion, and it never blocks a save. */
export default function DraftNameField({ value, onChange }) {
  return (
    <div className="space-y-1">
      <label htmlFor="plan-trip-name" className="text-xs font-medium text-slate-400">
        Trip name
      </label>
      <input
        id="plan-trip-name"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={80}
        className="w-full border border-slate-600 rounded-lg px-3 py-2 text-sm bg-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal"
      />
      <p className="text-xs text-slate-500">Optional — clear it and the suggested name is used.</p>
    </div>
  );
}