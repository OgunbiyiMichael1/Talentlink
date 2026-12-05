
'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function signUp(formData) {
  const firstName = formData.get('first_name')?.trim()
  const lastName = formData.get('last_name')?.trim()
  const email = formData.get('email')?.trim().toLowerCase()
  const password = formData.get('password')
  const role = formData.get('role')

  if (!firstName || !lastName || !email || !password) {
    redirect('/signup?error=Please fill in all fields')
  }

  if (!['candidate', 'employer'].includes(role)) {
    redirect('/signup?error=Invalid account type')
  }

  if (password.length < 8) {
    redirect('/signup?error=Password must be at least 8 characters')
  }

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: firstName,
        last_name: lastName,
        role,
      },
    },
  })

  if (error) {
    redirect(`/signup?error=${encodeURIComponent(error.message)}`)
  }

  if (data.session) {
    redirect('/dashboard')
  }

  redirect('/check-email')
}
