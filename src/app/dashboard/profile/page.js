
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProfileEditor from './ProfileEditor'

export default async function ProfilePage() {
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
      profile_picture_url,
      contact_email,
      phone,
      whatsapp_number
    `)
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-red-600">
          Could not load your profile. Please try again.
        </p>
      </div>
    )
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
    <div className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-[#022F1F] sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
            Edit your profile
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Manage the information other TalentLink members can see about you.
          </p>
        </div>

        <ProfileEditor
          profile={profile}
          roleProfile={roleProfile}
        />
      </div>
    </div>
  )
}
