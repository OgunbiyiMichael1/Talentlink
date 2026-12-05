
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import PostComposer from './PostComposer'
import PostFeed from './PostFeed'

function SectionTitle({ children }) {
  return (
    <h2 className="text-lg font-bold text-[#222222] dark:text-white">
      {children}
    </h2>
  )
}

function DashboardCard({ title, description, children }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-[#009B77]/20 dark:bg-[#014421]">
      <h3 className="font-semibold text-gray-900 dark:text-white">
        {title}
      </h3>
      {description && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
          {description}
        </p>
      )}
      {children}
    </div>
  )
}

function CandidateDashboard({ profile, posts, currentUserId }) {
  const name = profile.first_name || 'there'

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Your professional space
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#222222] dark:text-white">
          Welcome back, {name}!
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Discover opportunities, connect with professionals and grow your career.
        </p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <DashboardCard title="Find opportunities" description="Explore jobs that match your skills and career goals.">
          <p className="mt-4 text-sm font-medium text-[#009B77]">
            Your next opportunity starts here.
          </p>
        </DashboardCard>

        <DashboardCard title="Build your network" description="Connect with employers and other professionals.">
          <p className="mt-4 text-sm font-medium text-[#009B77]">
            Grow your professional connections.
          </p>
        </DashboardCard>
      </div>

      <section className="space-y-4">
        <SectionTitle>Professional feed</SectionTitle>
        <PostComposer />
        <PostFeed posts={posts} currentUserId={currentUserId} />
      </section>

      <section className="space-y-4">
        <SectionTitle>Recommended for you</SectionTitle>
        <DashboardCard title="Discover your next connection" description="Find professionals and opportunities worth exploring.">
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-300">
            Recommendations will appear here.
          </p>
        </DashboardCard>
      </section>
    </div>
  )
}

function EmployerDashboard({ profile, company, posts, currentUserId }) {
  const name = profile.first_name || 'there'
  const companyName = company?.company_name || 'Your company'

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Employer workspace
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#222222] dark:text-white">
          Welcome back, {name}!
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Manage recruitment, discover talent and connect with professionals.
        </p>
      </section>

      <DashboardCard title={companyName} description="Your company workspace">
        <p className="mt-4 text-sm text-gray-500 dark:text-gray-300">
          Your recruitment activity will be displayed here.
        </p>
      </DashboardCard>

      <section className="space-y-4">
        <SectionTitle>Recruitment overview</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          <DashboardCard title="My Jobs" description="Manage your published and draft job listings." />
          <DashboardCard title="Applicants" description="Review candidates who have applied to your jobs." />
          <DashboardCard title="Discover Talent" description="Find professionals who could be a good fit for your company." />
          <DashboardCard title="My Network" description="Build relationships with professionals and other employers." />
        </div>
      </section>

      <section className="space-y-4">
        <SectionTitle>Professional feed</SectionTitle>
        <PostComposer />
        <PostFeed posts={posts} currentUserId={currentUserId} />
      </section>
    </div>
  )
}

async function DashboardContent() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return <p>Please log in to view your dashboard.</p>
  }

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('first_name, last_name, role, headline')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return <p>Unable to load your profile.</p>
  }

  // Load posts without joining the protected users table.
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
    .order('created_at', { ascending: false })
    .limit(20)

  if (postsError) {
    console.error('Error fetching posts:', postsError.message)
  }

  const postIds = (rawPosts || []).map((post) => post.id)
  const authorIds = [...new Set((rawPosts || []).map((post) => post.user_id))]

  // Fetch only approved public author fields.
  let authors = []

  if (authorIds.length > 0) {
    const { data, error } = await supabase.rpc(
      'get_public_profiles',
      { profile_ids: authorIds }
    )

    if (error) {
      console.error('Error fetching post authors:', error.message)
    } else {
      authors = data || []
    }
  }

  const authorMap = new Map(
    authors.map((author) => [author.id, author])
  )

  let likedPostIds = []

  if (postIds.length > 0) {
    const { data: userLikes, error: likesError } = await supabase
      .from('post_likes')
      .select('post_id')
      .eq('user_id', user.id)
      .in('post_id', postIds)

    if (likesError) {
      console.error('Error fetching user likes:', likesError.message)
    } else {
      likedPostIds = (userLikes || []).map((like) => like.post_id)
    }
  }

  const likedSet = new Set(likedPostIds)

  const posts = (rawPosts || []).map((post) => ({
    ...post,
    author: authorMap.get(post.user_id) || null,
    likeCount: post.post_likes?.[0]?.count || 0,
    commentCount: post.comments?.[0]?.count || 0,
    likedByMe: likedSet.has(post.id),
  }))

  if (profile.role === 'employer') {
    const { data: company } = await supabase
      .from('employer_profiles')
      .select('company_name')
      .eq('user_id', user.id)
      .maybeSingle()

    return (
      <EmployerDashboard
        profile={profile}
        company={company}
        posts={posts}
        currentUserId={user.id}
      />
    )
  }

  return (
    <CandidateDashboard
      profile={profile}
      posts={posts}
      currentUserId={user.id}
    />
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-6 text-gray-500">Loading your dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  )
}
