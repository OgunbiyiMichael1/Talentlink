
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DashboardNav from '../dashboard/DashboardNav'
import JobsSearchForm from './JobsSearchForm'

function formatSalary(min, max) {
  if (min == null && max == null) return 'Salary not specified'

  const format = (amount) =>
    `₦${Number(amount).toLocaleString('en-NG')}`

  if (min != null && max != null) return `${format(min)} - ${format(max)}`
  if (min != null) return `From ${format(min)}`
  return `Up to ${format(max)}`
}

export default async function JobsPage({ searchParams }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('id, role, first_name, last_name, profile_picture_url, headline')
    .eq('id', user.id)
    .maybeSingle()

  if (profileError || !profile) redirect('/dashboard')

  const params = await searchParams
  const search = params?.search?.trim() || ''
  const location = params?.location?.trim() || ''
  const jobType = params?.job_type?.trim() || ''

  let query = supabase
    .from('jobs')
    .select(
      'id, employer_id, title, description, location, job_type, salary_min, salary_max, created_at, expires_at'
    )
    .eq('status', 'open')
    .order('created_at', { ascending: false })

  if (search) query = query.ilike('title', `%${search}%`)
  if (location) query = query.ilike('location', `%${location}%`)
  if (jobType) query = query.eq('job_type', jobType)

  const { data: jobs, error } = await query

  if (error) console.error('Jobs loading error:', error)

  const jobList = jobs || []

  const employerIds = [...new Set(jobList.map((job) => job.employer_id))]

  const employerResults = await Promise.all(
    employerIds.map(async (id) => {
      const { data } = await supabase.rpc('get_public_profile', {
        target_user_id: id,
      })

      const company = Array.isArray(data) ? data[0] : data
      return [id, company || null]
    })
  )

  const employers = Object.fromEntries(employerResults)

  return (
    <DashboardNav profile={profile} company={null}>
      <div className="min-h-full space-y-8 rounded-2xl bg-[#F5F7F6] p-4 dark:bg-[#011F17] sm:p-6">

        {/* Heading */}
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#008F6B] dark:text-[#4DD9B1]">
            TalentLink / Careers
          </p>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#17211D] dark:text-white">
                Find your next opportunity
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-[#66736C] dark:text-[#B5C9C0]">
                Discover opportunities from companies looking for talent.
                Find a role that moves your career forward.
              </p>
            </div>

            <div className="rounded-xl border border-[#DCE5DF] bg-white px-4 py-3 dark:border-[#315849] dark:bg-[#0C3024]">
              <p className="text-xs text-[#718078] dark:text-[#A9C0B5]">
                Available opportunities
              </p>
              <p className="mt-1 text-2xl font-bold text-[#17211D] dark:text-white">
                {jobList.length}
              </p>
            </div>
          </div>
        </header>

        {/* Search panel */}
        <section className="rounded-2xl border border-[#E0E7E2] bg-white p-5 shadow-sm dark:border-[#315849] dark:bg-[#0C3024] sm:p-6">
          <div className="mb-4">
            <h2 className="font-bold text-[#17211D] dark:text-white">
              Search opportunities
            </h2>
            <p className="mt-1 text-xs text-[#718078] dark:text-[#A9C0B5]">
              Filter jobs by title, location or employment type.
            </p>
          </div>

          <JobsSearchForm
            search={search}
            location={location}
            jobType={jobType}
          />
        </section>

        {/* Results */}
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#17211D] dark:text-white">
                Latest opportunities
              </h2>
              <p className="mt-1 text-sm text-[#718078] dark:text-[#A9C0B5]">
                Explore roles currently accepting applications.
              </p>
            </div>

            <span className="rounded-lg border border-[#CBE7DC] bg-[#E8F6EF] px-3 py-2 text-xs font-bold text-[#007653] dark:border-[#36745B] dark:bg-[#174A35] dark:text-[#A4E9CB]">
              {jobList.length} {jobList.length === 1 ? 'job' : 'jobs'} found
            </span>
          </div>

          {jobList.length === 0 ? (
            <div className="rounded-2xl border border-[#E0E7E2] bg-white px-6 py-16 text-center dark:border-[#315849] dark:bg-[#0C3024]">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F6EF] text-2xl dark:bg-[#174A35]">
                🔎
              </div>

              <h3 className="mt-5 font-bold text-[#17211D] dark:text-white">
                No jobs found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#718078] dark:text-[#B5C9C0]">
                We couldn't find opportunities matching your search.
                Try adjusting your filters or check back later.
              </p>

              <Link
                href="/jobs"
                className="mt-5 inline-flex rounded-xl bg-[#008F6B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#007455]"
              >
                View all jobs
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {jobList.map((job) => {
                const company = employers[job.employer_id]

                return (
                  <article
                    key={job.id}
                    className="group flex flex-col rounded-2xl border border-[#E0E7E2] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#009B77]/50 hover:shadow-lg dark:border-[#315849] dark:bg-[#0C3024] dark:hover:border-[#4DD9B1]/60"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="text-lg font-bold leading-snug text-[#17211D] transition group-hover:text-[#008F6B] dark:text-white dark:group-hover:text-[#65D9B8]">
                          <Link href={`/jobs/${job.id}`}>
                            {job.title}
                          </Link>
                        </h3>

                        <div className="mt-2 flex flex-wrap items-center gap-x-1 text-sm">
                          <Link
                            href={`/profile/${job.employer_id}`}
                            className="font-semibold text-[#52635A] transition hover:text-[#008F6B] dark:text-[#D0E0D7] dark:hover:text-[#65D9B8]"
                          >
                            {`${company?.first_name || ''} ${company?.last_name || ''}`.trim() || 'View employer'}
                          </Link>

                          <span className="text-[#89968E]">at</span>

                          <Link
                            href={`/company/${job.employer_id}`}
                            className="font-medium text-[#68776E] transition hover:text-[#008F6B] dark:text-[#B5C9C0] dark:hover:text-[#65D9B8]"
                          >
                            {company?.company_name || 'View company'}
                          </Link>
                        </div>


                      </div>

                      {company?.company_logo_url ? (
                        <img
                          src={company.company_logo_url}
                          alt={company.company_name || 'Company'}
                          className="h-12 w-12 shrink-0 rounded-xl border border-[#E5EBE7] bg-white object-cover dark:border-[#456657]"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F6EF] text-lg font-bold text-[#008F6B] dark:bg-[#174A35] dark:text-[#A4E9CB]">
                          {(company?.company_name || 'C')[0].toUpperCase()}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <span className="rounded-lg bg-[#E8F6EF] px-3 py-1.5 text-xs font-semibold text-[#007653] dark:bg-[#174A35] dark:text-[#A4E9CB]">
                        {job.job_type}
                      </span>

                      <span className="rounded-lg bg-[#F0F3F1] px-3 py-1.5 text-xs font-medium text-[#53635A] dark:bg-[#193F31] dark:text-[#D0E0D7]">
                        {job.location}
                      </span>
                    </div>

                    <p className="mt-4 line-clamp-3 flex-1 text-sm leading-6 text-[#5F6D64] dark:text-[#C1D2C9]">
                      {job.description}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E9EEEB] pt-4 dark:border-[#315849]">
                      <div>
                        <p className="text-xs text-[#829087] dark:text-[#A9C0B5]">
                          Salary
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#17211D] dark:text-white">
                          {formatSalary(job.salary_min, job.salary_max)}
                        </p>
                      </div>

                      <Link
                        href={`/jobs/${job.id}`}
                        className="rounded-xl bg-[#008F6B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#007455]"
                      >
                        View job
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardNav>
  )
}
