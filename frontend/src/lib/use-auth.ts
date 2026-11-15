import { useState, useEffect } from "react"
import { getToken, getUser } from "./auth-store"
import type { UserSummary } from "./backend-types"

export function useAuth() {
  const [token, setToken] = useState<string | null>(() => getToken())
  const [user, setUser] = useState<UserSummary | null>(() => getUser())

  useEffect(() => {
    const handler = () => {
      setToken(getToken())
      setUser(getUser())
    }
    window.addEventListener("auth-change", handler)
    return () => window.removeEventListener("auth-change", handler)
  }, [])

  return { token, user, isLoggedIn: !!token }
}
