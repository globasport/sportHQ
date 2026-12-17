// Server-only: check the admin access cookie inside route handlers / server components.
import { cookies } from "next/headers";
import { ACCESS_COOKIE, verifyAccess } from "./token";

export async function isAdmin() {
  const store = await cookies();
  return verifyAccess(store.get(ACCESS_COOKIE)?.value);
}
