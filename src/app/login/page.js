
import { Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import LoginForm from './LoginForm'
import ThemeToggle from '../ThemeToggle'

async function LoginContent({ searchParams }) {
  const params = await searchParams
  const error = params?.error

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FCFCFC] px-5 py-12 text-[#222222] dark:bg-[#022F1F] dark:text-white">
      <div className="w-full max-w-md">
        <div className="mb-4 flex justify-end">
          <ThemeToggle />
        </div>

        <div className="mb-8 text-center">
          <Link href="/">
            <Image
              src="/images/logo.png"
              alt="TalentLink"
              width={160}
              height={160}
              className="mx-auto h-auto w-40"
              priority
            />
          </Link>

          <h1 className="mt-8 text-3xl font-bold text-gray-900 dark:text-white">
            Welcome back
          </h1>

          <p className="mt-2 text-gray-500 dark:text-gray-300">
            Sign in to continue to TalentLink.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm dark:border-[#009B77]/20 dark:bg-[#014421]">
          {error && (
            <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          <LoginForm />

          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-300">
            Don&apos;t have an account?{' '}
            <Link
              href="/signup"
              className="font-semibold text-[black] hover:underline"
            >
              Create account
            </Link>
          </p>
        </div>

      </div>
    </main>
  )
}

export default function LoginPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading login...</div>}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  )
}
