
'use client'

import { useState } from 'react'
import Link from 'next/link'
import LoadingSpinner from '@/app/LoadingSpinner'

export default function JobForm({ job = null, action }) {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const fieldClass =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#009B77] dark:border-white/10 dark:bg-[#06452E] dark:text-white'
  const labelClass = 'mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200'

  async function handleSubmit(event) {
    event.preventDefault()

    if (loading) return

    setLoading(true)
    setError('')

    try {
      const formData = new FormData(event.currentTarget)
      const result = await action(formData)

      if (result?.error) {
        setError(result.error)
        setLoading(false)
      }
    } catch (requestError) {
      console.error('Error saving job:', requestError)
      setError('Could not save this job. Please try again.')
      setLoading(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-[#009B77]/20 dark:bg-[#014421]"
    >
      {job && (
        <input type="hidden" name="job_id" value={job.id} />
      )}

      <div>
        <label className={labelClass}>
          Job title *
        </label>

        <input
          name="title"
          required
          defaultValue={job?.title || ''}
          placeholder="e.g. Frontend Developer"
          className={fieldClass}
        />
      </div>

      <div>
        <label className={labelClass}>
          Job description *
        </label>

        <textarea
          name="description"
          required
          rows={7}
          defaultValue={job?.description || ''}
          placeholder="Describe the role, responsibilities and what the candidate will be doing..."
          className={fieldClass}
        />
      </div>

      <div>
        <label className={labelClass}>
          Requirements
        </label>

        <textarea
          name="requirements"
          rows={6}
          defaultValue={job?.requirements || ''}
          placeholder="List the skills, experience and qualifications required..."
          className={fieldClass}
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className={labelClass}>
            Location *
          </label>

          <input
            name="location"
            required
            defaultValue={job?.location || ''}
            placeholder="e.g. Lagos, Nigeria or Remote"
            className={fieldClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Job type *
          </label>

          <select
            name="job_type"
            required
            defaultValue={job?.job_type || 'Full-time'}
            className={fieldClass}
          >
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Internship">Internship</option>
            <option value="Remote">Remote</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>
            Minimum salary (₦)
          </label>

          <input
            name="salary_min"
            type="number"
            min="0"
            defaultValue={job?.salary_min ?? ''}
            placeholder="e.g. 150000"
            className={fieldClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Maximum salary (₦)
          </label>

          <input
            name="salary_max"
            type="number"
            min="0"
            defaultValue={job?.salary_max ?? ''}
            placeholder="e.g. 250000"
            className={fieldClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Application deadline
          </label>

          <input
            name="expires_at"
            type="date"
            defaultValue={
              job?.expires_at
                ? new Date(job.expires_at).toISOString().slice(0, 10)
                : ''
            }
            className={fieldClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            Publishing status
          </label>

          <select
            name="status"
            defaultValue={job?.status || 'open'}
            className={fieldClass}
          >
            <option value="open">Open</option>
            <option value="draft">Save as draft</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="rounded-xl bg-[#009B77] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#007F62] disabled:opacity-60"
        >
          {loading && <LoadingSpinner className="mr-2 align-[-2px]" />}
          {loading
            ? 'Saving...'
            : job
              ? 'Save changes'
              : 'Create job'}
        </button>

        <Link
          href="/dashboard/jobs"
          className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-white/5"
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}
