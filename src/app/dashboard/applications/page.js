
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ApplicationsClient from './ApplicationsClient'
import ApplicationsFilterForm from './ApplicationsFilterForm'

function unwrapProfile(data) {
  return Array.isArray(data) ? data[0] : data
}

async function createDocumentLink(supabase, path) {
  if (!path) return null

  const { data, error } = await supabase.storage
    .from('application-files')
    .createSignedUrl(path, 60 * 60)

  if (error) {
    console.error('Could not create document link:', error.message)
    return null
  }

  return data?.signedUrl || null
}

export default async function ApplicationsPage({ searchParams }) {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) redirect('/login')

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select(
      'id, role, first_name, last_name, profile_picture_url, headline, location'
    )
    .eq('id', user.id)
    .single()

  if (profileError || !profile) redirect('/dashboard')

  const params = await searchParams
  const selectedJob = params?.job || ''

  let applications = []
  let employerJobs = []

  if (profile.role === 'candidate') {
    const { data: applicationRows, error: applicationError } =
      await supabase
        .from('job_applications')
        .select('*')
        .eq('candidate_id', user.id)
        .order('created_at', { ascending: false })

    if (applicationError) {
      console.error('Candidate applications error:', applicationError.message)
    }

    const rows = applicationRows || []
    const jobIds = [...new Set(rows.map((app) => app.job_id))]

    let jobsMap = {}

    if (jobIds.length) {
      const { data: jobs, error } = await supabase
        .from('jobs')
        .select('id, title, employer_id, location, job_type')
        .in('id', jobIds)

      if (error) {
        console.error('Candidate jobs error:', error.message)
      }

      jobsMap = Object.fromEntries(
        (jobs || []).map((job) => [job.id, job])
      )
    }

    const employerIds = [
      ...new Set(
        Object.values(jobsMap)
          .map((job) => job.employer_id)
          .filter(Boolean)
      ),
    ]

    const companyMap = {}

    await Promise.all(
      employerIds.map(async (employerId) => {
        const { data, error } = await supabase.rpc('get_public_profile', {
          target_user_id: employerId,
        })

        if (error) {
          console.error('Company profile lookup error:', error.message)
          return
        }

        companyMap[employerId] = unwrapProfile(data)
      })
    )

    applications = rows.map((application) => {
      const job = jobsMap[application.job_id]
      const company = job ? companyMap[job.employer_id] : null

      return {
        ...application,
        job: job
          ? {
              ...job,
              company_name:
                company?.company_name ||
                company?.first_name ||
                'Company',
            }
          : null,
      }
    })
  } else if (profile.role === 'employer') {
    // Fetch employer jobs once. Reuse them for the filter and applications.
    const { data: jobs, error: jobsError } = await supabase
      .from('jobs')
      .select('id, title, employer_id, location, job_type')
      .eq('employer_id', user.id)
      .order('created_at', { ascending: false })

    if (jobsError) {
      console.error('Employer jobs error:', jobsError.message)
    }

    employerJobs = jobs || []

    const visibleJobs = selectedJob
      ? employerJobs.filter((job) => job.id === selectedJob)
      : employerJobs

    const jobsMap = Object.fromEntries(
      visibleJobs.map((job) => [job.id, job])
    )

    const jobIds = visibleJobs.map((job) => job.id)

    if (jobIds.length) {
      const { data: applicationRows, error: applicationsError } =
        await supabase
          .from('job_applications')
          .select('*')
          .in('job_id', jobIds)
          .order('created_at', { ascending: false })

      if (applicationsError) {
        console.error('Employer applications error:', applicationsError.message)
      }

      const rows = applicationRows || []

      const candidateIds = [
        ...new Set(
          rows.map((application) => application.candidate_id).filter(Boolean)
        ),
      ]

      let candidateProfiles = []

      if (candidateIds.length) {
        const { data, error } = await supabase.rpc('get_public_profiles', {
          profile_ids: candidateIds,
        })

        if (error) {
          console.error('Candidate profiles error:', error.message)
        } else {
          candidateProfiles = Array.isArray(data) ? data : []
        }
      }

      const candidatesMap = Object.fromEntries(
        candidateProfiles.map((candidate) => [candidate.id, candidate])
      )

      applications = await Promise.all(
        rows.map(async (application) => {
          const job = jobsMap[application.job_id]
          const candidate = candidatesMap[application.candidate_id]

          const expectedFolder =
            `${application.candidate_id}/${application.job_id}/`

          let resumeDownloadUrl = null
          let coverLetterDownloadUrl = null

          if (application.resume_url) {
            if (application.resume_url.startsWith(expectedFolder)) {
              resumeDownloadUrl = await createDocumentLink(
                supabase,
                application.resume_url
              )
            } else if (/^https?:\/\//i.test(application.resume_url)) {
              resumeDownloadUrl = application.resume_url
            }
          }

          if (application.cover_letter_file_path?.startsWith(expectedFolder)) {
            coverLetterDownloadUrl = await createDocumentLink(
              supabase,
              application.cover_letter_file_path
            )
          }

          return {
            ...application,
            job: job || null,
            candidate: candidate || null,
            resume_download_url: resumeDownloadUrl,
            cover_letter_download_url: coverLetterDownloadUrl,
          }
        })
      )
    }
  } else {
    redirect('/dashboard')
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {profile.role === 'employer' ? 'Applicants' : 'My Applications'}
          </h1>

          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {profile.role === 'employer'
              ? 'Review candidates who have applied to your jobs.'
              : 'Track the jobs you have applied for.'}
          </p>
        </div>

        {profile.role === 'employer' && (
          <ApplicationsFilterForm
            jobs={employerJobs}
            selectedJob={selectedJob}
          />
        )}

        <ApplicationsClient
          applications={applications}
          role={profile.role}
        />
      </div>
    </main>
  )
}
