export function isAdminAuthenticatedClient(): boolean {
  if (typeof window === "undefined") return false

  try {
    const cookies = document.cookie.split(";")
    const adminSession = cookies.find((cookie) => cookie.trim().startsWith("admin-session="))
    return adminSession?.split("=")[1] === "authenticated"
  } catch {
    return false
  }
}

export function setAdminSession() {
  if (typeof window !== "undefined") {
    document.cookie = "admin-session=authenticated; path=/; max-age=86400" // 24 hours
  }
}

export function clearAdminSession() {
  if (typeof window !== "undefined") {
    document.cookie = "admin-session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
  }
}
