
'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function getActorName(actor) {
  if (!actor) return 'Someone'

  const name = [actor.first_name, actor.last_name]
    .filter(Boolean)
    .join(' ')
    .trim()

  return name || 'Someone'
}

function getNotificationMessage(notification) {
  const actorName = getActorName(notification.actor)

  switch (notification.type) {
    case 'connection_request':
      return `${actorName} sent you a connection request.`

    case 'connection_accepted':
      return `${actorName} accepted your connection request.`

    case 'connection_removed':
      return `${actorName} removed you from their connections.`

    case 'application_received':
      return `${actorName} applied for your job.`

    case 'application_status':
      return notification.message

    case 'post_like':
      return `${actorName} liked your post.`

    case 'post_comment':
      return `${actorName} commented on your post.`

    default:
      return notification.message
  }
}

function getNotificationIcon(type) {
  switch (type) {
    case 'connection_request':
    case 'connection_accepted':
    case 'connection_removed':
      return 'users'

    case 'application_received':
    case 'application_status':
      return 'briefcase'

    case 'post_like':
      return 'heart'

    case 'post_comment':
      return 'message'

    default:
      return 'bell'
  }
}

function NotificationTypeIcon({ type }) {
  const icon = getNotificationIcon(type)

  const icons = {
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    message: (
      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>
    ),
  }

  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#009B77]/10 text-[#009B77]">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[17px] w-[17px]"
        aria-hidden="true"
      >
        {icons[icon]}
      </svg>
    </span>
  )
}

function formatNotificationTime(dateString) {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now - date) / 1000)

  if (seconds < 60) return 'Just now'

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  })
}

export default function NotificationBell() {
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()
  const dropdownRef = useRef(null)

  const [userId, setUserId] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const loadNotifications = useCallback(async (currentUserId) => {
    if (!currentUserId) return

    const { data, error } = await supabase
      .from('notifications')
      .select(`
        id,
        recipient_id,
        actor_id,
        type,
        title,
        message,
        link,
        is_read,
        created_at,
        actor:users!notifications_actor_id_fkey (
          first_name,
          last_name
        )
      `)
      .eq('recipient_id', currentUserId)
      .order('created_at', { ascending: false })
      .limit(10)

    if (error) {
      setErrorMessage(error.message)
      return
    }

    setErrorMessage('')
    setNotifications(data || [])
    setUnreadCount((data || []).filter((item) => !item.is_read).length)
  }, [supabase])

  useEffect(() => {
    let mounted = true

    async function initialize() {
      const { data, error } = await supabase.auth.getUser()

      if (!mounted) return

      if (error || !data?.user) {
        setLoading(false)
        return
      }

      setUserId(data.user.id)
      await loadNotifications(data.user.id)

      if (mounted) setLoading(false)
    }

    initialize()

    return () => {
      mounted = false
    }
  }, [supabase, loadNotifications])

  useEffect(() => {
    if (!userId) return

    const interval = setInterval(() => {
      loadNotifications(userId)
    }, 30000)

    return () => clearInterval(interval)
  }, [userId, loadNotifications])

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  async function markAsRead(notification) {
    if (!notification.is_read) {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notification.id)
        .eq('recipient_id', userId)

      if (error) {
        setErrorMessage(error.message)
        return
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id
            ? { ...item, is_read: true }
            : item
        )
      )

      setUnreadCount((previous) => Math.max(0, previous - 1))
    }

    setIsOpen(false)

    if (notification.link) {
      router.push(notification.link)
    }
  }

  async function markAllAsRead() {
    if (!userId || unreadCount === 0) return

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('recipient_id', userId)
      .eq('is_read', false)

    if (error) {
      setErrorMessage(error.message)
      return
    }

    setNotifications((previous) =>
      previous.map((item) => ({ ...item, is_read: true }))
    )

    setUnreadCount(0)
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isOpen}
        className={`relative flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
          isOpen
            ? 'border-[#009B77]/30 bg-[#009B77]/10 text-[#009B77]'
            : 'border-transparent text-gray-600 hover:border-gray-200 hover:bg-gray-100 dark:text-gray-300 dark:hover:border-white/10 dark:hover:bg-white/5'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[21px] w-[21px]"
          aria-hidden="true"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[9px] font-bold leading-none text-white dark:border-[#022F1F]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed left-1/2 top-[68px] z-[100] w-[calc(100vw-24px)] max-w-[390px] -translate-x-1/2 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_16px_50px_rgba(0,0,0,0.16)] dark:border-white/10 dark:bg-[#10251E] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[390px] sm:translate-x-0">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-white/10">
            <div>
              <h3 className="text-[15px] font-bold text-gray-900 dark:text-white">
                Notifications
              </h3>
              <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                {unreadCount > 0
                  ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`
                  : 'You’re all caught up'}
              </p>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-xs font-semibold text-[#009B77] transition hover:text-[#007F62]"
              >
                Mark all as read
              </button>
            )}
          </div>

          {/* Notification list */}
          <div className="max-h-[420px] overflow-y-auto">
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 px-5 py-12">
                <span className="h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-[#009B77]" />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Loading notifications...
                </p>
              </div>
            ) : errorMessage ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm font-medium text-red-500">
                  Could not load notifications.
                </p>
                <p className="mt-1 break-words text-xs text-gray-500 dark:text-gray-400">
                  {errorMessage}
                </p>
                <button
                  type="button"
                  onClick={() => loadNotifications(userId)}
                  className="mt-4 rounded-lg bg-[#009B77] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#008466]"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-white/5 dark:text-gray-500">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-6 w-6"
                  >
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
                  </svg>
                </span>
                <p className="mt-4 text-sm font-semibold text-gray-800 dark:text-gray-200">
                  No notifications yet
                </p>
                <p className="mt-1 max-w-[230px] text-xs leading-5 text-gray-500 dark:text-gray-400">
                  When someone interacts with you, you’ll see it here.
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  type="button"
                  key={notification.id}
                  onClick={() => markAsRead(notification)}
                  className={`flex w-full gap-3 border-b border-gray-100 px-5 py-4 text-left transition last:border-b-0 dark:border-white/5 ${
                    notification.is_read
                      ? 'bg-white hover:bg-gray-50 dark:bg-[#10251E] dark:hover:bg-white/[0.035]'
                      : 'bg-[#009B77]/[0.045] hover:bg-[#009B77]/[0.08] dark:bg-[#009B77]/[0.09] dark:hover:bg-[#009B77]/[0.14]'
                  }`}
                >
                  <NotificationTypeIcon type={notification.type} />

                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-3">
                      <span className="text-[13px] font-semibold leading-5 text-gray-900 dark:text-gray-100">
                        {notification.title}
                      </span>

                      {!notification.is_read && (
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#009B77]" />
                      )}
                    </span>

                    <span className="mt-1 block text-[12px] leading-[1.55] text-gray-600 dark:text-gray-400">
                      {getNotificationMessage(notification)}
                    </span>

                    <span className="mt-2 block text-[10px] font-medium text-gray-400 dark:text-gray-500">
                      {formatNotificationTime(notification.created_at)}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-100 bg-gray-50/80 px-5 py-3 text-center dark:border-white/10 dark:bg-white/[0.025]">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false)
                router.push('/notifications')
              }}
              className="text-xs font-semibold text-[#009B77] transition hover:text-[#007F62]"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
