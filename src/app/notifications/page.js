
'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import NotificationBell from '@/components/NotificationBell'

function getActorName(notification) {
  return notification.actor_name?.trim() || 'Someone'
}

function getNotificationMessage(notification) {
  const actor = getActorName(notification)

  switch (notification.type) {
    case 'connection_request':
      return `${actor} sent you a connection request.`

    case 'connection_request_sent':
      return 'Your connection request was sent successfully.'

    case 'connection_accepted':
      return `${actor} accepted your connection request.`

    case 'connection_removed':
      return `${actor} removed you from their connections.`

    case 'application_received':
      return `${actor} applied for your job.`

    case 'application_status':
      return notification.message

    case 'post_like':
      return `${actor} liked your post.`

    case 'post_comment':
      return `${actor} commented on your post.`

    default:
      return notification.message
  }
}

function getNotificationIcon(type) {
  const common = 'h-5 w-5'

  switch (type) {
    case 'connection_request':
    case 'connection_request_sent':
    case 'connection_accepted':
    case 'connection_removed':
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="10" cy="7" r="4" />
          <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      )

    case 'application_received':
    case 'application_status':
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="7" width="18" height="14" rx="2" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
        </svg>
      )

    case 'post_like':
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </svg>
      )

    case 'post_comment':
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5Z" />
        </svg>
      )

    default:
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
        </svg>
      )
  }
}

function getTime(date) {
  const value = new Date(date)

  if (Number.isNaN(value.getTime())) return ''

  const now = new Date()
  const difference = Math.max(0, now - value)
  const minutes = Math.floor(difference / 60000)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`

  return value.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: value.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  })
}

export default function NotificationsPage() {
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()

  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [userId, setUserId] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  const loadNotifications = useCallback(async () => {
    setLoading(true)
    setErrorMessage('')

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      setErrorMessage('Please sign in to view your notifications.')
      setLoading(false)
      return
    }

    setUserId(user.id)

    const { data, error } = await supabase
      .from('notifications')
      .select(`
        id,
        actor_id,
        actor_name,
        type,
        title,
        message,
        link,
        is_read,
        created_at
      `)
      .eq('recipient_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Could not load notifications:', error.message)
      setErrorMessage('We could not load your notifications. Please try again.')
    } else {
      setNotifications(data || [])
    }

    setLoading(false)
  }, [supabase])

  useEffect(() => {
    loadNotifications()
  }, [loadNotifications])

  async function markAsRead(notification) {
    if (notification.is_read) return true

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notification.id)
      .eq('recipient_id', userId)

    if (error) {
      console.error('Could not mark notification as read:', error.message)
      return false
    }

    setNotifications((current) =>
      current.map((item) =>
        item.id === notification.id
          ? { ...item, is_read: true }
          : item
      )
    )

    return true
  }

  async function openNotification(notification) {
    const success = await markAsRead(notification)

    if (success && notification.link) {
      router.push(notification.link)
    }
  }

  async function markAllAsRead() {
    if (!userId || unreadCount === 0) return

    setUpdating(true)

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('recipient_id', userId)
      .eq('is_read', false)

    if (error) {
      console.error('Could not mark notifications as read:', error.message)
      setErrorMessage('Could not update your notifications. Please try again.')
    } else {
      setNotifications((current) =>
        current.map((item) => ({ ...item, is_read: true }))
      )
    }

    setUpdating(false)
  }

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length

  return (
    <section className="mx-auto w-full max-w-4xl min-w-0 pb-10">
      {/* Page heading */}
      <div className="mb-6 flex items-start justify-between gap-3 border-b border-gray-200 pb-5 dark:border-white/10 sm:mb-7 sm:items-end">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#009B77]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#009B77]" />
            Your activity
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-950 dark:text-white sm:text-3xl">
            Notifications
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Updates and interactions from your TalentLink network.
          </p>
        </div>

        <div className="shrink-0 pt-1 sm:pt-0">
          <NotificationBell />
        </div>
      </div>

      <div className="mb-4 flex w-full items-center gap-2 sm:w-auto">
        <div className="min-w-[76px] rounded-xl border border-gray-200 bg-white px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.04]">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
            Unread
          </p>
          <p className="mt-0.5 text-lg font-bold leading-none text-gray-900 dark:text-white">
            {unreadCount}
          </p>
        </div>

        <button
          type="button"
          onClick={markAllAsRead}
          disabled={updating || unreadCount === 0}
          className="flex-1 rounded-xl bg-[#009B77] px-3 py-3 text-xs font-semibold text-white transition hover:bg-[#008568] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none sm:px-4"
        >
          {updating ? 'Updating...' : 'Mark all as read'}
        </button>
      </div>

      {/* Notification list */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#10251E]">
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 dark:border-white/10 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-gray-900 dark:text-white">
              Recent activity
            </h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {notifications.length} notification{notifications.length === 1 ? '' : 's'}
            </p>
          </div>

          <button
            type="button"
            onClick={loadNotifications}
            disabled={loading}
            className="flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-gray-500 transition hover:bg-gray-100 hover:text-[#009B77] disabled:opacity-40 dark:text-gray-400 dark:hover:bg-white/5"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            >
              <path d="M20 7v5h-5M4 17v-5h5" />
              <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
            </svg>
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center px-6 py-20">
            <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-gray-200 border-t-[#009B77] dark:border-white/10 dark:border-t-[#009B77]" />
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              Loading your notifications...
            </p>
          </div>
        ) : errorMessage ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-red-500">{errorMessage}</p>
            <button
              type="button"
              onClick={loadNotifications}
              className="mt-4 rounded-lg bg-[#009B77] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#008568]"
            >
              Try again
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#009B77]/10 text-[#009B77]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-8 w-8">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
              </svg>
            </div>

            <h2 className="mt-5 text-base font-bold text-gray-900 dark:text-white">
              You're all caught up
            </h2>

            <p className="mt-2 max-w-xs text-sm leading-6 text-gray-500 dark:text-gray-400">
              When someone connects with you, interacts with your posts, or applies for your jobs, you'll find the updates here.
            </p>
          </div>
        ) : (
          <div>
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`flex min-w-0 flex-col gap-3 border-b border-gray-100 px-4 py-4 last:border-b-0 dark:border-white/[0.07] sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-5 ${
                  !notification.is_read
                    ? 'bg-[#009B77]/[0.055] dark:bg-[#009B77]/[0.09]'
                    : 'hover:bg-gray-50/80 dark:hover:bg-white/[0.025]'
                }`}
              >
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center self-start rounded-xl bg-[#009B77]/10 text-[#009B77] sm:h-11 sm:w-11">
                  {getNotificationIcon(notification.type)}

                  {!notification.is_read && (
                    <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-[#009B77] dark:border-[#10251E]" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="break-words text-sm font-bold text-gray-900 dark:text-white">
                      {notification.title}
                    </h3>

                    {!notification.is_read && (
                      <span className="rounded-md bg-[#009B77]/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#009B77]">
                        Unread
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 break-words text-sm leading-6 text-gray-600 dark:text-gray-300">
                    {getNotificationMessage(notification)}
                  </p>

                  <p className="mt-2 text-[11px] font-medium text-gray-400 dark:text-gray-500">
                    {getTime(notification.created_at)}
                  </p>
                </div>

                {notification.link && (
                  <button
                    type="button"
                    onClick={() => openNotification(notification)}
                    className="flex w-full shrink-0 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3.5 py-2.5 text-xs font-semibold text-gray-600 transition hover:border-[#009B77]/30 hover:bg-[#009B77]/5 hover:text-[#009B77] dark:border-white/10 dark:text-gray-300 dark:hover:border-[#009B77]/40 dark:hover:text-[#009B77] sm:w-auto"
                  >
                    View
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
