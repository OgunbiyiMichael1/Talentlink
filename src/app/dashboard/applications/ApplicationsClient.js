
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { updateApplicationStatus } from '@/app/jobs/actions'
import LoadingSpinner from '@/app/LoadingSpinner'

const statuses = [
  'pending',
  'reviewing',
  'shortlisted',
  'rejected',
  'accepted',
]

function formatDate(date) {
  if (!date) return 'Date unavailable'

  return new Date(date).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function StatusBadge({ status }) {
  const styles = {
    pending:
      'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    reviewing:
      'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    shortlisted:
      'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    rejected:
      'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    accepted:
      'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[status] || styles.pending
      }`}
    >
      {status || 'pending'}
    </span>
  )
}

function DocumentLink({ href, label }) {
  if (!href) {
    return (
      <span className="text-sm text-gray-400 dark:text-gray-500">
        Not provided or unavailable
      </span>
    )
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center rounded-lg border border-green-200 px-3 py-2 text-sm font-semibold text-green-800 transition hover:bg-green-50 dark:border-green-800 dark:text-green-300 dark:hover:bg-green-900/20"
    >
      {label}
    </a>
  )
}

function ApplicationStatusForm({ application }) {
  const [status, setStatus] = useState(application.status || 'pending')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  async function handleChange(event) {
    const nextStatus = event.target.value

    setStatus(nextStatus)
    setError('')
    setSaved(false)
    setLoading(true)

    const formData = new FormData()
    formData.set('application_id', application.id)
    formData.set('status', nextStatus)

    try {
      const result = await updateApplicationStatus(formData)

      if (result?.error || !result?.success) {
        setStatus(application.status || 'pending')
        setError(result?.error || 'Could not update application status.')
        return
      }

      setSaved(true)
    } catch {
      setStatus(application.status || 'pending')
      setError('Could not update application status. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
        Application status
      </label>

      <select
        value={status}
        onChange={handleChange}
        disabled={loading}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm capitalize text-gray-800 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
      >
        {statuses.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      {loading && (
        <p className="inline-flex items-center gap-2 text-xs text-gray-500">
          <LoadingSpinner className="h-3 w-3" />
          Saving status...
        </p>
      )}

      {saved && (
        <p className="text-xs text-green-600 dark:text-green-400">
          Status updated.
        </p>
      )}

      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}

export default function ApplicationsClient({ applications = [], role }) {
  if (!applications.length) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          {role === 'employer'
            ? 'No applicants yet'
            : 'No applications yet'}
        </h2>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          {role === 'employer'
            ? 'Applications will appear here when candidates apply to your jobs.'
            : 'When you apply for a job, your applications will appear here.'}
        </p>

        <Link
          href={role === 'employer' ? '/dashboard/jobs' : '/jobs'}
          className="mt-5 inline-flex rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
        >
          {role === 'employer' ? 'Manage my jobs' : 'Explore jobs'}
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {applications.map((application) => {
        const job = application.job
        const candidate = application.candidate

        const candidateName = candidate
          ? `${candidate.first_name || ''} ${candidate.last_name || ''}`.trim()
          : 'Candidate'

        return (
          <article
            key={application.id}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {job?.title || 'Job no longer available'}
                </h2>

                {role === 'candidate' ? (
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    {job?.company_name || 'Company'}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    Applicant:{' '}
                    <Link
                      href={`/profile/${application.candidate_id}`}
                      className="font-semibold text-green-700 hover:underline dark:text-green-400"
                    >
                      {candidateName}
                    </Link>
                  </p>
                )}
              </div>

              <div>
                <StatusBadge status={application.status} />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500 dark:text-gray-400">
              {job?.location && <span>{job.location}</span>}
              {job?.job_type && <span>{job.job_type}</span>}
              <span>Applied {formatDate(application.created_at)}</span>
            </div>

            {role === 'employer' && (
              <>
                {candidate?.headline && (
                  <p className="mt-4 text-sm text-gray-700 dark:text-gray-300">
                    {candidate.headline}
                  </p>
                )}

                {application.cover_letter && (
                  <div className="mt-5">
                    <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
                      Written cover letter
                    </h3>

                    <p className="whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                      {application.cover_letter}
                    </p>
                  </div>
                )}

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
                      Resume / CV
                    </h3>
                    <DocumentLink
                      href={application.resume_download_url}
                      label="View / Download CV"
                    />
                  </div>

                  <div>
                    <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
                      Cover letter document
                    </h3>
                    <DocumentLink
                      href={application.cover_letter_download_url}
                      label="View / Download Cover Letter"
                    />
                  </div>
                </div>

                <div className="mt-6 border-t border-gray-100 pt-5 dark:border-gray-800">
                  <ApplicationStatusForm application={application} />
                </div>
              </>
            )}

            {role === 'candidate' && (
              <div className="mt-5 border-t border-gray-100 pt-4 dark:border-gray-800">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Your application is currently{' '}
                  <span className="font-semibold capitalize text-gray-900 dark:text-white">
                    {application.status || 'pending'}
                  </span>
                  .
                </p>
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}
