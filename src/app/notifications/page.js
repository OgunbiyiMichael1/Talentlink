
'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function NotificationsPage() {
  const supabase = createClient()
  const router = useRouter()

  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [userId, setUserId] = useState(null)

  const loadNotifications = useCallback(async () => {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      setLoading(false)
      return
    }

    setUserId(user.id)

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
      .eq('recipient_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Could not load notifications:', error.message)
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
    if (!userId) return

    setUpdating(true)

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
    }

    setUpdating(false)
  }

  function getActorName(notification) {
    const actor = notification.actor

    if (!actor) return 'Someone'

    return `${actor.first_name || ''} ${actor.last_name || ''}`.trim() || 'Someone'
  }

  function getTime(date) {
    return new Date(date).toLocaleString([], {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Notifications
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Stay updated with your TalentLink activity.
          </p>
        </div>

        <button
          type="button"
          onClick={markAllAsRead}
          disabled={updating || unreadCount === 0}
          className="rounded-lg bg-[#009B77] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#008568] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updating ? 'Please wait...' : 'Mark all as read'}
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-[#009B77]/20 dark:bg-[#014421]">
        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500 dark:text-gray-300">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mb-3 text-4xl">🔔</div>

            <h2 className="font-semibold text-gray-900 dark:text-white">
              No notifications yet
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
              Your notifications will appear here when there is activity.
            </p>
          </div>
        ) : (
          <div>
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`flex flex-col gap-3 border-b border-gray-100 p-4 last:border-b-0 sm:flex-row sm:items-center dark:border-[#009B77]/15 ${
                  !notification.is_read ? 'bg-[#009B77]/5' : ''
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#009B77]/10 text-lg">
                    🔔
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-gray-900 dark:text-white">
                        {notification.title}
                      </h2>

                      {!notification.is_read && (
                        <span className="rounded-full bg-[#009B77]/10 px-2 py-0.5 text-[10px] font-bold text-[#009B77]">
                          NEW
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      {notification.message}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {getActorName(notification)} · {getTime(notification.created_at)}
                    </p>
                  </div>
                </div>

                {notification.link && (
                  <div className="pl-[52px] sm:pl-0">
                    <button
                      type="button"
                      onClick={() => openNotification(notification)}
                      className="text-xs font-semibold text-[#009B77] hover:underline"
                    >
                      View
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
