import { cookies } from "next/headers"

export function isAdminAuthenticated(): boolean {
  try {
    const cookieStore = cookies()
    const adminSession = cookieStore.get("admin-session")
    return adminSession?.value === "authenticated"
  } catch {
    return false
  }
}
