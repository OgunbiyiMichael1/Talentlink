
'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function NotificationBell({ userId }) {
  const router = useRouter()

  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const supabase = createClient()

  const loadNotifications = useCallback(async () => {
    if (!userId) return

    const { data, error } = await supabase
      .from('notifications')
      .select(`
        id,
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
      .eq('recipient_id', userId)
      .order('created_at', { ascending: false })
      .limit(6)

    if (error) {
      console.error('Could not load notifications:', error.message)
      return
    }

    setNotifications(data || [])

    const { count, error: countError } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('recipient_id', userId)
      .eq('is_read', false)

    if (!countError) {
      setUnreadCount(count || 0)
    }
  }, [supabase, userId])

  useEffect(() => {
    loadNotifications()

    // Refresh the bell periodically in case a new notification arrives.
    const interval = setInterval(loadNotifications, 30000)

    return () => clearInterval(interval)
  }, [loadNotifications])

  async function handleNotificationClick(notification) {
    if (!notification.is_read) {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notification.id)
        .eq('recipient_id', userId)

      if (error) {
        console.error('Could not mark notification as read:', error.message)
      } else {
        setNotifications((current) =>
          current.map((item) =>
            item.id === notification.id
              ? { ...item, is_read: true }
              : item
          )
        )

        setUnreadCount((current) => Math.max(0, current - 1))
      }
    }

    setOpen(false)

    if (notification.link) {
      router.push(notification.link)
    }
  }

  async function markAllAsRead() {
    setLoading(true)

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('recipient_id', userId)
      .eq('is_read', false)

    if (error) {
      console.error('Could not mark notifications as read:', error.message)
    } else {
      setNotifications((current) =>
        current.map((item) => ({ ...item, is_read: true }))
      )
      setUnreadCount(0)
    }

    setLoading(false)
  }

  function getActorName(notification) {
    const actor = notification.actor

    if (!actor) return 'Someone'

    return `${actor.first_name || ''} ${actor.last_name || ''}`.trim() || 'Someone'
  }

  function getTime(date) {
    const difference = Date.now() - new Date(date).getTime()
    const minutes = Math.floor(difference / 60000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`

    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`

    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d ago`

    return new Date(date).toLocaleDateString()
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((current) => !current)
          if (!open) loadNotifications()
        }}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-xl text-gray-700 transition hover:bg-gray-100 dark:text-white dark:hover:bg-[#014421]"
      >
        🔔

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div className="absolute right-0 z-50 mt-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-[#009B77]/30 dark:bg-[#022F1F]">
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-[#009B77]/20">
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">
                  Notifications
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {unreadCount} unread
                </p>
              </div>

              <button
                type="button"
                onClick={markAllAsRead}
                disabled={loading || unreadCount === 0}
                className="text-xs font-semibold text-[#009B77] hover:underline disabled:opacity-40"
              >
                {loading ? 'Please wait...' : 'Mark all read'}
              </button>
            </div>

            <div className="max-h-[400px] overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                  You have no notifications yet.
                </p>
              ) : (
                notifications.map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => handleNotificationClick(notification)}
                    className={`w-full border-b border-gray-100 px-4 py-3 text-left transition hover:bg-gray-50 dark:border-[#009B77]/10 dark:hover:bg-[#014421] ${
                      !notification.is_read ? 'bg-[#009B77]/5' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-1 text-lg">🔔</span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {notification.title}
                          </p>

                          {!notification.is_read && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#009B77]" />
                          )}
                        </div>

                        <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                          {notification.message}
                        </p>

                        <p className="mt-1 text-[11px] text-gray-400">
                          {getActorName(notification)} · {getTime(notification.created_at)}
                        </p>
                      </div>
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
              className="w-full px-4 py-3 text-center text-sm font-semibold text-[#009B77] hover:bg-gray-50 dark:hover:bg-[#014421]"
            >
              View all notifications
            </button>
          </div>
        </>
      )}
    </div>
  )
}
