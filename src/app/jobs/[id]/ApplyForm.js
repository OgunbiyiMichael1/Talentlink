
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { applyToJob, uploadApplicationDocument } from '../actions'
import LoadingSpinner from '../../LoadingSpinner'

const MAX_FILE_SIZE = 5 * 1024 * 1024

function validateDocument(file) {
  if (!file) return null

  const extension = file.name.split('.').pop()?.toLowerCase()

  if (!['pdf', 'doc', 'docx'].includes(extension)) {
    return 'Only PDF, DOC and DOCX documents are accepted.'
  }

  if (file.size > MAX_FILE_SIZE) {
    return 'Each document must be 5MB or smaller.'
  }

  if (file.size === 0) {
    return 'The selected document is empty.'
  }

  return null
}

export default function ApplyForm({ jobId }) {
  const router = useRouter()

  const [coverLetter, setCoverLetter] = useState('')
  const [resumeFile, setResumeFile] = useState(null)
  const [coverLetterFile, setCoverLetterFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function uploadDocument(file, folder) {
    if (!file) return null

    const formData = new FormData()
    formData.set('job_id', jobId)
    formData.set('folder', folder)
    formData.set('file', file)

    const result = await uploadApplicationDocument(formData)

    if (result?.error) {
      throw new Error(result.error)
    }

    if (!result?.success || !result.path) {
      throw new Error('Document upload failed.')
    }

    return result.path
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!coverLetter.trim() && !coverLetterFile) {
      setError('Write a cover letter or upload a cover letter document.')
      return
    }

    if (coverLetter.length > 5000) {
      setError('Your cover letter cannot exceed 5000 characters.')
      return
    }

    const resumeError = validateDocument(resumeFile)
    const coverLetterError = validateDocument(coverLetterFile)

    if (resumeError || coverLetterError) {
      setError(resumeError || coverLetterError)
      return
    }

    setLoading(true)

    try {
      const resumePath = await uploadDocument(resumeFile, 'resume')
      const coverLetterPath = await uploadDocument(
        coverLetterFile,
        'cover-letter'
      )

      const formData = new FormData()
      formData.set('job_id', jobId)
      formData.set('cover_letter', coverLetter.trim())
      formData.set('resume_url', resumePath || '')
      formData.set('cover_letter_file_path', coverLetterPath || '')

      const result = await applyToJob(formData)

      if (result?.error) {
        throw new Error(result.error)
      }

      if (!result?.success) {
        throw new Error('Could not submit your application.')
      }

      router.push('/dashboard/applications')
      router.refresh()
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'block w-full text-sm text-gray-600 dark:text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-green-100 file:px-4 file:py-2 file:font-semibold file:text-green-800 hover:file:bg-green-200 dark:file:bg-green-900/40 dark:file:text-green-300'

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label
          htmlFor="coverLetter"
          className="mb-2 block text-sm font-semibold text-gray-800 dark:text-gray-100"
        >
          Cover Letter
        </label>

        <textarea
          id="coverLetter"
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          rows={6}
          maxLength={5000}
          placeholder="Explain why you are a good fit for this role..."
          className="w-full rounded-xl border border-gray-300 bg-white p-4 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-green-900"
        />

        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Maximum 5000 characters. You can also upload a cover letter document.
        </p>
      </div>

      <div>
        <label
          htmlFor="coverLetterFile"
          className="mb-2 block text-sm font-semibold text-gray-800 dark:text-gray-100"
        >
          Cover Letter Document (Optional)
        </label>

        <input
          id="coverLetterFile"
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={(e) => {
            setCoverLetterFile(e.target.files?.[0] || null)
            setError('')
          }}
          className={inputClass}
        />

        {coverLetterFile && (
          <p className="mt-2 text-sm text-green-700 dark:text-green-400">
            Selected: {coverLetterFile.name}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="resumeFile"
          className="mb-2 block text-sm font-semibold text-gray-800 dark:text-gray-100"
        >
          Resume / CV (Optional)
        </label>

        <input
          id="resumeFile"
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={(e) => {
            setResumeFile(e.target.files?.[0] || null)
            setError('')
          }}
          className={inputClass}
        />

        {resumeFile && (
          <p className="mt-2 text-sm text-green-700 dark:text-green-400">
            Selected: {resumeFile.name}
          </p>
        )}
      </div>

      <p className="text-xs text-gray-500 dark:text-gray-400">
        Accepted formats: PDF, DOC and DOCX. Maximum 5MB per document.
      </p>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        aria-busy={loading}
        className="w-full rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading && <LoadingSpinner className="mr-2 align-[-2px]" />}
        {loading ? 'Submitting application...' : 'Submit Application'}
      </button>
    </form>
  )
}
