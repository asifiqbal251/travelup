// Who may open the invited-tester planner (/plan, the newer Door 2 planner).
//
// This planner is NOT part of the public beta. Access needs a signed-in user who
// is either an admin or listed below. Adding an email here grants that person
// access to the invited-tester planner — nothing else in the app reads this list.
export const INVITED_PLANNER_EMAILS = [
  "asif.iqbal@mail.mcgill.ca",
  "backstage.innovators@gmail.com",
];

/**
 * True when this signed-in user may open the invited-tester planner.
 * A missing user (signed out) never passes. Emails are compared case-insensitively.
 * @param {{ email?: string, role?: string } | null | undefined} user
 * @returns {boolean}
 */
export function canUseInvitedPlanner(user) {
  if (!user) return false;
  if (user.role === "admin") return true;
  const email = typeof user.email === "string" ? user.email.trim().toLowerCase() : "";
  return email !== "" && INVITED_PLANNER_EMAILS.includes(email);
}