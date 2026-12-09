import { z } from "zod"

import { shortId } from "~/lib/utils"

export const emailField = z
  .string()
  .trim()
  .min(1, "Enter an email address")
  .pipe(z.email("Enter a valid email address"))

export const zipField = z
  .string()
  .trim()
  .min(1, "Enter a zip code")
  .regex(/^\d{3,6}$/, "Use 3 to 6 digits")

export const optionalZipField = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d{3,6}$/.test(value), "Use 3 to 6 digits")

export const newPasswordField = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Use 72 characters or fewer")

export const nameField = z.string().trim().min(1, "Enter a name").max(60, "Keep it under 60 characters")

export const phoneField = z
  .string()
  .trim()
  .max(20, "Keep it under 20 characters")
  .refine((value) => value === "" || /^\+?[\d\s-]{6,20}$/.test(value), "Enter a valid phone number")

export const capacityField = z
  .string()
  .trim()
  .min(1, "Enter how many parcels you can carry")
  .refine((value) => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 1000, "Between 1 and 1000")

export const zipCodesField = z.array(z.number()).min(1, "Add at least one zip code")

export const UUID_PATTERN = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i

export type TrackingRef = { code: string; uuid: string | null }

export function toTrackingRef(value: string): TrackingRef | null {
  const uuid = value.match(UUID_PATTERN)?.[0]?.toLowerCase()
  if (uuid) return { code: shortId(uuid), uuid }
  const code = value.trim().match(/(?:^|[\s/])(?:FS-?)?([0-9a-f]{8})$/i)?.[1]
  return code ? { code: `FS-${code.toUpperCase()}`, uuid: null } : null
}

export const trackingIdField = z
  .string()
  .trim()
  .min(1, "Enter a tracking ID")
  .refine((value) => toTrackingRef(value) !== null, "Tracking IDs look like FS-CF8EA6FC")
