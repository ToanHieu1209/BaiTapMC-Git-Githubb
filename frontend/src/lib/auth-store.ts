import type { UserSummary } from "./backend-types"
import { toast } from "sonner"

const TOKEN_KEY = "tg_token"
const USER_KEY = "tg_user"

export function getToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(TOKEN_KEY)
}

export function getUser(): UserSummary | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as UserSummary) : null
  } catch {
    return null
  }
}

export function setSession(token: string, user: UserSummary) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  window.dispatchEvent(new Event("auth-change"))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  window.dispatchEvent(new Event("auth-change"))
}

export function logout(message?: string) {
  clearSession()

  if (message) {
    toast.error(message)
  }

  if (window.location.pathname !== "/") {
    window.location.href = "/"
  }
}
