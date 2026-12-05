
'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'
import { login } from './actions'
import LoadingSpinner from '../LoadingSpinner'

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#014421] py-3 font-semibold text-white transition hover:bg-[#009B77] disabled:opacity-60"
    >
      {pending && <LoadingSpinner />}
      {pending ? 'Signing in...' : 'Sign in'}
    </button>
  )
}

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <form action={login} className="space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium">
          Email address
        </label>
        <input
          type="email"
          name="email"
          required
          placeholder="you@example.com"
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-[#222222] outline-none focus:border-[#009B77] dark:border-[#014421] dark:bg-[#022F1F] dark:text-white"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">
          Password
        </label>

        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            required
            placeholder="Enter your password"
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 pr-16 text-[#222222] outline-none focus:border-[#009B77] dark:border-[#014421] dark:bg-[#022F1F] dark:text-white"
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      <SubmitButton />
    </form>
  )
}
