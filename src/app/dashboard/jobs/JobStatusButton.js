'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateJobStatus } from '@/app/jobs/actions'
import LoadingSpinner from '@/app/LoadingSpinner'

export default function JobStatusButton({ jobId, status }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleStatusChange() {
    if (loading) return

    setLoading(true)
    setError('')

    const formData = new FormData()
    formData.set('job_id', jobId)
    formData.set('status', status === 'open' ? 'closed' : 'open')

    try {
      const result = await updateJobStatus(formData)

      if (!result?.success) {
        setError(result?.error || 'Could not update this job.')
        return
      }

      router.refresh()
    } catch (requestError) {
      console.error('Error updating job status:', requestError)
      setError('Could not update this job. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleStatusChange}
        disabled={loading}
        aria-busy={loading}
        className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-white/5"
      >
        {loading && <LoadingSpinner className="mr-2 align-[-2px]" />}
        {loading
          ? 'Saving...'
          : status === 'open'
            ? 'Close'
            : 'Publish'}
      </button>
      {error && (
        <p role="alert" className="mt-2 max-w-48 text-xs text-red-600 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  )
}
