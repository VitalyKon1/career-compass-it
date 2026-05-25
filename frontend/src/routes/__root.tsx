import { createRootRouteWithContext, Outlet } from "@tanstack/react-router"
import { AppShell } from "../components/layout/AppShell"

interface RouterContext {
  auth: {
    isAuthenticated: boolean
    isAdmin: boolean
    user: any
  }
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
})
