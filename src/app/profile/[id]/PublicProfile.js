
'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  sendConnectionRequest,
  cancelConnectionRequest,
  respondToConnectionRequest,
  removeConnection,
} from '@/app/dashboard/actions'
import LoadingSpinner from '@/app/LoadingSpinner'

function ActionButton({
  children,
  onClick,
  secondary = false,
  disabled = false,
  loading = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={loading}
      className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
        secondary
          ? 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-white/15 dark:bg-transparent dark:text-gray-200 dark:hover:bg-white/5'
          : 'bg-emerald-700 text-white hover:bg-emerald-800'
      }`}
    >
      {loading && <LoadingSpinner className="mr-2 align-[-2px]" />}
      {children}
    </button>
  )
}

export default function PublicProfile({
  profile,
  currentUserId,
  relationship: initialRelationship,
}) {
  const [relationship, setRelationship] = useState(initialRelationship)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const isOwnProfile = currentUserId === profile.id
  const isEmployer = profile.role === 'employer'

  const fullName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim()
  const skills = Array.isArray(profile.skills) ? profile.skills : []

  async function handleConnect() {
    setLoading(true)
    setMessage('')

    try {
      const result = await sendConnectionRequest(profile.id)

      if (result.success) {
        setRelationship({
          id: result.requestId,
          sender_id: currentUserId,
          receiver_id: profile.id,
          status: 'pending',
        })
        setMessage('Connection request sent.')
      } else {
        setMessage(result.error || 'Could not send connection request.')
      }
    } catch (requestError) {
      console.error('Error sending connection request:', requestError)
      setMessage('Could not send connection request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleCancel() {
    if (!relationship?.id) return

    setLoading(true)
    setMessage('')

    try {
      const result = await cancelConnectionRequest(relationship.id)

      if (result.success) {
        setRelationship(null)
        setMessage('Connection request cancelled.')
      } else {
        setMessage(result.error || 'Could not cancel request.')
      }
    } catch (requestError) {
      console.error('Error cancelling connection request:', requestError)
      setMessage('Could not cancel request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRespond(response) {
    if (!relationship?.id) return

    setLoading(true)
    setMessage('')

    try {
      const result = await respondToConnectionRequest(
        relationship.id,
        response
      )

      if (result.success) {
        if (response === 'accepted') {
          setRelationship({ ...relationship, status: 'accepted' })
          setMessage('Connection request accepted.')
        } else {
          setRelationship({ ...relationship, status: 'rejected' })
          setMessage('Connection request declined.')
        }
      } else {
        setMessage(result.error || 'Could not update connection request.')
      }
    } catch (requestError) {
      console.error('Error responding to connection request:', requestError)
      setMessage('Could not update connection request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRemove() {
    if (!relationship?.id) return

    const confirmed = window.confirm(
      'Are you sure you want to remove this connection?'
    )

    if (!confirmed) return

    setLoading(true)
    setMessage('')

    try {
      const result = await removeConnection(relationship.id)

      if (result.success) {
        setRelationship(null)
        setMessage('Connection removed.')
      } else {
        setMessage(result.error || 'Could not remove connection.')
      }
    } catch (requestError) {
      console.error('Error removing connection:', requestError)
      setMessage('Could not remove connection. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#073D2B]">
      <div className="h-36 bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-600 sm:h-48" />

      <div className="px-5 pb-7 sm:px-8">
        <div className="-mt-14 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            {profile.profile_picture_url ? (
              <img
                src={profile.profile_picture_url}
                alt={fullName}
                className="h-28 w-28 rounded-2xl border-4 border-white bg-gray-100 object-cover shadow-md dark:border-[#073D2B] sm:h-32 sm:w-32"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-white bg-emerald-100 text-3xl font-bold text-emerald-800 shadow-md dark:border-[#073D2B] dark:bg-emerald-900 dark:text-emerald-200 sm:h-32 sm:w-32">
                {profile.first_name?.[0]?.toUpperCase() || '?'}
              </div>
            )}

            <div className="pb-1">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                {fullName}
              </h1>
              <p className="mt-1 text-sm capitalize text-emerald-700 dark:text-emerald-300">
                {isEmployer ? 'Employer' : 'Candidate'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 sm:pb-1">
            {isOwnProfile ? (
              <Link
                href="/dashboard/profile"
                className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Edit profile
              </Link>
            ) : (
              <>
                {!relationship || relationship.status === 'rejected' ? (
                  <ActionButton disabled={loading} loading={loading} onClick={handleConnect}>
                    Connect
                  </ActionButton>
                ) : null}

                {relationship?.status === 'pending' &&
                  relationship.sender_id === currentUserId && (
                    <ActionButton
                      disabled={loading}
                      loading={loading}
                      secondary
                      onClick={handleCancel}
                    >
                      Cancel request
                    </ActionButton>
                  )}

                {relationship?.status === 'pending' &&
                  relationship.receiver_id === currentUserId && (
                    <>
                      <ActionButton
                        disabled={loading}
                        loading={loading}
                        onClick={() => handleRespond('accepted')}
                      >
                        Accept request
                      </ActionButton>
                      <ActionButton
                        secondary
                        disabled={loading}
                        loading={loading}
                        onClick={() => handleRespond('rejected')}
                      >
                        Decline
                      </ActionButton>
                    </>
                  )}

                {relationship?.status === 'accepted' && (
                  <>
                    <span className="flex items-center rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                      Connected
                    </span>
                    <ActionButton
                      disabled={loading}
                      loading={loading}
                      secondary
                      onClick={handleRemove}
                    >
                      Remove connection
                    </ActionButton>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {message && (
          <p className="mt-4 text-sm text-emerald-700 dark:text-emerald-300">
            {message}
          </p>
        )}

        {profile.headline && (
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-gray-700 dark:text-gray-200">
            {profile.headline}
          </p>
        )}

        {profile.location && (
          <p className="mt-2 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span>📍</span>
            {profile.location}
          </p>
        )}

        {isEmployer ? (
          <div className="mt-8 border-t border-gray-100 pt-7 dark:border-white/10">
            <div className="flex items-center gap-4">
              {profile.company_logo_url ? (
                <img
                  src={profile.company_logo_url}
                  alt={`${profile.company_name || 'Company'} logo`}
                  className="h-16 w-16 rounded-xl border border-gray-200 bg-white object-contain p-1 dark:border-white/10"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gray-100 text-2xl dark:bg-white/10">
                  🏢
                </div>
              )}

              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {profile.company_name || 'Company'}
                </h2>
                {profile.industry && (
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {profile.industry}
                  </p>
                )}
              </div>
            </div>

            {profile.company_description && (
              <div className="mt-6">
                <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">
                  About the company
                </h3>
                <p className="whitespace-pre-line text-sm leading-7 text-gray-600 dark:text-gray-300">
                  {profile.company_description}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              {profile.company_website && (
                <a
                  href={profile.company_website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-emerald-700 hover:underline dark:text-emerald-300"
                >
                  Company website ↗
                </a>
              )}

              {profile.company_size && (
                <p className="text-gray-600 dark:text-gray-300">
                  Company size: {profile.company_size}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-7 border-t border-gray-100 pt-7 dark:border-white/10">
            {skills.length > 0 && (
              <div>
                <h2 className="mb-3 font-semibold text-gray-900 dark:text-white">
                  Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {profile.experience_years !== null &&
              profile.experience_years !== undefined && (
                <div>
                  <h2 className="mb-2 font-semibold text-gray-900 dark:text-white">
                    Experience
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {profile.experience_years} years
                  </p>
                </div>
              )}

            {profile.education && (
              <div>
                <h2 className="mb-2 font-semibold text-gray-900 dark:text-white">
                  Education
                </h2>
                <p className="whitespace-pre-line text-sm text-gray-600 dark:text-gray-300">
                  {profile.education}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
              {profile.portfolio_url && (
                <a
                  href={profile.portfolio_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-emerald-700 hover:underline dark:text-emerald-300"
                >
                  Portfolio ↗
                </a>
              )}

              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-emerald-700 hover:underline dark:text-emerald-300"
                >
                  LinkedIn ↗
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
