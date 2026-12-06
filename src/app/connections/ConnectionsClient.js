
'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  sendConnectionRequest,
  respondToConnectionRequest,
  cancelConnectionRequest,
  removeConnection,
  searchPublicProfiles,
} from '../dashboard/actions'
import Link from 'next/link'
import LoadingSpinner from '../LoadingSpinner'

const tabs = [
  { id: 'discover', label: 'Discover' },
  { id: 'received', label: 'Received' },
  { id: 'sent', label: 'Sent' },
  { id: 'network', label: 'My Network' },
]

function getName(profile) {
  if (!profile) return 'TalentLink Member'

  return (
    `${profile.first_name || ''} ${profile.last_name || ''}`.trim() ||
    'TalentLink Member'
  )
}

function Avatar({ profile }) {
  const name = getName(profile)

  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  if (profile?.profile_picture_url) {
    return (
      <img
        src={profile.profile_picture_url}
        alt={name}
        className="h-14 w-14 rounded-full object-cover"
      />
    )
  }

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#009B77]/15 text-lg font-bold text-[#009B77]">
      {initials || '?'}
    </div>
  )
}

function PersonCard({ profile, children }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-[#009B77]/20 dark:bg-[#014421] sm:flex-row sm:items-center">
      {profile?.id ? (
        <Link
          href={profile.role === 'employer'
      ? `/company/${profile.id}`
      : `/profile/${profile.id}`}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-lg transition hover:opacity-80"
        >
          <Avatar profile={profile} />

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-gray-900 dark:text-white">
              {getName(profile)}
            </h3>

            <p className="text-sm capitalize text-[#009B77]">
              {profile?.role || 'Member'}
            </p>

            <p className="mt-1 line-clamp-2 text-sm text-gray-500 dark:text-gray-300">
              {profile?.headline || 'TalentLink member'}
            </p>

            {profile?.location && (
              <p className="mt-1 text-xs text-gray-400 dark:text-gray-400">
                📍 {profile.location}
              </p>
            )}
          </div>
        </Link>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar profile={profile} />

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-gray-900 dark:text-white">
              {getName(profile)}
            </h3>

            <p className="text-sm capitalize text-[#009B77]">
              {profile?.role || 'Member'}
            </p>

            <p className="mt-1 line-clamp-2 text-sm text-gray-500 dark:text-gray-300">
              {profile?.headline || 'TalentLink member'}
            </p>
          </div>
        </div>
      )}

      <div className="flex shrink-0 flex-wrap gap-2">
        {children}
      </div>
    </div>
  )
}

function ActionButton({
  children,
  onClick,
  disabled,
  variant = 'primary',
  loading = false,
}) {
  const styles = {
    primary: 'bg-[#009B77] text-white hover:bg-[#007F62]',
    secondary:
      'border border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-500 dark:text-white dark:hover:bg-white/10',
    danger:
      'border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-900/20',
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={loading}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]}`}
    >
      {loading && <LoadingSpinner className="mr-2 align-[-2px]" />}
      {children}
    </button>
  )
}

function EmptyState({ title, description }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 px-5 py-12 text-center dark:border-[#009B77]/30">
      <div className="text-3xl">🤝</div>

      <h3 className="mt-3 font-semibold text-gray-900 dark:text-white">
        {title}
      </h3>

      <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
        {description}
      </p>
    </div>
  )
}

export default function ConnectionsClient({
  currentUserId,
  currentProfile,
  initialConnections,
}) {
  const router = useRouter()

  const [activeTab, setActiveTab] = useState('discover')
  const [connections, setConnections] = useState(initialConnections)
  const [previousInitialConnections, setPreviousInitialConnections] =
    useState(initialConnections)
  const [busyKey, setBusyKey] = useState('')
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [hasSearched, setHasSearched] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [message, setMessage] = useState('')

  if (initialConnections !== previousInitialConnections) {
    setPreviousInitialConnections(initialConnections)
    setConnections(initialConnections)
  }

  const incoming = useMemo(
    () =>
      connections.filter(
        (item) =>
          item.receiver_id === currentUserId &&
          item.status === 'pending'
      ),
    [connections, currentUserId]
  )

  const outgoing = useMemo(
    () =>
      connections.filter(
        (item) =>
          item.sender_id === currentUserId &&
          item.status === 'pending'
      ),
    [connections, currentUserId]
  )

  const accepted = useMemo(
    () => connections.filter((item) => item.status === 'accepted'),
    [connections]
  )

  function getRelationship(personId) {
    return connections.find(
      (item) =>
        (item.sender_id === currentUserId &&
          item.receiver_id === personId) ||
        (item.receiver_id === currentUserId &&
          item.sender_id === personId)
    )
  }

  async function runAction(key, action) {
    setBusyKey(key)
    setMessage('')

    try {
      const result = await action()

      if (!result?.success) {
        setMessage(
          result?.error || 'Something went wrong. Please try again.'
        )
        return false
      }

      return true
    } catch (error) {
      console.error(error)
      setMessage('Something went wrong. Please try again.')
      return false
    } finally {
      setBusyKey('')
    }
  }

  async function handleSearch(event) {
    event.preventDefault()

    const term = search.trim()

    if (term.length < 2) {
      setMessage('Enter at least 2 characters to search.')
      setSearchResults([])
      setHasSearched(false)
      return
    }

    setSearchLoading(true)
    setMessage('')
    setHasSearched(false)

    try {
      const result = await searchPublicProfiles(term)

      if (!result.success) {
        setMessage(result.error)
        setSearchResults([])
        return
      }

      setSearchResults(result.people || [])
      setHasSearched(true)
    } catch (error) {
      console.error('Search error:', error)
      setMessage('Something went wrong while searching.')
      setSearchResults([])
    } finally {
      setSearchLoading(false)
    }
  }

  async function handleSendRequest(person) {
    const success = await runAction(
      `send-${person.id}`,
      () => sendConnectionRequest(person.id)
    )

    if (success) {
      router.refresh()
    }
  }

  async function handleResponse(request, response) {
    const success = await runAction(
      `${response}-${request.id}`,
      () => respondToConnectionRequest(request.id, response)
    )

    if (!success) return

    setConnections((previous) =>
      previous.map((item) =>
        item.id === request.id
          ? { ...item, status: response }
          : item
      )
    )

    router.refresh()
  }

  async function handleCancel(request) {
    const success = await runAction(
      `cancel-${request.id}`,
      () => cancelConnectionRequest(request.id)
    )

    if (!success) return

    setConnections((previous) =>
      previous.filter((item) => item.id !== request.id)
    )

    router.refresh()
  }

  async function handleRemove(connection) {
    const success = await runAction(
      `remove-${connection.id}`,
      () => removeConnection(connection.id)
    )

    if (!success) return

    setConnections((previous) =>
      previous.filter((item) => item.id !== connection.id)
    )

    router.refresh()
  }

  function getOtherPerson(connection) {
    return connection.sender_id === currentUserId
      ? connection.receiver
      : connection.sender
  }

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Your professional community
        </p>

        <h1 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
          My Network
        </h1>

        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Connect with professionals, build relationships and grow your
          network.
        </p>
      </section>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-[#009B77]/20 dark:bg-[#014421]">
          <p className="text-sm text-gray-500 dark:text-gray-300">
            Connections
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
            {accepted.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-[#009B77]/20 dark:bg-[#014421]">
          <p className="text-sm text-gray-500 dark:text-gray-300">
            Received
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
            {incoming.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-[#009B77]/20 dark:bg-[#014421]">
          <p className="text-sm text-gray-500 dark:text-gray-300">
            Sent
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
            {outgoing.length}
          </p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-gray-200 dark:border-[#009B77]/20">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id)
              setMessage('')
            }}
            className={`shrink-0 border-b-2 px-3 py-3 text-sm font-medium transition ${
              activeTab === tab.id
                ? 'border-[#009B77] text-[#009B77]'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white'
            }`}
          >
            {tab.label}

            {tab.id === 'received' && incoming.length > 0 && (
              <span className="ml-2 rounded-full bg-[#009B77]/15 px-2 py-0.5 text-xs text-[#009B77]">
                {incoming.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {message && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
          {message}
        </div>
      )}

      {activeTab === 'discover' && (
        <section className="space-y-4">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Discover professionals
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
              Search for people by name, role, headline or location.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setHasSearched(false)
                setSearchResults([])
                setMessage('')
              }}
              placeholder="Search by name, skills, role, company, or location..."
              className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#009B77] dark:border-[#009B77]/30 dark:bg-[#014421] dark:text-white"
            />

            <button
              type="submit"
              disabled={searchLoading || search.trim().length < 2}
              aria-busy={searchLoading}
              className="rounded-lg bg-[#009B77] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#007F62] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {searchLoading && <LoadingSpinner className="mr-2 align-[-2px]" />}
              {searchLoading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {!hasSearched ? (
            <EmptyState
              title="Find your next connection"
              description="Enter at least 2 characters and search to discover professionals."
            />
          ) : searchResults.length === 0 ? (
            <EmptyState
              title="No people found"
              description="We couldn't find anyone matching your search."
            />
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-500 dark:text-gray-300">
                Found {searchResults.length} matching profiles
              </p>

              {searchResults.map((person) => {
                const relationship = getRelationship(person.id)

                const isConnected =
                  relationship?.status === 'accepted'

                const isOutgoing =
                  relationship?.status === 'pending' &&
                  relationship.sender_id === currentUserId

                const isIncoming =
                  relationship?.status === 'pending' &&
                  relationship.receiver_id === currentUserId

                return (
                  <PersonCard key={person.id} profile={person}>
                    {isConnected ? (
                      <ActionButton disabled variant="secondary">
                        Connected
                      </ActionButton>
                    ) : isOutgoing ? (
                      <ActionButton disabled variant="secondary">
                        Request sent
                      </ActionButton>
                    ) : isIncoming ? (
                      <ActionButton
                        variant="secondary"
                        onClick={() => setActiveTab('received')}
                      >
                        Respond to request
                      </ActionButton>
                    ) : (
                      <ActionButton
                        disabled={busyKey === `send-${person.id}`}
                        loading={busyKey === `send-${person.id}`}
                        onClick={() => handleSendRequest(person)}
                      >
                        {busyKey === `send-${person.id}`
                          ? 'Sending...'
                          : 'Connect'}
                      </ActionButton>
                    )}
                  </PersonCard>
                )
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === 'received' && (
        <section className="space-y-3">
          {incoming.length === 0 ? (
            <EmptyState
              title="No pending requests"
              description="When someone sends you a connection request, it will appear here."
            />
          ) : (
            incoming.map((request) => (
              <PersonCard
                key={request.id}
                profile={request.sender}
              >
                <ActionButton
                  disabled={busyKey === `accepted-${request.id}`}
                  loading={busyKey === `accepted-${request.id}`}
                  onClick={() => handleResponse(request, 'accepted')}
                >
                  {busyKey === `accepted-${request.id}`
                    ? 'Accepting...'
                    : 'Accept'}
                </ActionButton>

                <ActionButton
                  variant="danger"
                  disabled={busyKey === `rejected-${request.id}`}
                  loading={busyKey === `rejected-${request.id}`}
                  onClick={() => handleResponse(request, 'rejected')}
                >
                  {busyKey === `rejected-${request.id}`
                    ? 'Rejecting...'
                    : 'Reject'}
                </ActionButton>
              </PersonCard>
            ))
          )}
        </section>
      )}

      {activeTab === 'sent' && (
        <section className="space-y-3">
          {outgoing.length === 0 ? (
            <EmptyState
              title="No pending requests"
              description="Connection requests you send will appear here."
            />
          ) : (
            outgoing.map((request) => (
              <PersonCard
                key={request.id}
                profile={request.receiver}
              >
                <ActionButton disabled variant="secondary">
                  Pending
                </ActionButton>

                <ActionButton
                  variant="danger"
                  disabled={busyKey === `cancel-${request.id}`}
                  loading={busyKey === `cancel-${request.id}`}
                  onClick={() => handleCancel(request)}
                >
                  {busyKey === `cancel-${request.id}`
                    ? 'Cancelling...'
                    : 'Cancel'}
                </ActionButton>
              </PersonCard>
            ))
          )}
        </section>
      )}

      {activeTab === 'network' && (
        <section className="space-y-3">
          {accepted.length === 0 ? (
            <EmptyState
              title="Your network is empty"
              description="Discover professionals and connect with them to build your network."
            />
          ) : (
            accepted.map((connection) => (
              <PersonCard
                key={connection.id}
                profile={getOtherPerson(connection)}
              >
                <ActionButton disabled variant="secondary">
                  Connected
                </ActionButton>

                <ActionButton
                  variant="danger"
                  disabled={busyKey === `remove-${connection.id}`}
                  loading={busyKey === `remove-${connection.id}`}
                  onClick={() => handleRemove(connection)}
                >
                  {busyKey === `remove-${connection.id}`
                    ? 'Removing...'
                    : 'Remove'}
                </ActionButton>
              </PersonCard>
            ))
          )}
        </section>
      )}
    </div>
  )
}
