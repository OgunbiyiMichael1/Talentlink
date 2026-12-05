'use client'

import { useState } from 'react'
import Link from 'next/link'
import LoadingSpinner from '../LoadingSpinner'

export default function JobsSearchForm({ search, location, jobType }) {
  const [loading, setLoading] = useState(false)

  return (
    <form
      action="/jobs"
      method="GET"
      onSubmit={() => setLoading(true)}
      className="grid gap-3 md:grid-cols-2"
    >
      <input
        name="search"
        defaultValue={search}
        placeholder="Job title or keyword"
        className="min-w-0 rounded-xl border border-[#DCE4DF] bg-[#F7F9F8] px-4 py-3 text-sm text-[#17211D] outline-none transition placeholder:text-[#89968F] focus:border-[#009B77] focus:ring-2 focus:ring-[#009B77]/15 dark:border-[#456657] dark:bg-[#061F17] dark:text-white dark:placeholder:text-[#91AA9D] dark:focus:border-[#4DD9B1]"
      />

      <input
        name="location"
        defaultValue={location}
        placeholder="Location"
        className="min-w-0 rounded-xl border border-[#DCE4DF] bg-[#F7F9F8] px-4 py-3 text-sm text-[#17211D] outline-none transition placeholder:text-[#89968F] focus:border-[#009B77] focus:ring-2 focus:ring-[#009B77]/15 dark:border-[#456657] dark:bg-[#061F17] dark:text-white dark:placeholder:text-[#91AA9D] dark:focus:border-[#4DD9B1]"
      />

      <select
        name="job_type"
        defaultValue={jobType}
        className="min-w-0 rounded-xl border border-[#DCE4DF] bg-[#F7F9F8] px-4 py-3 text-sm text-[#17211D] outline-none transition focus:border-[#009B77] dark:border-[#456657] dark:bg-[#061F17] dark:text-white dark:focus:border-[#4DD9B1]"
      >
        <option value="">All job types</option>
        <option value="Full-time">Full-time</option>
        <option value="Part-time">Part-time</option>
        <option value="Contract">Contract</option>
        <option value="Internship">Internship</option>
        <option value="Remote">Remote</option>
      </select>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="flex-1 rounded-xl bg-[#008F6B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#007455] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading && <LoadingSpinner className="mr-2 h-4 w-4 align-[-2px]" />}
          {loading ? 'Searching...' : 'Search jobs'}
        </button>

        {(search || location || jobType) && (
          <Link
            href="/jobs"
            className="rounded-xl border border-[#DCE4DF] px-4 py-3 text-sm font-semibold text-[#53635A] transition hover:bg-[#F1F5F2] dark:border-[#456657] dark:text-[#D0E0D7] dark:hover:bg-[#173D2F]"
          >
            Clear
          </Link>
        )}
      </div>
    </form>
  )
}
