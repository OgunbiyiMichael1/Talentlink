
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { randomUUID } from 'node:crypto'

function clean(value) {
  return typeof value === 'string' ? value.trim() : ''
}

async function getUser() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  return { supabase, user }
}

async function requireRole(supabase, userId, role) {
  const { data, error } = await supabase
    .from('users')
    .select('role')
    .eq('id', userId)
    .single()

  if (error || data?.role !== role) {
    return false
  }

  return true
}

function getJobValues(formData) {
  const title = clean(formData.get('title'))
  const description = clean(formData.get('description'))
  const requirements = clean(formData.get('requirements'))
  const location = clean(formData.get('location'))
  const jobType = clean(formData.get('job_type'))
  const status = clean(formData.get('status')) || 'open'

  const salaryMinValue = clean(formData.get('salary_min'))
  const salaryMaxValue = clean(formData.get('salary_max'))
  const expiresValue = clean(formData.get('expires_at'))

  const salaryMin = salaryMinValue ? Number(salaryMinValue) : null
  const salaryMax = salaryMaxValue ? Number(salaryMaxValue) : null

  if (!title || !description || !location || !jobType) {
    return { error: 'Please complete all required fields.' }
  }

  if (!['open', 'draft', 'closed'].includes(status)) {
    return { error: 'Invalid job status.' }
  }

  if (
    (salaryMin !== null && (!Number.isFinite(salaryMin) || salaryMin < 0)) ||
    (salaryMax !== null && (!Number.isFinite(salaryMax) || salaryMax < 0))
  ) {
    return { error: 'Enter valid salary amounts.' }
  }

  if (
    salaryMin !== null &&
    salaryMax !== null &&
    salaryMax < salaryMin
  ) {
    return { error: 'Maximum salary cannot be lower than minimum salary.' }
  }

  let expiresAt = null

  if (expiresValue) {
    const date = new Date(`${expiresValue}T23:59:59`)

    if (Number.isNaN(date.getTime())) {
      return { error: 'Enter a valid expiry date.' }
    }

    expiresAt = date.toISOString()
  }

  return {
    values: {
      title,
      description,
      requirements: requirements || null,
      location,
      job_type: jobType,
      salary_min: salaryMin,
      salary_max: salaryMax,
      status,
      expires_at: expiresAt,
    },
  }
}

export async function createJob(formData) {
  const { supabase, user } = await getUser()

  if (!(await requireRole(supabase, user.id, 'employer'))) {
    return { error: 'Only employers can create jobs.' }
  }

  const result = getJobValues(formData)

  if (result.error) {
    return { error: result.error }
  }

  const { error } = await supabase
    .from('jobs')
    .insert({
      ...result.values,
      employer_id: user.id,
    })

  if (error) {
    console.error('Create job error:', error)
    return { error: error.message }
  }

  revalidatePath('/jobs')
  revalidatePath('/dashboard/jobs')

  redirect('/dashboard/jobs')
}

export async function updateJob(formData) {
  const { supabase, user } = await getUser()

  if (!(await requireRole(supabase, user.id, 'employer'))) {
    return { error: 'Only employers can edit jobs.' }
  }

  const jobId = clean(formData.get('job_id'))

  if (!jobId) {
    return { error: 'Job ID is missing.' }
  }

  const result = getJobValues(formData)

  if (result.error) {
    return { error: result.error }
  }

  const { data, error } = await supabase
    .from('jobs')
    .update({
      ...result.values,
      updated_at: new Date().toISOString(),
    })
    .eq('id', jobId)
    .eq('employer_id', user.id)
    .select('id')
    .maybeSingle()

  if (error) {
    console.error('Update job error:', error)
    return { error: error.message }
  }

  if (!data) {
    return { error: 'Job not found or you do not own this job.' }
  }

  revalidatePath('/jobs')
  revalidatePath(`/jobs/${jobId}`)
  revalidatePath('/dashboard/jobs')
  revalidatePath(`/dashboard/jobs/${jobId}/edit`)

  redirect('/dashboard/jobs')
}

export async function updateJobStatus(formData) {
  const { supabase, user } = await getUser()

  if (!(await requireRole(supabase, user.id, 'employer'))) {
    return { error: 'Only employers can manage jobs.' }
  }

  const jobId = clean(formData.get('job_id'))
  const status = clean(formData.get('status'))

  if (!jobId || !['open', 'draft', 'closed'].includes(status)) {
    return { error: 'Invalid job update.' }
  }

  const { data, error } = await supabase
    .from('jobs')
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', jobId)
    .eq('employer_id', user.id)
    .select('id')
    .maybeSingle()

  if (error) {
    console.error('Update job status error:', error.message)
    return { error: error.message }
  }

  if (!data) {
    return { error: 'Job not found or you do not own this job.' }
  }

  revalidatePath('/jobs')
  revalidatePath(`/jobs/${jobId}`)
  revalidatePath('/dashboard/jobs')
  revalidatePath('/dashboard/applications')

  return { success: true }
}

export async function applyToJob(formData) {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { error: 'Please log in before applying.' }
  }

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profileError || profile?.role !== 'candidate') {
    return { error: 'Only candidates can apply for jobs.' }
  }

  const jobId = formData.get('job_id')
  const coverLetter = (formData.get('cover_letter') || '').trim()
  const coverLetterFilePath = formData.get('cover_letter_file_path') || null
  const resumeUrl = (formData.get('resume_url') || '').trim() || null

  if (!jobId) {
    return { error: 'Job information is missing.' }
  }

  if (!coverLetter && !coverLetterFilePath) {
    return {
      error: 'Please write a cover letter or upload a cover letter document.',
    }
  }

  if (coverLetter.length > 5000) {
    return { error: 'Your cover letter cannot exceed 5000 characters.' }
  }

  // Only accept uploaded files inside this candidate's job folder.
  const expectedFolder = `${user.id}/${jobId}/`

  if (
    coverLetterFilePath &&
    !coverLetterFilePath.startsWith(expectedFolder)
  ) {
    return { error: 'Invalid cover letter document.' }
  }

  if (resumeUrl) {
    const isOwnUpload = resumeUrl.startsWith(expectedFolder)

    let isExternalUrl = false

    try {
      const parsedUrl = new URL(resumeUrl)
      isExternalUrl =
        parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:'
    } catch {
      isExternalUrl = false
    }

    if (!isOwnUpload && !isExternalUrl) {
      return { error: 'Please provide a valid resume URL or upload.' }
    }
  }

  // Check that the job exists and is accepting applications.
  const { data: job, error: jobError } = await supabase
    .from('jobs')
    .select('id, status, expires_at')
    .eq('id', jobId)
    .single()

  if (jobError || !job) {
    return { error: 'Job not found.' }
  }

  if (job.status !== 'open') {
    return { error: 'This job is no longer accepting applications.' }
  }

  if (job.expires_at && new Date(job.expires_at) < new Date()) {
    return { error: 'The application deadline has passed.' }
  }

  // Prevent duplicate applications.
  const { data: existingApplication, error: duplicateError } =
    await supabase
      .from('job_applications')
      .select('id')
      .eq('job_id', jobId)
      .eq('candidate_id', user.id)
      .maybeSingle()

  if (duplicateError) {
    return { error: 'Could not check your previous applications.' }
  }

  if (existingApplication) {
    return { error: 'You have already applied for this job.' }
  }

  const { error: insertError } = await supabase
    .from('job_applications')
    .insert({
      job_id: jobId,
      candidate_id: user.id,
      cover_letter: coverLetter || null,
      cover_letter_file_path: coverLetterFilePath,
      resume_url: resumeUrl,
      status: 'pending',
    })

  if (insertError) {
    if (insertError.code === '23505') {
      return { error: 'You have already applied for this job.' }
    }

    return { error: insertError.message }
  }

  revalidatePath('/dashboard/applications')
  revalidatePath(`/jobs/${jobId}`)

  return { success: true }
}


export async function updateApplicationStatus(formData) {
  const { supabase, user } = await getUser()

  if (!(await requireRole(supabase, user.id, 'employer'))) {
    return { error: 'Only employers can review applications.' }
  }

  const applicationId = clean(formData.get('application_id'))
  const status = clean(formData.get('status'))

  const allowedStatuses = [
    'pending',
    'reviewing',
    'shortlisted',
    'rejected',
    'accepted',
  ]

  if (!applicationId || !allowedStatuses.includes(status)) {
    return { error: 'Invalid application update.' }
  }

  const { data, error } = await supabase
    .from('job_applications')
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', applicationId)
    .select('id')
    .maybeSingle()

  if (error) {
    return { error: error.message }
  }

  if (!data) {
    return { error: 'Application not found or you cannot update it.' }
  }

  revalidatePath('/dashboard/applications')

  return { success: true }
}


export async function uploadApplicationDocument(formData) {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { error: 'Please log in before uploading documents.' }
  }

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profileError || profile?.role !== 'candidate') {
    return { error: 'Only candidates can upload application documents.' }
  }

  const jobId = formData.get('job_id')
  const file = formData.get('file')
  const folder = formData.get('folder')

  if (!jobId || !file || typeof file.arrayBuffer !== 'function') {
    return { error: 'A valid document and job are required.' }
  }

  if (!['resume', 'cover-letter'].includes(folder)) {
    return { error: 'Invalid document category.' }
  }

  if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
    return { error: 'Documents must be between 1 byte and 5MB.' }
  }

  const extension = file.name.split('.').pop()?.toLowerCase()

  const documentTypes = {
    pdf: {
      mime: 'application/pdf',
      signature: (bytes) =>
        bytes.length >= 5 &&
        bytes[0] === 0x25 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x44 &&
        bytes[3] === 0x46 &&
        bytes[4] === 0x2d,
    },
    doc: {
      mime: 'application/msword',
      signature: (bytes) =>
        bytes.length >= 8 &&
        bytes[0] === 0xd0 &&
        bytes[1] === 0xcf &&
        bytes[2] === 0x11 &&
        bytes[3] === 0xe0 &&
        bytes[4] === 0xa1 &&
        bytes[5] === 0xb1 &&
        bytes[6] === 0x1a &&
        bytes[7] === 0xe1,
    },
    docx: {
      mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      signature: (bytes) =>
        bytes.length >= 4 &&
        bytes[0] === 0x50 &&
        bytes[1] === 0x4b &&
        bytes[2] === 0x03 &&
        bytes[3] === 0x04,
    },
  }

  const documentType = documentTypes[extension]

  if (!documentType) {
    return { error: 'Only PDF, DOC and DOCX documents are accepted.' }
  }

  let fileBuffer

  try {
    fileBuffer = Buffer.from(await file.arrayBuffer())
  } catch {
    return { error: 'Could not read the selected document.' }
  }

  if (!documentType.signature(fileBuffer)) {
    return {
      error: 'The document content does not match its file extension.',
    }
  }

  // Confirm that the job exists and is accepting applications.
  const { data: job, error: jobError } = await supabase
    .from('jobs')
    .select('id, status, expires_at')
    .eq('id', jobId)
    .single()

  if (jobError || !job || job.status !== 'open') {
    return { error: 'This job is not accepting applications.' }
  }

  if (job.expires_at && new Date(job.expires_at) < new Date()) {
    return { error: 'The application deadline has passed.' }
  }

  const filePath =
    `${user.id}/${jobId}/${folder}-${randomUUID()}.${extension}`

  const { error: uploadError } = await supabase.storage
    .from('application-files')
    .upload(filePath, fileBuffer, {
      contentType: documentType.mime,
      upsert: false,
    })

  if (uploadError) {
    return { error: uploadError.message }
  }

  return {
    success: true,
    path: filePath,
  }
}

