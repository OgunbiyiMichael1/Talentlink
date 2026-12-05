
'use client'

import { useState } from 'react'
import { signUp } from './actions'
import { useFormStatus } from 'react-dom'
import LoadingSpinner from '../LoadingSpinner'

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-2 flex w-full items-center justify-center gap-3 rounded-lg bg-[#009B77] py-3 font-semibold text-white transition-colors hover:bg-[#007A5E] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending && <LoadingSpinner className="h-5 w-5" />}

      {pending ? 'Creating Account...' : 'Create Account'}
    </button>
  )
}

export default function SignupForm({ error }) {
  const [role, setRole] = useState('candidate')
  const [showPassword, setShowPassword] = useState(false)

  return (
    <form action={signUp} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400"
        >
          {error}
        </div>
      )}

      <div>
        <label className="mb-3 block text-sm font-medium">
          I am a
        </label>

        <div className="grid grid-cols-2 gap-3">
          {['candidate', 'employer'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRole(item)}
              aria-pressed={role === item}
              className={`rounded-lg border-2 py-3 font-medium capitalize transition-colors ${
                role === item
                  ? 'border-[#009B77] bg-[#009B77]/10 text-[#009B77]'
                  : 'border-gray-200 text-gray-500 hover:border-[#009B77] dark:border-[#014421] dark:text-gray-300'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <input type="hidden" name="role" value={role} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="first_name" className="mb-2 block text-sm font-medium">
            First Name
          </label>
          <input
            id="first_name"
            name="first_name"
            type="text"
            placeholder="John"
            maxLength={100}
            required
            autoComplete="given-name"
            className="signup-input"
          />
        </div>

        <div>
          <label htmlFor="last_name" className="mb-2 block text-sm font-medium">
            Last Name
          </label>
          <input
            id="last_name"
            name="last_name"
            type="text"
            placeholder="Doe"
            maxLength={100}
            required
            autoComplete="family-name"
            className="signup-input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium">
          Email Address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="john@example.com"
          required
          autoComplete="email"
          className="signup-input"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium">
          Password
        </label>

        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Min. 8 characters"
            minLength={8}
            required
            autoComplete="new-password"
            className="signup-input pr-14"
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-4 top-1/2 -translate-y-1/2"
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>
      </div>

        <SubmitButton />
    </form>
  )
}
