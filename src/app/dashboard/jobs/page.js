
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import JobStatusButton from './JobStatusButton'

function formatDate(date) {
  if (!date) return 'No deadline'

  return new Date(date).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function StatusBadge({ status }) {
  const styles = {
    open: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    draft: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
    closed: 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300',
  }

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[status] || styles.draft
      }`}
    >
      {status}
    </span>
  )
}

export default async function EmployerJobsPage() {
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

  const { data: jobs, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('employer_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Employer jobs error:', error)
  }

  const jobList = jobs || []

  const jobIds = jobList.map((job) => job.id)

  let applicationCounts = {}

  if (jobIds.length > 0) {
    const { data: applications } = await supabase
      .from('job_applications')
      .select('job_id')
      .in('job_id', jobIds)

    applicationCounts = (applications || []).reduce((counts, application) => {
      counts[application.job_id] = (counts[application.job_id] || 0) + 1
      return counts
    }, {})
  }

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-[#009B77]">
            Employer workspace
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
            Manage your jobs
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">
            Create opportunities and manage your recruitment process.
          </p>
        </div>

        <Link
          href="/dashboard/jobs/new"
          className="rounded-xl bg-[#009B77] px-5 py-3 text-sm font-semibold text-white hover:bg-[#007F62]"
        >
          + Create a job
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-[#009B77]/20 dark:bg-[#014421]">
          <p className="text-sm text-gray-500 dark:text-gray-300">Total jobs</p>
          <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
            {jobList.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-[#009B77]/20 dark:bg-[#014421]">
          <p className="text-sm text-gray-500 dark:text-gray-300">Open jobs</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {jobList.filter((job) => job.status === 'open').length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-[#009B77]/20 dark:bg-[#014421]">
          <p className="text-sm text-gray-500 dark:text-gray-300">Total applications</p>
          <p className="mt-2 text-3xl font-bold text-[#009B77] dark:text-[#65D9B8]">
            {Object.values(applicationCounts).reduce(
              (total, count) => total + count,
              0
            )}
          </p>
        </div>
      </div>

      {jobList.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center dark:border-[#009B77]/20 dark:bg-[#014421]">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            No jobs published yet
          </h2>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">
            Create your first job to start receiving applications.
          </p>

          <Link
            href="/dashboard/jobs/new"
            className="mt-5 inline-block rounded-xl bg-[#009B77] px-5 py-3 text-sm font-semibold text-white hover:bg-[#007F62]"
          >
            Create your first job
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-[#009B77]/20 dark:bg-[#014421]">
          <div className="border-b border-gray-100 px-6 py-5 dark:border-white/10">
            <h2 className="font-bold text-gray-900 dark:text-white">Your job listings</h2>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-white/10">
            {jobList.map((job) => (
              <div
                key={job.id}
                className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-bold text-gray-900 dark:text-white">
                      {job.title}
                    </h3>

                    <StatusBadge status={job.status} />
                  </div>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-500 dark:text-gray-300">
                    <span>{job.location}</span>
                    <span>{job.job_type}</span>
                    <span>
                      {applicationCounts[job.id] || 0} applications
                    </span>
                    <span>Deadline: {formatDate(job.expires_at)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/dashboard/applications?job=${job.id}`}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-white/5"
                  >
                    Applicants
                  </Link>

                  <Link
                    href={`/dashboard/jobs/${job.id}/edit`}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-[#009B77] hover:bg-[#009B77]/10 dark:border-white/10 dark:text-[#65D9B8]"
                  >
                    Edit
                  </Link>

                  <Link
                    href={`/jobs/${job.id}`}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-white/5"
                  >
                    View
                  </Link>

                  <JobStatusButton jobId={job.id} status={job.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
