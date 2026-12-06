
import { Suspense } from 'react'
import Link from 'next/link'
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

function DashboardCard({ title, description, children, href }) {
  const className =
    'rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-[#009B77]/20 dark:bg-[#014421]'

  const content = (
    <>
      <h3 className="font-semibold text-gray-900 dark:text-white">
        {title}
      </h3>
      {description && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
          {description}
        </p>
      )}
      {children}
    </>
  )

  if (href) {
    return (
      <Link
        href={href}
        className={`${className} block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009B77]`}
      >
        {content}
      </Link>
    )
  }

  return <div className={className}>{content}</div>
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
        <DashboardCard href="/jobs" title="Find opportunities" description="Explore jobs that match your skills and career goals.">
          <p className="mt-4 text-sm font-medium text-[#009B77] underline underline-offset-4">
            Your next opportunity starts here.
          </p>
        </DashboardCard>

        <DashboardCard href="/connections" title="Build your network" description="Connect with employers and other professionals.">
          <p className="mt-4 text-sm font-medium text-[#009B77] underline underline-offset-4">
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

function EmployerDashboard({
  profile,
  company,
  posts,
  currentUserId,
  recruitmentActivity,
}) {
  const name = profile.first_name || 'there'
  const companyName = company?.company_name || 'Your company'
  const activityStats = [
    { label: 'Total jobs', value: recruitmentActivity.totalJobs },
    { label: 'Open jobs', value: recruitmentActivity.openJobs },
    { label: 'Applications', value: recruitmentActivity.totalApplications },
  ]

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
        <div className="mt-4 grid grid-cols-3 gap-3">
          {activityStats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg bg-gray-50 p-3 dark:bg-[#022F1F]"
            >
              <p className="text-xs text-gray-500 dark:text-gray-300">
                {stat.label}
              </p>
              <p className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            Recent applicants
          </h3>

          {recruitmentActivity.error ? (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
              Recruitment activity could not be fully loaded.
            </p>
          ) : recruitmentActivity.recentApplications.length === 0 ? (
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">
              No applications yet. Applications will appear here when candidates apply to your jobs.
            </p>
          ) : (
            <div className="mt-2 divide-y divide-gray-100 dark:divide-white/10">
              {recruitmentActivity.recentApplications.map((application) => (
                <Link
                  key={application.id}
                  href={`/dashboard/applications?job=${application.job_id}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#009B77]"
                >
                  <span className="min-w-0 text-gray-700 dark:text-gray-200">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {application.candidateName}
                    </span>
                    {' applied for '}
                    <span className="font-medium">{application.jobTitle}</span>
                  </span>
                  <span className="shrink-0 capitalize text-gray-500 dark:text-gray-300">
                    {application.status || 'pending'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </DashboardCard>

      <section className="space-y-4">
        <SectionTitle>Recruitment overview</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          <DashboardCard href="/dashboard/jobs" title="My Jobs" description="Manage your published and draft job listings." />
          <DashboardCard href="/dashboard/applications" title="Applicants" description="Review candidates who have applied to your jobs." />
          <DashboardCard href="/connections" title="Discover Talent" description="Find professionals who could be a good fit for your company." />
          <DashboardCard href="/connections" title="My Network" description="Build relationships with professionals and other employers." />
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

    const { data: employerJobs, error: jobsError } = await supabase
      .from('jobs')
      .select('id, title, status')
      .eq('employer_id', user.id)
      .order('created_at', { ascending: false })

    if (jobsError) {
      console.error('Employer dashboard jobs error:', jobsError.message)
    }

    const jobs = employerJobs || []
    const jobIds = jobs.map((job) => job.id)
    let recentApplicationRows = []
    let totalApplications = 0
    let activityError = Boolean(jobsError)

    if (jobIds.length > 0 && !jobsError) {
      const { data: applicationRows, count, error: applicationsError } =
        await supabase
          .from('job_applications')
          .select('id, job_id, candidate_id, status, created_at', {
            count: 'exact',
          })
          .in('job_id', jobIds)
          .order('created_at', { ascending: false })
          .limit(3)

      if (applicationsError) {
        console.error(
          'Employer dashboard applications error:',
          applicationsError.message
        )
        activityError = true
      } else {
        recentApplicationRows = applicationRows || []
        totalApplications = count || 0
      }
    }

    const candidateIds = [
      ...new Set(
        recentApplicationRows
          .map((application) => application.candidate_id)
          .filter(Boolean)
      ),
    ]
    let candidateMap = new Map()

    if (candidateIds.length > 0) {
      const { data: candidates, error: candidatesError } = await supabase.rpc(
        'get_public_profiles',
        { profile_ids: candidateIds }
      )

      if (candidatesError) {
        console.error(
          'Employer dashboard candidate profiles error:',
          candidatesError.message
        )
        activityError = true
      } else {
        candidateMap = new Map(
          (candidates || []).map((candidate) => [candidate.id, candidate])
        )
      }
    }

    const jobsMap = new Map(jobs.map((job) => [job.id, job]))
    const recentApplications = recentApplicationRows.map((application) => {
      const candidate = candidateMap.get(application.candidate_id)
      const candidateName =
        `${candidate?.first_name || ''} ${candidate?.last_name || ''}`.trim()

      return {
        ...application,
        candidateName: candidateName || 'Candidate',
        jobTitle: jobsMap.get(application.job_id)?.title || 'a job',
      }
    })

    return (
      <EmployerDashboard
        profile={profile}
        company={company}
        posts={posts}
        currentUserId={user.id}
        recruitmentActivity={{
          totalJobs: jobs.length,
          openJobs: jobs.filter((job) => job.status === 'open').length,
          totalApplications,
          recentApplications,
          error: activityError,
        }}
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
