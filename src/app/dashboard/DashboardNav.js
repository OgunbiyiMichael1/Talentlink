
'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'
import Link from 'next/link'
import { logout } from './actions'
import ThemeToggle from '../ThemeToggle'
import LoadingSpinner from '../LoadingSpinner'
import Logo from '@/components/Logo'
import NotificationBell from '@/components/NotificationBell'

function LogoutButton({ className, children }) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`${className} disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {pending && <LoadingSpinner className="mr-2 align-[-2px]" />}
      {pending ? 'Logging out...' : children}
    </button>
  )
}

export default function DashboardNav({ profile, company, children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const isEmployer = profile.role === 'employer'

  const links = isEmployer
    ? [
        { label: 'Feed', href: '/dashboard' },
        { label: 'My Jobs', href: '/dashboard/jobs' },
        { label: 'Applicants', href: '/dashboard/applications' },
        { label: 'Company Profile', href: '/dashboard/company' },
        { label: 'My Profile', href: '/dashboard/profile' },
        { label: 'My Network', href: '/connections' },
      ]
    : [
        { label: 'Feed', href: '/dashboard' },
        { label: 'My Profile', href: '/dashboard/profile' },
        { label: 'Browse Jobs', href: '/jobs' },
        { label: 'My Applications', href: '/dashboard/applications' },
        { label: 'My Network', href: '/connections' },
      ]

  const displayName =
    `${profile.first_name || ''} ${profile.last_name || ''}`.trim() ||
    'TalentLink Member'

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-gray-200 bg-[#FCFCFC] dark:border-[#014421] dark:bg-[#022F1F]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/dashboard" prefetch={false} className="flex shrink-0 items-center gap-2">
            <Logo width={130} height={40} />
          </Link>

          {isEmployer && (
            <span className="hidden text-sm font-medium text-gray-600 dark:text-gray-300 md:block">
              {company?.company_name || 'Employer Account'}
            </span>
          )}

          <div className="flex items-center gap-3">
            <NotificationBell userId={profile.id} />

            <ThemeToggle className="bg-gray-200" />

            <form action={logout}>
              <LogoutButton className="hidden text-sm font-medium text-red-500 hover:text-red-700 md:block">
                Logout
              </LogoutButton>
            </form>

            <button
              type="button"
              onClick={() => setMenuOpen((previous) => !previous)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              className="p-2 text-xl text-gray-700 dark:text-white md:hidden"
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div
            id="mobile-navigation"
            className="border-t border-gray-200 bg-white px-4 py-4 shadow-lg dark:border-[#014421] dark:bg-[#022F1F] md:hidden"
          >
            <nav className="flex flex-col gap-2">
              {links.map((link) => (
                <Link
                  key={`${link.href}-${link.label}`}
                  href={link.href}
                  prefetch={false}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-[#009B77]/10 hover:text-[#009B77] dark:text-white"
                >
                  {link.label}
                </Link>
              ))}

              <Link
                href="/notifications"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-[#009B77]/10 hover:text-[#009B77] dark:text-white"
              >
                Notifications
              </Link>

              <form action={logout}>
                <LogoutButton className="w-full rounded-lg px-3 py-3 text-left text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                  🚪 Logout
                </LogoutButton>
              </form>
            </nav>
          </div>
        )}
      </nav>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-4">
        <aside className="hidden md:col-span-1 md:block">
          <div className="sticky top-24 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-[#009B77]/20 dark:bg-[#014421]">
            <div className="bg-gradient-to-br from-[#014421] to-[#009B77] p-6 text-center text-white">
              {profile.profile_picture_url ? (
                <img
                  src={profile.profile_picture_url}
                  alt={displayName}
                  className="mx-auto mb-3 h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-2xl font-bold">
                  {isEmployer ? '🏢' : profile.first_name?.[0]?.toUpperCase() || '👤'}
                </div>
              )}

              <p className="text-lg font-bold">{displayName}</p>

              <p className="mt-1 text-sm text-gray-200">
                {isEmployer
                  ? company?.company_name || 'Employer'
                  : profile.headline || 'TalentLink Member'}
              </p>

              <Link
                href="/dashboard/profile"
                prefetch={false}
                className="mt-3 inline-block rounded-full border border-white/50 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                Edit profile
              </Link>
            </div>

            <nav className="flex flex-col gap-1 p-4">
              {links.map((link) => (
                <Link
                  key={`${link.href}-${link.label}`}
                  href={link.href}
                  prefetch={false}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-[#009B77]/10 hover:text-[#009B77] dark:text-gray-200"
                >
                  {link.label}
                </Link>
              ))}

              <Link
                href="/notifications"
                prefetch={false}
                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-[#009B77]/10 hover:text-[#009B77] dark:text-gray-200"
              >
                Notifications
              </Link>

              <hr className="my-2 border-gray-200 dark:border-[#009B77]/20" />

              <form action={logout}>
                <LogoutButton className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                  Logout
                </LogoutButton>
              </form>
            </nav>
          </div>
        </aside>

        <main className="min-w-0 md:col-span-3">
          {children}
        </main>
      </div>
    </>
  )
}
