import { Link } from "react-router-dom";

/**
 * Shown in place of the invited-tester planner for anyone who doesn't pass the
 * access check — signed out, or signed in without access. Deliberately calm: not
 * an error, not the not-found page, just an honest explanation and a way home.
 */
export default function InvitedOnlyPanel() {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-xl bg-slate-800 border border-slate-700 p-6 space-y-4">
        <h1 className="text-lg font-bold text-white">Invited testing only</h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          This planner is being tested with invited testers and isn&apos;t part of the public beta yet.
        </p>
        <Link
          to="/"
          className="inline-flex w-full items-center justify-center min-h-11 rounded-lg bg-teal text-slate-900 font-bold text-sm px-5 py-2.5 hover:opacity-90 transition-opacity"
        >
          Back to the home page
        </Link>
      </div>
    </div>
  );
}