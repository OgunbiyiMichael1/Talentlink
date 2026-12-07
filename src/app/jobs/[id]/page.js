
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ApplyForm from './ApplyForm'
import JobStatusButton from '@/app/dashboard/jobs/JobStatusButton'

export default async function JobDetailsPage({ params }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('id, role')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) redirect('/login')

  const { data: job, error: jobError } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (jobError || !job) notFound()

  const isOwner = job.employer_id === user.id
  const isCandidate = profile.role === 'candidate'
  const isEmployer = profile.role === 'employer'

  if (job.status === 'draft' && !isOwner) notFound()

  const { data: employerData, error: employerError } = await supabase.rpc(
    'get_public_profile',
    { target_user_id: job.employer_id }
  )

  if (employerError) {
    console.error('Employer profile lookup error:', employerError)
  }

  const company = Array.isArray(employerData)
    ? employerData[0]
    : employerData

  const salary =
    job.salary_min || job.salary_max
      ? `${job.salary_min ? Number(job.salary_min).toLocaleString() : 'Negotiable'} – ${job.salary_max
        ? Number(job.salary_max).toLocaleString()
        : 'Negotiable'
      }`
      : 'Not specified'

  return (
    <main className="min-h-screen bg-[#F5F7F6] px-4 py-10 dark:bg-[#011F17]">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/jobs"
          className="mb-6 inline-flex text-sm font-semibold text-green-700 hover:text-green-900 dark:text-green-400"
        >
          ← Back to jobs
        </Link>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-[#315849] dark:bg-[#0C3024] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                {job.title}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-x-2 text-sm">
                <Link
                  href={`/profile/${job.employer_id}`}
                  className="font-semibold text-gray-700 hover:text-green-700 dark:text-gray-200 dark:hover:text-green-400"
                >
                  {`${company?.first_name || ''} ${company?.last_name || ''}`.trim() || 'View employer'}
                </Link>

                <span className="text-gray-400">at</span>

                <Link
                  href={`/company/${job.employer_id}`}
                  className="font-medium text-green-700 hover:underline dark:text-green-400"
                >
                  {company?.company_name || 'View company'}
                </Link>
              </div>


            </div>

            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${job.status === 'open'
                ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                : job.status === 'closed'
                  ? 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200'
                  : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300'
              }`}>
              {job.status}
            </span>
          </div>

          <div className="mt-7 grid gap-4 border-y border-gray-100 py-6 dark:border-[#315849] sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-[#B5C9C0]">
                Location
              </p>
              <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                {job.location || 'Not specified'}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-[#B5C9C0]">
                Employment type
              </p>
              <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                {job.job_type || 'Not specified'}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-[#B5C9C0]">
                Salary range
              </p>
              <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                {salary}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-[#B5C9C0]">
                Posted
              </p>
              <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                {job.created_at
                  ? new Date(job.created_at).toLocaleDateString()
                  : 'Not available'}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Job description
            </h2>
            <div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-700 dark:text-[#D2E1D9]">
              {job.description || 'No description provided.'}
            </div>
          </div>

          {job.requirements && (
            <div className="mt-8">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Requirements
              </h2>
              <div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-700 dark:text-[#D2E1D9]">
                {job.requirements}
              </div>
            </div>
          )}

          {job.expires_at && (
            <p className="mt-8 text-sm text-gray-500 dark:text-[#B5C9C0]">
              Application deadline: {new Date(job.expires_at).toLocaleDateString()}
            </p>
          )}
        </section>

        {isOwner && isEmployer && (
          <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 dark:border-[#315849] dark:bg-[#0C3024]">
            <h2 className="font-bold text-gray-900 dark:text-white">
              Manage this job
            </h2>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href={`/dashboard/jobs/${job.id}/edit`}
                className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
              >
                Edit job
              </Link>

              <Link
                href={`/dashboard/applications?job=${job.id}`}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-[#527363] dark:text-white dark:hover:bg-white/5"
              >
                View applicants
              </Link>

              <JobStatusButton jobId={job.id} status={job.status} />
            </div>
          </section>
        )}

        {isCandidate && job.status === 'open' && (
          <div className="mt-6">
            <ApplyForm jobId={job.id} />
          </div>
        )}

        {isCandidate && job.status === 'closed' && (
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-600 dark:border-[#315849] dark:bg-[#0C3024] dark:text-[#B5C9C0]">
            This job is closed and is no longer accepting applications.
          </div>
        )}

        {isEmployer && !isOwner && (
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-600 dark:border-[#315849] dark:bg-[#0C3024] dark:text-[#B5C9C0]">
            You are viewing this job as an employer.
          </div>
        )}
      </div>
    </main>
  )
}
