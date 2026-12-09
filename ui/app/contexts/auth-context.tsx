import { useQueryClient } from "@tanstack/react-query"
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"

import api, { SESSION_EXPIRED_EVENT } from "~/lib/api"

export type Role = "seller" | "partner"

type Session = { token: string; role: Role; name: string }

type AuthStatus = "loading" | "authenticated" | "anonymous"

interface AuthContextValue {
  status: AuthStatus
  session: Session | null
  login: (role: Role, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const STORAGE_KEY = "fastship.session"

const AuthContext = createContext<AuthContextValue | null>(null)

function nameFromToken(token: string) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))
    return typeof payload?.user?.name === "string" ? payload.user.name : ""
  } catch {
    return ""
  }
}

function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as Session
    return session.token && (session.role === "seller" || session.role === "partner")
      ? session
      : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [status, setStatus] = useState<AuthStatus>("loading")
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const applySession = useCallback((next: Session | null) => {
    setSession(next)
    setStatus(next ? "authenticated" : "anonymous")
    api.setSecurityData(next?.token ?? null)
    // ? store in localStorage for persistence
    if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    // ? remove from localStorage after logout
    else localStorage.removeItem(STORAGE_KEY)
  }, [])

  // ? check whether user is already login or not
  useEffect(() => {
    applySession(readSession())
  }, [applySession])

  useEffect(() => {
    const onExpired = () => {
      applySession(null)
      queryClient.clear()
      navigate("/login?expired=1")
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
  }, [applySession, navigate, queryClient])

  const login = useCallback(
    async (role: Role, email: string, password: string) => {
      const request = role === "seller" ? api.seller.loginSeller : api.partner.loginDeliveryPartner
      const { data } = await request({ username: email, password })
      applySession({ token: data.access_token, role, name: nameFromToken(data.access_token) })
      queryClient.clear()
    },
    [applySession, queryClient],
  )

  const logout = useCallback(async () => {
    const role = session?.role
    try {
      if (role === "seller") await api.seller.logoutSeller()
      if (role === "partner") await api.partner.logoutDeliveryPartner()
    } catch {
    }
    applySession(null)
    queryClient.clear()
    navigate("/login")
  }, [applySession, navigate, queryClient, session?.role])

  const value = useMemo(
    () => ({ status, session, login, logout }),
    [status, session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>")
  return context
}

export function useSession() {
  const { session } = useAuth()
  if (!session) throw new Error("useSession needs an authenticated session")
  return session
}
