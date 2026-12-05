
import { createClient } from '@/lib/supabase/server'
import ConnectionsClient from './ConnectionsClient'

export default async function ConnectionsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: currentProfile } = await supabase
    .from('users')
    .select('id, first_name, last_name, role, headline, profile_picture_url')
    .eq('id', user.id)
    .single()

  const { data: rawConnections, error: connectionsError } = await supabase
    .from('connections')
    .select(`
      id,
      sender_id,
      receiver_id,
      status,
      created_at
    `)
    .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .order('created_at', { ascending: false })

  if (connectionsError) {
    console.error('Error loading connections:', connectionsError.message)
  }

  const profileIds = [
    ...new Set(
      (rawConnections || []).flatMap((connection) => [
        connection.sender_id,
        connection.receiver_id,
      ])
    ),
  ].filter((id) => id !== user.id)

  let profileMap = new Map()

  if (profileIds.length > 0) {
    const { data: publicProfiles, error: profilesError } =
      await supabase.rpc('get_public_profiles', {
        profile_ids: profileIds,
      })

    if (profilesError) {
      console.error('Error loading connection profiles:', profilesError.message)
    } else {
      profileMap = new Map(
        (publicProfiles || []).map((profile) => [profile.id, profile])
      )
    }
  }

  const connections = (rawConnections || []).map((connection) => ({
    ...connection,
    sender:
      connection.sender_id === user.id
        ? currentProfile
        : profileMap.get(connection.sender_id) || null,
    receiver:
      connection.receiver_id === user.id
        ? currentProfile
        : profileMap.get(connection.receiver_id) || null,
  }))

  return (
    <ConnectionsClient
      currentUserId={user.id}
      currentProfile={currentProfile}
      initialConnections={connections}
    />
  )
}
