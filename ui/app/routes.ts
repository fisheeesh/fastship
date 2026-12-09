import { type RouteConfig, index, layout, route } from "@react-router/dev/routes"

export default [
  index("routes/home.tsx"),
  route("track/:id?", "routes/track.tsx"),

  layout("routes/auth/layout.tsx", [
    route("login", "routes/auth/login.tsx"),
    route("signup", "routes/auth/signup.tsx"),
    route("forgot-password", "routes/auth/forgot-password.tsx"),
  ]),

  layout("routes/app/layout.tsx", [
    route("dashboard", "routes/app/dashboard.tsx"),
    route("shipments", "routes/app/shipments.tsx"),
    route("shipments/new", "routes/app/new-shipment.tsx"),
    route("shipments/:id", "routes/app/shipment-detail.tsx"),
    route("scan", "routes/app/scan.tsx"),
    route("account", "routes/app/account.tsx"),
  ]),
] satisfies RouteConfig
