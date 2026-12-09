import { isAxiosError } from "axios"

import { Api } from "./client"

export const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8000").replace(/\/$/, "")

export const SESSION_EXPIRED_EVENT = "fastship:session-expired"

const api = new Api<string>({
  baseURL: API_URL,
  securityWorker: (token) =>
    token ? { headers: { Authorization: `Bearer ${token}` } } : {},
})

api.instance.interceptors.response.use(undefined, (error) => {
  if (
    typeof window !== "undefined" &&
    isAxiosError(error) &&
    error.response?.status === 401 &&
    error.config?.headers?.Authorization
  ) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
  }
  return Promise.reject(error)
})

type ValidationIssue = { loc?: (string | number)[]; msg?: string }

function describeIssue(issue: ValidationIssue) {
  const field = issue.loc?.filter((part) => part !== "body" && part !== "query").at(-1)
  const message = (issue.msg ?? "is invalid").replace(/^Value error, /, "")
  return field ? `${String(field).replaceAll("_", " ")}: ${message}` : message
}

export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "Can't reach the FastShip API. Check that the server is running."
    }
    const detail = (error.response.data as { detail?: unknown } | undefined)?.detail
    if (typeof detail === "string") return detail
    if (Array.isArray(detail) && detail.length > 0) return describeIssue(detail[0])
  }
  return fallback
}

export default api
