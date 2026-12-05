
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateCompanyProfile } from '@/app/dashboard/actions'
import LoadingSpinner from '@/app/LoadingSpinner'

export default function CompanyEditor({ company, initialLocation }) {
  const router = useRouter()

  const [companyName, setCompanyName] = useState(company?.company_name || '')
  const [description, setDescription] = useState(company?.company_description || '')
  const [website, setWebsite] = useState(company?.company_website || '')
  const [industry, setIndustry] = useState(company?.industry || '')
  const [companySize, setCompanySize] = useState(company?.company_size || '')
  const [location, setLocation] = useState(initialLocation || '')

  const [logo, setLogo] = useState(null)
  const [logoPreview, setLogoPreview] = useState(company?.company_logo_url || '')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const inputClass =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-white/10 dark:bg-[#06452E] dark:text-white'

  const labelClass =
    'mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200'

  function handleLogoChange(event) {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Logo must be smaller than 5MB.')
      return
    }

    setError('')
    setLogo(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setLoading(true)
    setError('')
    setSuccess('')

    const formData = new FormData()

    formData.set('company_name', companyName)
    formData.set('company_description', description)
    formData.set('company_website', website)
    formData.set('industry', industry)
    formData.set('company_size', companySize)
    formData.set('company_location', location)

    if (logo) {
      formData.set('company_logo', logo)
    }

    try {
      const result = await updateCompanyProfile(formData)

      if (result?.error) {
        setError(result.error)
        return
      }

      setSuccess('Company profile updated successfully.')
      router.refresh()
    } catch (err) {
      setError(err.message || 'Could not update company profile.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#03402A]">
        <h2 className="mb-6 text-lg font-semibold text-gray-900 dark:text-white">
          Company identity
        </h2>

        <div className="mb-7 flex flex-wrap items-center gap-5">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-white/5">
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="Company logo"
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="text-xs text-gray-400">No logo</span>
            )}
          </div>

          <div>
            <label className={labelClass}>Company logo</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
              className="max-w-full text-sm text-gray-600 dark:text-gray-300"
            />
            <p className="mt-2 text-xs text-gray-400">
              PNG, JPG or WebP. Maximum 5MB.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className={labelClass}>Company name *</label>
            <input
              className={inputClass}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Enter your company name"
              required
            />
          </div>

          <div>
            <label className={labelClass}>Industry</label>
            <input
              className={inputClass}
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g. Technology, Finance, Healthcare"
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
              <option value="1-10">1–10 employees</option>
              <option value="11-50">11–50 employees</option>
              <option value="51-200">51–200 employees</option>
              <option value="201-500">201–500 employees</option>
              <option value="501-1000">501–1,000 employees</option>
              <option value="1000+">1,000+ employees</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Company location</label>
            <input
              className={inputClass}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Lagos, Nigeria"
            />
          </div>

          <div>
            <label className={labelClass}>Company website</label>
            <input
              type="url"
              className={inputClass}
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://example.com"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#03402A]">
        <h2 className="mb-5 text-lg font-semibold text-gray-900 dark:text-white">
          About the company
        </h2>

        <label className={labelClass}>Company description</label>
        <textarea
          className={inputClass}
          rows={7}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell candidates what your company does, its mission, culture and what makes it a good place to work."
        />
      </section>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
          {success}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="rounded-xl bg-emerald-700 px-7 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
        >
          {loading && <LoadingSpinner className="mr-2 align-[-2px]" />}
          {loading ? 'Saving...' : 'Save company profile'}
        </button>
      </div>
    </form>
  )
}
