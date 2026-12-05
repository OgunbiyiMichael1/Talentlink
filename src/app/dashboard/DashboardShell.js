
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import DashboardNav from './DashboardNav'

export default async function DashboardShell({ children }) {
  await connection()

  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('first_name, last_name, role, headline, profile_picture_url')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    redirect('/login')
  }

  let company = null

  if (profile.role === 'employer') {
    const { data } = await supabase
      .from('employer_profiles')
      .select('company_name, company_logo_url')
      .eq('user_id', user.id)
      .maybeSingle()

    company = data
  }

  return (
    <div className="min-h-screen bg-[#FCFCFC] dark:bg-[#022F1F]">
      <DashboardNav profile={profile} company={company}>
        {children}
      </DashboardNav>
    </div>
  )
}
