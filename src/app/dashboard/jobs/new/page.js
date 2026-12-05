
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createJob } from '@/app/jobs/actions'
import JobForm from '../JobForm'

export default async function NewJobPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  if (profile?.role !== 'employer') {
    redirect('/jobs')
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-[#009B77]">
          Employer workspace
        </p>

        <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
          Create a job
        </h1>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">
          Provide the details candidates need to understand this opportunity.
        </p>
      </div>

      <JobForm action={createJob} />
    </main>
  )
}
