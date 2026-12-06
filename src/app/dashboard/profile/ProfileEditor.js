
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateProfile } from '@/app/dashboard/actions'
import LoadingSpinner from '@/app/LoadingSpinner'

export default function ProfileEditor({ profile, roleProfile }) {
  const router = useRouter()
  const isEmployer = profile.role === 'employer'

  const [firstName, setFirstName] = useState(profile.first_name || '')
  const [lastName, setLastName] = useState(profile.last_name || '')
  const [headline, setHeadline] = useState(profile.headline || '')
  const [location, setLocation] = useState(profile.location || '')

  // Contact information
  const [contactEmail, setContactEmail] = useState(
    profile.contact_email || ''
  )
  const [phone, setPhone] = useState(profile.phone || '')
  const [whatsappNumber, setWhatsappNumber] = useState(
    profile.whatsapp_number || ''
  )

  const [profilePicture, setProfilePicture] = useState(null)
  const [profilePreview, setProfilePreview] = useState(
    profile.profile_picture_url || ''
  )

  // Candidate information
  const [skills, setSkills] = useState(
    roleProfile?.skills?.join(', ') || ''
  )
  const [experienceYears, setExperienceYears] = useState(
    roleProfile?.experience_years ?? ''
  )
  const [education, setEducation] = useState(roleProfile?.education || '')
  const [portfolioUrl, setPortfolioUrl] = useState(
    roleProfile?.portfolio_url || ''
  )
  const [linkedinUrl, setLinkedinUrl] = useState(
    roleProfile?.linkedin_url || ''
  )

  // Employer information
  const [companyName, setCompanyName] = useState(
    roleProfile?.company_name || ''
  )
  const [companyDescription, setCompanyDescription] = useState(
    roleProfile?.company_description || ''
  )
  const [companyWebsite, setCompanyWebsite] = useState(
    roleProfile?.company_website || ''
  )
  const [industry, setIndustry] = useState(roleProfile?.industry || '')
  const [companySize, setCompanySize] = useState(
    roleProfile?.company_size || ''
  )

  const [companyLogo, setCompanyLogo] = useState(null)
  const [companyLogoPreview, setCompanyLogoPreview] = useState(
    roleProfile?.company_logo_url || ''
  )

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function handleImageChange(event, setter, previewSetter) {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5MB.')
      return
    }

    setError('')
    setter(file)
    previewSetter(URL.createObjectURL(file))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setLoading(true)
    setMessage('')
    setError('')

    const formData = new FormData()

    formData.set('first_name', firstName.trim())
    formData.set('last_name', lastName.trim())
    formData.set('headline', headline.trim())
    formData.set('location', location.trim())

    // Contact information
    formData.set('contact_email', contactEmail.trim())
    formData.set('phone', phone.trim())
    formData.set('whatsapp_number', whatsappNumber.trim())

    if (profilePicture) {
      formData.set('profile_picture', profilePicture)
    }

    if (isEmployer) {
      formData.set('company_name', companyName.trim())
      formData.set('company_description', companyDescription.trim())
      formData.set('company_website', companyWebsite.trim())
      formData.set('industry', industry.trim())
      formData.set('company_size', companySize.trim())

      if (companyLogo) {
        formData.set('company_logo', companyLogo)
      }
    } else {
      formData.set('skills', skills)
      formData.set('experience_years', String(experienceYears))
      formData.set('education', education.trim())
      formData.set('portfolio_url', portfolioUrl.trim())
      formData.set('linkedin_url', linkedinUrl.trim())
    }

    try {
      const result = await updateProfile(formData)

      if (result?.error) {
        setError(result.error)
        return
      }

      setMessage('Your profile has been updated successfully.')
      router.refresh()
    } catch (err) {
      setError(err.message || 'Something went wrong while saving your profile.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-white/10 dark:bg-[#06452E] dark:text-white'

  const labelClass =
    'mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200'

  return (
    <form onSubmit={handleSubmit} className="space-y-8">

      {/* Personal information */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#03402A]">
        <h2 className="mb-6 text-lg font-semibold text-gray-900 dark:text-white">
          Personal information
        </h2>

        <div className="mb-6 flex items-center gap-5">
          <div className="h-20 w-20 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
            {profilePreview ? (
              <img
                src={profilePreview}
                alt="Profile preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-2xl font-semibold text-gray-400">
                {firstName?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
          </div>

          <div>
            <label className={labelClass}>Profile picture</label>
            <input
              type="file"
              accept="image/*"
              onChange={(event) =>
                handleImageChange(
                  event,
                  setProfilePicture,
                  setProfilePreview
                )
              }
              className="text-sm text-gray-600 dark:text-gray-300"
            />
            <p className="mt-1 text-xs text-gray-400">
              Maximum file size: 5MB
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>First name</label>
            <input
              className={inputClass}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Last name</label>
            <input
              className={inputClass}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Professional headline</label>
            <input
              className={inputClass}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Frontend Developer"
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Location</label>
            <input
              className={inputClass}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Lagos, Nigeria"
            />
          </div>
        </div>
      </section>

      {/* Contact information */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#03402A]">
        <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
          Contact information
        </h2>

        <p className="mb-6 text-sm text-gray-500 dark:text-gray-300">
          Your contact details are visible only to you and people you have
          accepted as connections.
        </p>

        <div className="space-y-5">
          <div>
            <label className={labelClass}>Contact email</label>
            <input
              type="email"
              className={inputClass}
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className={labelClass}>Phone number</label>
            <input
              type="tel"
              className={inputClass}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234..."
            />
          </div>

          <div>
            <label className={labelClass}>WhatsApp number</label>
            <input
              type="tel"
              className={inputClass}
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="+234..."
            />
            <p className="mt-1 text-xs text-gray-400">
              Include your country code, for example +234.
            </p>
          </div>
        </div>
      </section>

      {/* Candidate information */}
      {!isEmployer && (
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#03402A]">
          <h2 className="mb-6 text-lg font-semibold text-gray-900 dark:text-white">
            Professional information
          </h2>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>Skills</label>
              <textarea
                className={inputClass}
                rows={3}
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="JavaScript, React, Next.js, SQL"
              />
              <p className="mt-1 text-xs text-gray-400">
                Separate each skill with a comma.
              </p>
            </div>

            <div>
              <label className={labelClass}>Years of experience</label>
              <input
                type="number"
                min="0"
                max="60"
                className={inputClass}
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Education</label>
              <textarea
                className={inputClass}
                rows={3}
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="Your educational background"
              />
            </div>

            <div>
              <label className={labelClass}>Portfolio URL</label>
              <input
                type="url"
                className={inputClass}
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://yourportfolio.com"
              />
            </div>

            <div>
              <label className={labelClass}>LinkedIn URL</label>
              <input
                type="url"
                className={inputClass}
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/yourname"
              />
            </div>
          </div>
        </section>
      )}

      {/* Employer information */}
      {isEmployer && (
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#03402A]">
          <h2 className="mb-6 text-lg font-semibold text-gray-900 dark:text-white">
            Company information
          </h2>

          <div className="mb-6 flex items-center gap-5">
            <div className="h-20 w-20 overflow-hidden rounded-xl bg-gray-100 dark:bg-white/10">
              {companyLogoPreview ? (
                <img
                  src={companyLogoPreview}
                  alt="Company logo preview"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                  No logo
                </div>
              )}
            </div>

            <div>
              <label className={labelClass}>Company logo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(event) =>
                  handleImageChange(
                    event,
                    setCompanyLogo,
                    setCompanyLogoPreview
                  )
                }
                className="text-sm text-gray-600 dark:text-gray-300"
              />
              <p className="mt-1 text-xs text-gray-400">
                Maximum file size: 5MB
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>Company name</label>
              <input
                className={inputClass}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Company description</label>
              <textarea
                className={inputClass}
                rows={5}
                value={companyDescription}
                onChange={(e) => setCompanyDescription(e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Company website</label>
              <input
                type="url"
                className={inputClass}
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
                placeholder="https://company.com"
              />
            </div>

            <div>
              <label className={labelClass}>Industry</label>
              <input
                className={inputClass}
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g. Technology"
              />
            </div>

            <div>
              <label className={labelClass}>Company size</label>
              <select
                className={inputClass}
                value={companySize}
                onChange={(e) => setCompanySize(e.target.value)}
              >
                <option value="">Select company size</option>
                <option value="1-10">1-10 employees</option>
                <option value="11-50">11-50 employees</option>
                <option value="51-200">51-200 employees</option>
                <option value="201-500">201-500 employees</option>
                <option value="501-1000">501-1000 employees</option>
                <option value="1000+">1000+ employees</option>
              </select>
            </div>
          </div>
        </section>
      )}

      {/* Feedback */}
      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
          {message}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-white/20 dark:text-white dark:hover:bg-white/10"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="rounded-xl bg-emerald-700 px-7 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <LoadingSpinner className="mr-2 align-[-2px]" />}
          {loading ? 'Saving...' : 'Save profile'}
        </button>
      </div>
    </form>
  )
}
