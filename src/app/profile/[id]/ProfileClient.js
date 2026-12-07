
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  sendConnectionRequest,
  respondToConnectionRequest,
  cancelConnectionRequest,
  removeConnection,
} from '@/app/dashboard/actions'
import LoadingSpinner from '@/app/LoadingSpinner'

function getName(profile) {
  return (
    `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim() ||
    'TalentLink Member'
  )
}

function getInitials(profile) {
  return getName(profile)
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function ActionButton({
  children,
  onClick,
  disabled,
  loading = false,
  variant = 'primary',
}) {
  const styles = {
    primary: 'bg-[#009B77] text-white hover:bg-[#007F62]',
    secondary:
      'border border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-white dark:hover:bg-white/10',
    danger:
      'border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-900/20',
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={loading}
      className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]}`}
    >
      {loading && <LoadingSpinner className="mr-2 align-[-2px]" />}
      {children}
    </button>
  )
}

export default function ProfileClient({
  profile,
  currentUserId,
  initialConnection,
}) {
  const router = useRouter()

  const [relationship, setRelationship] = useState(initialConnection)
  const [previousInitialConnection, setPreviousInitialConnection] =
    useState(initialConnection)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  if (initialConnection !== previousInitialConnection) {
    setPreviousInitialConnection(initialConnection)
    setRelationship(initialConnection)
  }

  const isOwnProfile = profile.id === currentUserId

  const isConnected = relationship?.status === 'accepted'

  const canSeeContact = isOwnProfile || isConnected

  const isOutgoing =
    relationship?.status === 'pending' &&
    relationship.sender_id === currentUserId

  const isIncoming =
    relationship?.status === 'pending' &&
    relationship.receiver_id === currentUserId

  async function runAction(action) {
    setBusy(true)
    setMessage('')

    try {
      const result = await action()

      if (!result?.success) {
        setMessage(result?.error || 'Something went wrong.')
        return false
      }

      return true
    } catch (error) {
      console.error(error)
      setMessage('Something went wrong. Please try again.')
      return false
    } finally {
      setBusy(false)
    }
  }

  async function handleConnect() {
    const success = await runAction(
      () => sendConnectionRequest(profile.id)
    )

    if (success) {
      setRelationship({
        sender_id: currentUserId,
        receiver_id: profile.id,
        status: 'pending',
      })
      router.refresh()
    }
  }

  async function handleRespond(response) {
    if (!relationship?.id) return

    const success = await runAction(
      () => respondToConnectionRequest(relationship.id, response)
    )

    if (success) {
      setRelationship(
        response === 'accepted'
          ? { ...relationship, status: 'accepted' }
          : null
      )
      router.refresh()
    }
  }

  async function handleCancel() {
    if (!relationship?.id) return

    const success = await runAction(
      () => cancelConnectionRequest(relationship.id)
    )

    if (success) {
      setRelationship(null)
      router.refresh()
    }
  }

  async function handleRemove() {
    if (!relationship?.id) return

    const confirmed = window.confirm(
      'Are you sure you want to remove this connection?'
    )

    if (!confirmed) return

    const success = await runAction(
      () => removeConnection(relationship.id)
    )

    if (success) {
      setRelationship(null)
      router.refresh()
    }
  }

  return (
    <div className="space-y-6">
      {/* Profile header */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-[#009B77]/20 dark:bg-[#014421]">
        <div className="h-32 bg-gradient-to-r from-[#006B52] to-[#00A982]" />

        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              {profile.profile_picture_url ? (
                <img
                  src={profile.profile_picture_url}
                  alt={getName(profile)}
                  className="h-28 w-28 rounded-full border-4 border-white object-cover dark:border-[#014421]"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-[#009B77]/15 text-3xl font-bold text-[#009B77] dark:border-[#014421]">
                  {getInitials(profile)}
                </div>
              )}
            </div>

            {!isOwnProfile && (
              <div className="flex flex-wrap gap-2 sm:pb-1">
                {isConnected ? (
                  <>
                    <ActionButton disabled variant="secondary">
                      Connected
                    </ActionButton>

                    <ActionButton
                      variant="danger"
                      disabled={busy}
                      loading={busy}
                      onClick={handleRemove}
                    >
                      {busy ? 'Removing...' : 'Remove connection'}
                    </ActionButton>
                  </>
                ) : isOutgoing ? (
                  <>
                    <ActionButton disabled variant="secondary">
                      Request sent
                    </ActionButton>

                    {relationship?.id && (
                      <ActionButton
                        variant="danger"
                        disabled={busy}
                        loading={busy}
                        onClick={handleCancel}
                      >
                        {busy ? 'Cancelling...' : 'Cancel request'}
                      </ActionButton>
                    )}
                  </>
                ) : isIncoming ? (
                  <>
                    <ActionButton
                      disabled={busy}
                      loading={busy}
                      onClick={() => handleRespond('accepted')}
                    >
                      Accept request
                    </ActionButton>

                    <ActionButton
                      variant="danger"
                      disabled={busy}
                      loading={busy}
                      onClick={() => handleRespond('rejected')}
                    >
                      Reject
                    </ActionButton>
                  </>
                ) : (
                  <ActionButton
                    disabled={busy}
                    loading={busy}
                    onClick={handleConnect}
                  >
                    {busy ? 'Sending...' : 'Connect'}
                  </ActionButton>
                )}
              </div>
            )}
          </div>

          <div className="mt-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {getName(profile)}
            </h1>

            {profile.headline && (
              <p className="mt-1 text-gray-600 dark:text-gray-300">
                {profile.headline}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
              <span className="capitalize">{profile.role}</span>
              {profile.location && <span>📍 {profile.location}</span>}
            </div>

            {message && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">
                {message}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Contact information */}
      {canSeeContact && (
        (profile.phone ||
          profile.whatsapp_number ||
          profile.contact_email) && (
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-[#009B77]/20 dark:bg-[#014421]">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Contact information
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Contact details for connecting professionally.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {profile.phone && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Phone number
                  </p>

                  <a
                    href={`tel:${profile.phone}`}
                    className="mt-1 inline-block text-sm font-medium text-[#009B77] hover:underline"
                  >
                    {profile.phone}
                  </a>
                </div>
              )}

              {profile.whatsapp_number && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    WhatsApp
                  </p>

                  <a
                    href={`https://wa.me/${profile.whatsapp_number.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-[#009B77] hover:underline"
                  >
                    {profile.whatsapp_number}
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              )}

              {profile.contact_email && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Email address
                  </p>

                  <a
                    href={`mailto:${profile.contact_email}`}
                    className="mt-1 inline-block text-sm font-medium text-[#009B77] hover:underline"
                  >
                    {profile.contact_email}
                  </a>
                </div>
              )}
            </div>
          </section>
        )
      )}

      {/* Candidate information */}
      {profile.role === 'candidate' && (
        <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-[#009B77]/20 dark:bg-[#014421]">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Professional information
          </h2>

          <div className="mt-5 space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                Experience
              </h3>

              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                {profile.experience_years != null
                  ? `${profile.experience_years} years`
                  : 'Not specified'}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                Education
              </h3>

              <p className="mt-1 whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-300">
                {profile.education || 'Not specified'}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                Skills
              </h3>

              {profile.skills?.length ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {profile.skills.map((skill, index) => (
                    <span
                      key={`${skill}-${index}`}
                      className="rounded-full bg-[#009B77]/10 px-3 py-1.5 text-sm text-[#008465] dark:text-[#65D9B8]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  No skills added yet.
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-4 text-sm">
              {profile.portfolio_url && (
                <a
                  href={profile.portfolio_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#009B77] hover:underline"
                >
                  Portfolio
                </a>
              )}

              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#009B77] hover:underline"
                >
                  LinkedIn
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Employer information */}
      {profile.role === 'employer' && (
        <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-[#009B77]/20 dark:bg-[#014421]">
          <div className="flex items-center gap-4">
            {profile.company_logo_url ? (
              <img
                src={profile.company_logo_url}
                alt={profile.company_name || 'Company logo'}
                className="h-16 w-16 rounded-xl border border-gray-200 object-contain"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#009B77]/10 text-2xl">
                🏢
              </div>
            )}

            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {profile.company_name || 'Company'}
              </h2>

              {profile.industry && (
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
                  {profile.industry}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">
                About the company
              </h3>

              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-600 dark:text-gray-300">
                {profile.company_description ||
                  'No company description added yet.'}
              </p>
            </div>

            {profile.company_size && (
              <div>
                <h3 className="font-semibold text-gray-800 dark:text-gray-100">
                  Company size
                </h3>

                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                  {profile.company_size}
                </p>
              </div>
            )}

            {profile.company_website && (
              <a
                href={profile.company_website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-sm font-medium text-[#009B77] hover:underline"
              >
                Visit company website
              </a>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
