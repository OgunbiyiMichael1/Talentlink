
'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function NotificationBell() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const [userId, setUserId] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  // Get authenticated user
  useEffect(() => {
    let active = true

    async function getUser() {
      const { data, error } = await supabase.auth.getUser()

      if (error) {
        if (active) {
          setErrorMessage('Could not verify your account.')
          setLoading(false)
        }
        return
      }

      if (active) {
        setUserId(data.user?.id || null)

        if (!data.user) {
          setErrorMessage('Please sign in again.')
          setLoading(false)
        }
      }
    }

    getUser()

    return () => {
      active = false
    }
  }, [supabase])

  // Fetch notifications
  const loadNotifications = useCallback(async () => {
    if (!userId) return

    const { data, error } = await supabase
      .from('notifications')
      .select('id, title, message, link, is_read, created_at')
      .eq('recipient_id', userId)
      .order('created_at', { ascending: false })
      .limit(6)

    if (error) {
      console.error('Notification fetch failed:', error)
      setErrorMessage(error.message)
      setLoading(false)
      return
    }

    setNotifications(data || [])
    setErrorMessage('')

    const { count, error: countError } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('recipient_id', userId)
      .eq('is_read', false)

    if (countError) {
      console.error('Unread count failed:', countError)
    } else {
      setUnreadCount(count || 0)
    }

    setLoading(false)
  }, [supabase, userId])

  // Initial load and periodic refresh
  useEffect(() => {
    if (!userId) return

    loadNotifications()

    const interval = setInterval(loadNotifications, 30000)

    return () => clearInterval(interval)
  }, [userId, loadNotifications])

  // Mark one notification as read
  async function handleNotificationClick(notification) {
    if (!notification.is_read) {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notification.id)
        .eq('recipient_id', userId)

      if (error) {
        console.error('Mark as read failed:', error)
        return
      }
    }

    setOpen(false)
    await loadNotifications()

    if (notification.link) {
      router.push(notification.link)
    }
  }

  // Mark all as read
  async function markAllAsRead() {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('recipient_id', userId)
      .eq('is_read', false)

    if (error) {
      console.error('Mark all as read failed:', error)
      return
    }

    await loadNotifications()
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-white/10"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            className="fixed inset-0 z-40 cursor-default bg-black/10 sm:bg-transparent"
            onClick={() => setOpen(false)}
          />

          <div className="fixed left-1/2 top-16 z-50 w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-white/10 dark:bg-[#022F1F] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-3 sm:w-80 sm:translate-x-0">
            <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-white/10">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Notifications
              </h3>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-xs font-medium text-[#009B77] hover:underline"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="max-h-[65vh] overflow-y-auto">
              {loading ? (
                <p className="p-5 text-center text-sm text-gray-500">
                  Loading notifications...
                </p>
              ) : errorMessage ? (
                <p className="p-5 text-center text-sm text-red-500">
                  Could not load notifications: {errorMessage}
                </p>
              ) : notifications.length === 0 ? (
                <p className="p-5 text-center text-sm text-gray-500 dark:text-gray-300">
                  No notifications yet.
                </p>
              ) : (
                notifications.map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => handleNotificationClick(notification)}
                    className={`block w-full border-b border-gray-100 p-4 text-left transition hover:bg-gray-50 dark:border-white/10 dark:hover:bg-white/5 ${
                      !notification.is_read
                        ? 'bg-green-50 dark:bg-white/5'
                        : ''
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {notification.title}
                        </p>

                        <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-[11px] text-gray-400">
                          {new Date(notification.created_at).toLocaleString()}
                        </p>
                      </div>

                      {!notification.is_read && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#009B77]" />
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(false)
                router.push('/notifications')
              }}
              className="w-full border-t border-gray-200 p-3 text-center text-sm font-semibold text-[#009B77] hover:bg-gray-50 dark:border-white/10 dark:hover:bg-white/5"
            >
              View all notifications
            </button>
          </div>
        </>
      )}
    </div>
  )
}
