
'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function login(formData) {
  const email = formData.get('email')?.trim().toLowerCase()
  const password = formData.get('password')

  if (!email || !password) {
    redirect('/login?error=Please fill in all fields')
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    const message =
      error.message === 'fetch failed'
        ? 'Unable to connect to the sign-in service. Please try again.'
        : error.message

    redirect(`/login?error=${encodeURIComponent(message)}`)
  }

  redirect('/dashboard')
}
