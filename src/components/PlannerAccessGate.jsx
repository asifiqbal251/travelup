import { useAuth } from "@/lib/AuthContext";
import { canUseInvitedPlanner } from "@/lib/betaAccess";
import InvitedOnlyPanel from "@/components/InvitedOnlyPanel";

/**
 * The access check for /plan, the newer Door 2 planner.
 *
 * It is invited testing only, and this is a real check rather than an obscure
 * URL: the visitor must be signed in AND either an admin or on the allowlist in
 * src/lib/betaAccess.js. Anyone else — signed out, or signed in without access —
 * gets the calm panel, never the planner and never the not-found page.
 *
 * It sits on the route rather than inside the page so the planner is never
 * mounted for a visitor who doesn't pass, and so the page itself is unchanged
 * for the people who do.
 */
export default function PlannerAccessGate({ children }) {
  const { user, isLoadingAuth } = useAuth();

  // Auth is already resolved before pages render; this only covers a slow
  // re-check, so no decision is made on a half-known user.
  if (isLoadingAuth) {
    return <div className="min-h-screen bg-slate-900" aria-busy="true" />;
  }

  if (!canUseInvitedPlanner(user)) return <InvitedOnlyPanel />;

  return children;
}