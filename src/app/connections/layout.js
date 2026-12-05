
import { Suspense } from 'react'
import DashboardShell from '../dashboard/DashboardShell'

export default function ConnectionsLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading your network...
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  )
}
