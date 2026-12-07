
'use client'

import Link from 'next/link'
import PostFeed from '../../dashboard/PostFeed'
import ThemeToggle from '../../ThemeToggle'

export default function CompanyProfileClient({
  company,
  jobs,
  posts,
  currentUserId,
}) {
  const isOwner = currentUserId === company.id

  function formatDate(date) {
    return new Date(date).toLocaleDateString('en', {
      month: 'short',
      year: 'numeric',
    })
  }

  function formatSalary(min, max) {
    if (!min && !max) return null

    const format = (amount) =>
      new Intl.NumberFormat('en', {
        maximumFractionDigits: 0,
      }).format(amount)

    if (min && max) return `₦${format(min)} – ₦${format(max)}`
    if (min) return `From ₦${format(min)}`
    return `Up to ₦${format(max)}`
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-16 dark:bg-[#022F1F]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="text-lg font-bold text-[#222222] transition hover:text-[#009B77] dark:text-white dark:hover:text-[#65D9B8]"
          >
            Talent<span className="text-[#009B77]">Link</span>
          </Link>
          <ThemeToggle />
        </div>

        {/* Company header */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#03402A]">
          <div className="h-36 bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-600 sm:h-48" />

          <div className="px-6 pb-7 sm:px-8">
            <div className="-mt-14 flex flex-wrap items-end justify-between gap-5">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white shadow-md dark:border-[#03402A] dark:bg-[#06452E]">
                {company.company_logo_url ? (
                  <img
                    src={company.company_logo_url}
                    alt={`${company.company_name} logo`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-3xl font-bold text-emerald-700">
                    {company.company_name?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>

              {isOwner && (
                <Link
                  href="/dashboard/company"
                  className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                >
                  Edit company profile
                </Link>
              )}
            </div>

            <div className="mt-5">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                {company.company_name}
              </h1>

              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                Founded/managed by{' '}
                <Link
                  href={`/profile/${company.id}`}
                  className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  {`${company.first_name || ''} ${company.last_name || ''}`.trim() || 'View employer profile'}
                </Link>
              </p>

              {company.headline && (
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  {company.headline}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500 dark:text-gray-400">
                {company.industry && <span>{company.industry}</span>}
                {company.company_location && <span>{company.company_location}</span>}
                {company.company_size && (
                  <span>{company.company_size} employees</span>
                )}
              </div>

              {company.company_website && (
                <a
                  href={company.company_website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  Visit company website
                </a>
              )}

            </div>
          </div>
        </section>

        {/* About */}
        <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#03402A] sm:p-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            About
          </h2>

          <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600 dark:text-gray-300">
            {company.company_description ||
              'This company has not added a description yet.'}
          </p>
        </section>

        {/* Jobs */}
        <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#03402A] sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Open positions
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Opportunities at {company.company_name}
              </p>
            </div>

            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              {jobs.length} jobs
            </span>
          </div>

          {jobs.length > 0 ? (
            <div className="divide-y divide-gray-100 dark:divide-white/10">
              {jobs.map((job) => (
                <article key={job.id} className="py-5 first:pt-0 last:pb-0">
                  <Link
                    href={`/jobs/${job.id}`}
                    className="text-lg font-semibold text-gray-900 hover:text-emerald-700 dark:text-white dark:hover:text-emerald-400"
                  >
                    {job.title}
                  </Link>

                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
                    {job.location && <span>{job.location}</span>}
                    {job.job_type && <span>{job.job_type}</span>}
                    {formatSalary(job.salary_min, job.salary_max) && (
                      <span>
                        {formatSalary(job.salary_min, job.salary_max)}
                      </span>
                    )}
                    <span>Posted {formatDate(job.created_at)}</span>
                  </div>

                  {job.description && (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
                      {job.description}
                    </p>
                  )}

                  <Link
                    href={`/jobs/${job.id}`}
                    className="mt-4 inline-block text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    View job
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-gray-50 px-5 py-10 text-center dark:bg-white/5">
              <p className="font-medium text-gray-700 dark:text-gray-200">
                No open positions right now
              </p>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Check back later for opportunities from this company.
              </p>
            </div>
          )}
        </section>

        {/* Company activity */}
        <section className="mt-7">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Company activity
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Updates and posts from {company.company_name}
            </p>
          </div>

          {posts.length > 0 ? (
            <div className="mx-auto max-w-3xl">
              <PostFeed
                posts={posts}
                currentUserId={currentUserId}
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-gray-200 bg-white px-5 py-12 text-center dark:border-white/10 dark:bg-[#03402A]">
              <p className="font-medium text-gray-700 dark:text-gray-200">
                No company activity yet
              </p>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Company posts will appear here.
              </p>
            </div>
          )}
        </section>

      </div>
    </main>
  )
}
