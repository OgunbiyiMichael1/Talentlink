
import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProfileClient from './ProfileClient'
import PostFeed from '@/app/dashboard/PostFeed'
import Link from 'next/link'
import ThemeToggle from '@/app/ThemeToggle'

export default async function PublicProfilePage({ params }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // Fetch the profile belonging to the ID in the URL.
  const { data: profileData, error: profileError } = await supabase.rpc(
    'get_public_profile',
    { target_user_id: id }
  )

  if (profileError) {
    console.error('Public profile error:', profileError)
    notFound()
  }

  const profile = Array.isArray(profileData)
    ? profileData[0]
    : profileData

  if (!profile) {
    notFound()
  }

  // Employers have a separate public company page.
  if (profile.role === 'employer') {
    redirect(`/company/${id}`)
  }

  // Get the connection between the logged-in user and this profile.
  let relationship = null

  if (user.id !== id) {
    const { data: connection } = await supabase
      .from('connections')
      .select('id, sender_id, receiver_id, status')
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${id}),and(sender_id.eq.${id},receiver_id.eq.${user.id})`
      )
      .maybeSingle()

    relationship = connection || null
  }

  // Load this candidate's public posts.
  const { data: rawPosts, error: postsError } = await supabase
    .from('posts')
    .select('id, user_id, content, image_url, created_at')
    .eq('user_id', id)
    .order('created_at', { ascending: false })

  if (postsError) {
    console.error('Profile posts error:', postsError)
  }

  const posts = rawPosts || []
  const postIds = posts.map((post) => post.id)

  let likes = []
  let comments = []

  if (postIds.length > 0) {
    const [likesResult, commentsResult] = await Promise.all([
      supabase
        .from('post_likes')
        .select('post_id, user_id')
        .in('post_id', postIds),

      supabase
        .from('comments')
        .select('post_id')
        .in('post_id', postIds),
    ])

    likes = likesResult.data || []
    comments = commentsResult.data || []
  }

  const formattedPosts = posts.map((post) => {
    const postLikes = likes.filter((like) => like.post_id === post.id)
    const postComments = comments.filter(
      (comment) => comment.post_id === post.id
    )

    return {
      ...post,
      author: {
        id: profile.id,
        first_name: profile.first_name,
        last_name: profile.last_name,
        role: profile.role,
        profile_picture_url: profile.profile_picture_url,
      },
      likedByMe: postLikes.some((like) => like.user_id === user.id),
      likeCount: postLikes.length,
      commentCount: postComments.length,
    }
  })

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-[#022F1F]">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="text-lg font-bold text-[#222222] transition hover:text-[#009B77] dark:text-white dark:hover:text-[#65D9B8]"
          >
            Talent<span className="text-[#009B77]">Link</span>
          </Link>
          <ThemeToggle />
        </div>

        <ProfileClient
          profile={profile}
          currentUserId={user.id}
          initialConnection={relationship}
        />

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Posts
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Posts shared by {profile.first_name}
            </p>
          </div>

          <PostFeed
            posts={formattedPosts}
            currentUserId={user.id}
          />
        </section>
      </div>
    </main>
  )
}
