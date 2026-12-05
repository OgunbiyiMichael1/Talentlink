
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProfileEditor from '../dashboard/profile/ProfileEditor'

export default async function EditProfilePage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select(`
      id,
      first_name,
      last_name,
      role,
      headline,
      location,
      profile_picture_url
    `)
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return <p className="p-6 text-red-500">Unable to load your profile.</p>
  }

  let roleProfile = null

  if (profile.role === 'candidate') {
    const { data } = await supabase
      .from('candidate_profiles')
      .select(`
        skills,
        experience_years,
        education,
        portfolio_url,
        linkedin_url
      `)
      .eq('user_id', user.id)
      .maybeSingle()

    roleProfile = data
  }

  if (profile.role === 'employer') {
    const { data } = await supabase
      .from('employer_profiles')
      .select(`
        company_name,
        company_description,
        company_website,
        company_logo_url,
        industry,
        company_size
      `)
      .eq('user_id', user.id)
      .maybeSingle()

    roleProfile = data
  }

  return (
    <ProfileEditor
      profile={profile}
      roleProfile={roleProfile}
    />
  )
}
