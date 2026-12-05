
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ApplyForm from '@/app/jobs/[id]/ApplyForm'

function formatSalary(min, max) {
  const format = (amount) =>
    `₦${Number(amount).toLocaleString('en-NG')}`

  if (min == null && max == null) return 'Salary not specified'
  if (min != null && max != null) return `${format(min)} - ${format(max)}`
  if (min != null) return `From ${format(min)}`
  return `Up to ${format(max)}`
}

export default async function JobDetailsPage({ params }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: job, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error || !job) notFound()

  const { data: currentUser } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  const isEmployer = currentUser?.role === 'employer'
  const isOwner = job.employer_id === user.id

  if (job.status !== 'open' && !isOwner) {
    notFound()
  }

  const { data: companyData } = await supabase.rpc('get_public_profile', {
    target_user_id: job.employer_id,
  })

  const company = Array.isArray(companyData)
    ? companyData[0]
    : companyData

  let existingApplication = null

  if (currentUser?.role === 'candidate') {
    const { data } = await supabase
      .from('job_applications')
      .select('id, status')
      .eq('job_id', job.id)
      .eq('candidate_id', user.id)
      .maybeSingle()

    existingApplication = data || null
  }

  const isExpired =
    job.expires_at && new Date(job.expires_at) < new Date()

  const canApply =
    currentUser?.role === 'candidate' &&
    job.status === 'open' &&
    !isExpired &&
    !existingApplication

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/jobs"
        className="text-sm font-semibold text-blue-600 hover:text-blue-700"
      >
        ← Back to jobs
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_350px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {job.title}
                </h1>

                <Link
                  href={`/company/${job.employer_id}`}
                  className="mt-2 inline-block font-medium text-gray-500 hover:text-blue-600"
                >
                  {company?.company_name || 'View company'}
                </Link>
              </div>

              {company?.company_logo_url && (
                <img
                  src={company.company_logo_url}
                  alt={company.company_name || 'Company'}
                  className="h-16 w-16 rounded-xl border border-gray-100 object-cover"
                />
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700">
                {job.job_type}
              </span>

              <span className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-600">
                {job.location}
              </span>

              <span className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-600">
                {formatSalary(job.salary_min, job.salary_max)}
              </span>
            </div>

            {isOwner && (
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/dashboard/jobs/${job.id}/edit`}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Edit job
                </Link>

                <Link
                  href="/dashboard/applications"
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  View applicants
                </Link>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              Job description
            </h2>

            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-700">
              {job.description}
            </p>

            {job.requirements && (
              <>
                <h2 className="mt-8 text-xl font-bold text-gray-900">
                  Requirements
                </h2>

                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-700">
                  {job.requirements}
                </p>
              </>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          {canApply && <ApplyForm jobId={job.id} />}

          {existingApplication && (
            <div className="rounded-2xl border border-green-200 bg-green-50 p-6">
              <h3 className="font-bold text-green-800">
                Application submitted
              </h3>

              <p className="mt-2 text-sm text-green-700">
                You have already applied for this position.
              </p>

              <p className="mt-3 text-sm font-semibold capitalize text-green-800">
                Status: {existingApplication.status}
              </p>

              <Link
                href="/dashboard/applications"
                className="mt-4 inline-block text-sm font-semibold text-green-800 underline"
              >
                Track your application
              </Link>
            </div>
          )}

          {currentUser?.role === 'employer' && !isOwner && (
            <div className="rounded-2xl border border-gray-200 bg-white p-6">
              <p className="text-sm text-gray-600">
                Employer accounts cannot apply for jobs.
              </p>
            </div>
          )}

          {currentUser?.role === 'candidate' && isExpired && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
              <p className="font-semibold text-red-700">
                Application deadline passed
              </p>
            </div>
          )}

          {!currentUser?.role && (
            <div className="rounded-2xl border border-gray-200 bg-white p-6">
              <p className="text-sm text-gray-600">
                Complete your TalentLink profile before applying.
              </p>
            </div>
          )}

          {company && (
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-gray-900">
                About the company
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                {company.company_description || 'No company description available.'}
              </p>

              <Link
                href={`/company/${job.employer_id}`}
                className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View company profile →
              </Link>
            </div>
          )}
        </aside>
      </div>
    </main>
  )
}
