
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import CompanyEditor from './CompanyEditor'

export default async function CompanyPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  const { data: account } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (account?.role !== 'employer') {
    redirect('/dashboard')
  }

  const { data: company } = await supabase
    .from('employer_profiles')
    .select(`
      company_name,
      company_description,
      company_website,
      company_logo_url,
      industry,
      company_size,
      company_location
    `)
    .eq('user_id', user.id)
    .maybeSingle()

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-[#022F1F] sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Company profile
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Manage how your company appears to candidates on TalentLink.
          </p>
        </div>

        <CompanyEditor
          company={company}
          initialLocation={company?.company_location || ''}
        />
      </div>
    </div>
  )
}
