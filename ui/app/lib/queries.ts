import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query"

import type { Role } from "~/contexts/auth-context"

import api from "./api"
import type { ShipmentStatus, SortOrder } from "./client"

export type ShipmentListQuery = {
  page?: number
  page_size?: number
  order?: "asc" | "desc"
  status?: ShipmentStatus | null
}

export const queryKeys = {
  stats: (role: Role) => ["stats", role] as const,
  shipments: (role: Role, query: ShipmentListQuery) => ["shipments", role, query] as const,
  shipment: (id: string) => ["shipment", id] as const,
  profile: (role: Role) => ["profile", role] as const,
}

export function useShipmentStats(role: Role) {
  return useQuery({
    queryKey: queryKeys.stats(role),
    queryFn: async () =>
      (role === "seller"
        ? await api.seller.getSellerShipmentStats()
        : await api.partner.getPartnerShipmentStats()
      ).data,
  })
}

export function useShipments(role: Role, query: ShipmentListQuery) {
  return useQuery({
    queryKey: queryKeys.shipments(role, query),
    queryFn: async () => {
      const params = {
        ...query,
        order: query.order as SortOrder | undefined,
        status: query.status ?? undefined,
      }
      return (
        role === "seller"
          ? await api.seller.getSellerShipments(params)
          : await api.partner.getPartnerShipments(params)
      ).data
    },
    placeholderData: keepPreviousData,
  })
}

export function useShipment(id: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.shipment(id ?? ""),
    queryFn: async () => (await api.shipment.getShipment({ id: id! })).data,
    enabled: Boolean(id),
    retry: false,
  })
}

export function useShipmentByTracking(code: string | null) {
  return useQuery({
    queryKey: ["shipment", "tracking", code ?? ""],
    queryFn: async () => (await api.shipment.getShipmentByTrackingId(code!)).data,
    enabled: Boolean(code),
    retry: false,
  })
}

export function useProfile(role: Role) {
  return useQuery({
    queryKey: queryKeys.profile(role),
    queryFn: async () =>
      role === "seller"
        ? { role, ...(await api.seller.getSellerProfile()).data }
        : { role, ...(await api.partner.getPartnerProfile()).data },
  })
}

export function useRefreshShipments() {
  const queryClient = useQueryClient()
  return (id?: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["shipments"] }),
      queryClient.invalidateQueries({ queryKey: ["stats"] }),
      id ? queryClient.invalidateQueries({ queryKey: queryKeys.shipment(id) }) : null,
    ])
}
