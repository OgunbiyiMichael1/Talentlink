
import { Suspense } from 'react'
import DashboardShell from '../dashboard/DashboardShell'

export default function ProfileLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-gray-500">
          Loading profile...
        </div>
      }
    >
      <DashboardShell>
        {children}
      </DashboardShell>
    </Suspense>
  )
}
