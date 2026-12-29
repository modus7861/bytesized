/** The only pages that open without an account. Both apps draw nothing else, and load no study material, until someone is logged in. */
export const LOGIN = "/login", FORGOT = "/forgot-password", RESET = "/reset-password";
export const DOORS: readonly string[] = [LOGIN, "/signup", FORGOT, RESET, "/auth", "/auth/confirm"];
const plain = (at: string) => at.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/";
export const isDoor = (at: string) => DOORS.includes(plain(at));
/** Where someone is sent instead of the page they asked for, or null when they may have it. Whoever came in on a reset link sets a new password before anything else. */
export function turnedTo(at: string, who: { member: boolean; resetting: boolean }): string | null {
  const page = plain(at); if (who.resetting) return page === RESET || page === FORGOT || page === "/auth/confirm" ? null : RESET;
  return who.member || isDoor(page) ? null : LOGIN;
}
