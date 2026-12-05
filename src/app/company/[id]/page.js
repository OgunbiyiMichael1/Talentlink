import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import CompanyProfileClient from './CompanyProfileClient'

export default async function CompanyPage({ params }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  const { data: profileData, error: profileError } = await supabase.rpc(
    'get_public_profile',
    { target_user_id: id }
  )

  if (profileError) {
    console.error('Public company profile error:', profileError.message)
    notFound()
  }

  const profile = Array.isArray(profileData) ? profileData[0] : profileData

  if (!profile || profile.role !== 'employer') {
    notFound()
  }

  const { data: rawPosts, error: postsError } = await supabase
    .from('posts')
    .select(`
      id,
      user_id,
      content,
      image_url,
      created_at,
      post_likes(count),
      comments(count)
    `)
    .eq('user_id', id)
    .order('created_at', { ascending: false })
    .limit(20)

  if (postsError) {
    console.error('Company posts error:', postsError.message)
  }

  const companyPosts = rawPosts || []
  const postIds = companyPosts.map((post) => post.id)
  let likedPostIds = []

  if (postIds.length > 0) {
    const { data: likes, error: likesError } = await supabase
      .from('post_likes')
      .select('post_id')
      .eq('user_id', user.id)
      .in('post_id', postIds)

    if (likesError) {
      console.error('Error fetching company post likes:', likesError.message)
    } else {
      likedPostIds = (likes || []).map((like) => like.post_id)
    }
  }

  const likedSet = new Set(likedPostIds)
  const posts = companyPosts.map((post) => ({
    ...post,
    author: {
      id: profile.id,
      first_name: profile.first_name,
      last_name: profile.last_name,
      role: profile.role,
      profile_picture_url: profile.profile_picture_url,
    },
    likeCount: post.post_likes?.[0]?.count || 0,
    commentCount: post.comments?.[0]?.count || 0,
    likedByMe: likedSet.has(post.id),
  }))

  return (
    <CompanyProfileClient
      company={profile}
      jobs={[]}
      posts={posts}
      currentUserId={user.id}
    />
  )
}
