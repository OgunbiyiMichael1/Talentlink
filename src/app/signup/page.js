
import { Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import SignupForm from './SignupForm'
import ThemeToggle from '../ThemeToggle'

async function SignupContent({ searchParams }) {
  const params = await searchParams
  const error = params?.error

  return (
    <main className="min-h-screen bg-[#FCFCFC] text-[#222222] dark:bg-[#022F1F] dark:text-white">
      <nav className="sticky top-0 z-50 border-b border-gray-200 bg-[#FCFCFC] shadow-sm dark:border-[#014421] dark:bg-[#022F1F]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/images/logo.png"
              alt="TalentLink"
              width={36}
              height={36}
              priority
            />
            <span className="text-xl font-bold">
              Talent<span className="text-[#009B77]">Link</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="font-medium text-gray-600 transition-colors hover:text-[#009B77] dark:text-gray-300"
            >
              Login
            </Link>
          </div>
        </div>
      </nav>

      <div className="grid min-h-[calc(100vh-73px)] md:grid-cols-2">
        <section className="hidden flex-col justify-center bg-gradient-to-br from-[#014421] to-[#009B77] px-12 py-16 text-white md:flex lg:px-20">
          <h1 className="mb-6 text-4xl font-bold leading-tight">
            Join TalentLink Today
          </h1>

          <p className="mb-10 text-lg leading-relaxed text-gray-200">
            Whether you&apos;re looking for your next opportunity or searching
            for exceptional talent, TalentLink is where it all begins.
          </p>

          <ul className="space-y-5 text-gray-200">
            <li>Free to join — no hidden fees</li>
            <li> Apply to jobs with one click</li>
            <li> Track your applications in real time</li>
            <li> Connect with top companies and talent</li>
          </ul>
        </section>

        <section className="flex items-center justify-center px-6 py-16 md:px-12">
          <div className="w-full max-w-md">
            <h2 className="mb-2 text-3xl font-bold">
              Create Account
            </h2>

            <p className="mb-8 text-gray-600 dark:text-gray-300">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-medium text-[#009B77] hover:underline"
              >
                Login here
              </Link>
            </p>

            <SignupForm error={error} />

            <p className="mt-6 text-center text-xs leading-relaxed text-gray-500 dark:text-gray-300">
              By creating an account you agree to our{' '}
              <Link href="/terms" className="text-[#009B77] hover:underline">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="text-[#009B77] hover:underline">
                Privacy Policy
              </Link>.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

export default function SignupPage({ searchParams }) {
  return (
    <Suspense fallback={<div>Loading signup...</div>}>
      <SignupContent searchParams={searchParams} />
    </Suspense>
  )
}
