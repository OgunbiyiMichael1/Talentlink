'use client'

import { useState } from 'react'
import LoadingSpinner from '@/app/LoadingSpinner'

export default function ApplicationsFilterForm({ jobs, selectedJob }) {
  const [loading, setLoading] = useState(false)

  return (
    <form
      className="mb-6 flex flex-wrap items-center gap-3"
      method="GET"
      onSubmit={() => setLoading(true)}
    >
      <select
        name="job"
        defaultValue={selectedJob}
        className="w-full max-w-sm rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
      >
        <option value="">All my jobs</option>
        {jobs.map((job) => (
          <option key={job.id} value={job.id}>
            {job.title}
          </option>
        ))}
      </select>

      <button
        type="submit"
        disabled={loading}
        aria-busy={loading}
        className="rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading && <LoadingSpinner className="mr-2 h-4 w-4 align-[-2px]" />}
        {loading ? 'Filtering...' : 'Filter applicants'}
      </button>
    </form>
  )
}
