
'use client'

import { useState } from 'react'
import {
  togglePostLike,
  deletePost,
  addComment,
  getPostComments,
  deleteComment,
} from './actions'
import Link from 'next/link'
import LoadingSpinner from '../LoadingSpinner'

function formatDate(date) {
  if (!date) return ''

  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getAuthorName(author) {
  if (!author) return 'TalentLink Member'

  const name = `${author.first_name || ''} ${author.last_name || ''}`.trim()

  return name || 'TalentLink Member'
}

function getProfileHref(author) {
  if (!author?.id) return '/dashboard'

  return author.role === 'employer'
    ? `/company/${author.id}`
    : `/profile/${author.id}`
}

function getInitials(author) {
  const name = getAuthorName(author)

  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function PostCard({ post, currentUserId, onDelete }) {
  const [liked, setLiked] = useState(post.likedByMe || false)
  const [likeCount, setLikeCount] = useState(post.likeCount || 0)
  const [commentCount, setCommentCount] = useState(post.commentCount || 0)

  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState([])
  const [commentsLoaded, setCommentsLoaded] = useState(false)
  const [commentsLoading, setCommentsLoading] = useState(false)

  const [commentText, setCommentText] = useState('')
  const [commentSubmitting, setCommentSubmitting] = useState(false)
  const [deletingCommentId, setDeletingCommentId] = useState('')

  const [likeLoading, setLikeLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [error, setError] = useState('')

  const author = post.author
  const isOwner = post.user_id === currentUserId

  async function handleLike() {
    if (likeLoading) return

    const previousLiked = liked
    const previousCount = likeCount
    const nextLiked = !previousLiked

    setLiked(nextLiked)
    setLikeCount(
      nextLiked ? previousCount + 1 : Math.max(0, previousCount - 1)
    )
    setLikeLoading(true)
    setError('')

    try {
      const result = await togglePostLike(post.id, nextLiked)

      if (result?.success) return

      setLiked(previousLiked)
      setLikeCount(previousCount)
      setError(result?.error || 'Could not update your like.')
    } catch (requestError) {
      console.error('Error updating post like:', requestError)
      setLiked(previousLiked)
      setLikeCount(previousCount)
      setError('Could not update your like. Please try again.')
    } finally {
      setLikeLoading(false)
    }
  }

  async function handleDeletePost() {
    if (deleteLoading) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this post? This action cannot be undone.'
    )

    if (!confirmed) return

    setDeleteLoading(true)
    setError('')

    try {
      const result = await deletePost(post.id)

      if (!result?.success) {
        setError(result?.error || 'Could not delete this post.')
        return
      }

      onDelete(post.id)
    } catch (requestError) {
      console.error('Error deleting post:', requestError)
      setError('Could not delete this post. Please try again.')
    } finally {
      setDeleteLoading(false)
    }
  }

  async function handleToggleComments() {
    if (commentsLoading) return

    const nextState = !showComments
    setShowComments(nextState)

    if (!nextState || commentsLoaded) return

    setCommentsLoading(true)
    setError('')

    try {
      const result = await getPostComments(post.id)

      if (result?.success) {
        setComments(result.comments || [])
        setCommentsLoaded(true)
      } else {
        setError(result?.error || 'Could not load comments.')
      }
    } catch (requestError) {
      console.error('Error loading post comments:', requestError)
      setError('Could not load comments. Please try again.')
    } finally {
      setCommentsLoading(false)
    }
  }

  async function handleAddComment(event) {
    event.preventDefault()

    const cleanContent = commentText.trim()

    if (!cleanContent || commentSubmitting) return

    setCommentSubmitting(true)
    setError('')

    try {
      const result = await addComment(post.id, cleanContent)

      if (!result?.success) {
        setError(result?.error || 'Could not publish your comment.')
        return
      }

      setCommentText('')
      setCommentCount((count) => count + 1)

      try {
        const refreshed = await getPostComments(post.id)

        if (refreshed?.success) {
          setComments(refreshed.comments || [])
          setCommentsLoaded(true)
        } else {
          setError(
            refreshed?.error ||
              'Your comment was posted, but comments could not be reloaded.'
          )
        }
      } catch (requestError) {
        console.error('Error reloading comments:', requestError)
        setError(
          'Your comment was posted, but comments could not be reloaded.'
        )
      }
    } catch (requestError) {
      console.error('Error posting comment:', requestError)
      setError('Could not publish your comment. Please try again.')
    } finally {
      setCommentSubmitting(false)
    }
  }

  async function handleDeleteComment(commentId) {
    if (deletingCommentId) return

    const confirmed = window.confirm('Delete this comment?')

    if (!confirmed) return

    setDeletingCommentId(commentId)

    try {
      const result = await deleteComment(commentId)

      if (!result?.success) {
        setError(result?.error || 'Could not delete comment.')
        return
      }

      setComments((current) =>
        current.filter((comment) => comment.id !== commentId)
      )

      setCommentCount((count) => Math.max(0, count - 1))
    } catch (requestError) {
      console.error('Error deleting comment:', requestError)
      setError('Could not delete comment. Please try again.')
    } finally {
      setDeletingCommentId('')
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-[#009B77]/20 dark:bg-[#014421]">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          {author?.id ? (
            <Link
              href={getProfileHref(author)}
              className="flex min-w-0 items-center gap-3 rounded-lg transition hover:opacity-80"
            >
              {author.profile_picture_url ? (
                <img
                  src={author.profile_picture_url}
                  alt={getAuthorName(author)}
                  className="h-11 w-11 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#009B77]/15 text-sm font-bold text-[#008465] dark:text-[#65D9B8]">
                  {getInitials(author)}
                </div>
              )}

              <div className="min-w-0">
                <h3 className="truncate font-semibold text-gray-900 dark:text-white">
                  {getAuthorName(author)}
                </h3>

                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <span className="capitalize">
                    {author?.role || 'Member'}
                  </span>
                  <span>·</span>
                  <span>{formatDate(post.created_at)}</span>
                </div>
              </div>
            </Link>
          ) : (
            <div className="flex min-w-0 items-center gap-3">
              {author?.profile_picture_url ? (
                <img
                  src={author.profile_picture_url}
                  alt={getAuthorName(author)}
                  className="h-11 w-11 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#009B77]/15 text-sm font-bold text-[#008465] dark:text-[#65D9B8]">
                  {getInitials(author)}
                </div>
              )}

              <div className="min-w-0">
                <h3 className="truncate font-semibold text-gray-900 dark:text-white">
                  {getAuthorName(author)}
                </h3>

                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <span className="capitalize">
                    {author?.role || 'Member'}
                  </span>
                  <span>·</span>
                  <span>{formatDate(post.created_at)}</span>
                </div>
              </div>
            </div>
          )}

          {isOwner && (
            <button
              type="button"
              onClick={handleDeletePost}
              disabled={deleteLoading}
              aria-busy={deleteLoading}
              className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-red-500 transition hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-900/20"
            >
              {deleteLoading && <LoadingSpinner className="mr-2 align-[-2px]" />}
              {deleteLoading ? 'Deleting...' : 'Delete'}
            </button>
          )}
        </div>

        {post.content && (
          <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-gray-700 dark:text-gray-200">
            {post.content}
          </p>
        )}

        {post.image_url && (
          <div className="mt-4 overflow-hidden rounded-xl bg-gray-50 dark:bg-[#022F1F]">
            <img
              src={post.image_url}
              alt="Post attachment"
              className="max-h-[550px] w-full object-contain"
            />
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-b border-gray-100 pb-3 text-xs text-gray-500 dark:border-white/10 dark:text-gray-400">
          <span>
            {likeCount} {likeCount === 1 ? 'like' : 'likes'}
          </span>

          <button
            type="button"
            onClick={handleToggleComments}
            disabled={commentsLoading}
            aria-busy={commentsLoading}
            className="hover:text-[#009B77] dark:hover:text-[#65D9B8]"
          >
            {commentsLoading ? (
              <LoadingSpinner className="mr-1 h-3 w-3 align-[-2px]" />
            ) : null}
            {commentsLoading ? 'Loading...' : `${commentCount} ${commentCount === 1 ? 'comment' : 'comments'}`}
          </button>
        </div>

        <div className="flex items-center gap-2 pt-3">
          <button
            type="button"
            onClick={handleLike}
            disabled={likeLoading}
            aria-busy={likeLoading}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition hover:bg-gray-50 disabled:opacity-50 dark:hover:bg-white/5 ${
              liked ? 'text-[#009B77] dark:text-[#65D9B8]' : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            {likeLoading ? <LoadingSpinner /> : <span>{liked ? '♥' : '♡'}</span>}
            {liked ? 'Liked' : 'Like'}
          </button>

          <button
            type="button"
            onClick={handleToggleComments}
            disabled={commentsLoading}
            aria-busy={commentsLoading}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 hover:text-[#009B77] dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-[#65D9B8]"
          >
            {commentsLoading ? <LoadingSpinner /> : <span>▢</span>}
            {commentsLoading ? 'Loading...' : 'Comment'}
          </button>
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-300">
            {error}
          </p>
        )}
      </div>

      {showComments && (
        <div className="border-t border-gray-100 bg-gray-50 p-5 dark:border-white/10 dark:bg-[#022F1F]">
          {commentsLoading ? (
            <p className="py-3 text-center text-sm text-gray-500 dark:text-gray-400">
              Loading comments...
            </p>
          ) : (
            <>
              <div className="space-y-4">
                {comments.length === 0 ? (
                  <p className="py-2 text-center text-sm text-gray-500 dark:text-gray-400">
                    No comments yet. Start the conversation.
                  </p>
                ) : (
                  comments.map((comment) => {
                    const commentAuthor = comment.author
                    const ownsComment = comment.user_id === currentUserId

                    return (
                      <div key={comment.id} className="flex gap-3">
                        {commentAuthor?.id ? (
                          <Link
                            href={getProfileHref(commentAuthor)}
                            className="h-9 w-9 shrink-0 overflow-hidden rounded-full transition hover:opacity-80"
                            aria-label={`View ${getAuthorName(commentAuthor)}'s profile`}
                          >
                            {commentAuthor.profile_picture_url ? (
                              <img
                                src={commentAuthor.profile_picture_url}
                                alt={getAuthorName(commentAuthor)}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-[#009B77]/15 text-xs font-bold text-[#008465] dark:text-[#65D9B8]">
                                {getInitials(commentAuthor)}
                              </div>
                            )}
                          </Link>
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#009B77]/15 text-xs font-bold text-[#008465] dark:text-[#65D9B8]">
                            {getInitials(commentAuthor)}
                          </div>
                        )}

                        <div className="min-w-0 flex-1 rounded-xl bg-white p-3 dark:bg-[#03402A]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {commentAuthor?.id ? (
                              <Link
                                href={getProfileHref(commentAuthor)}
                                className="text-sm font-semibold text-gray-900 transition hover:text-[#009B77] dark:text-white dark:hover:text-[#65D9B8]"
                              >
                                {getAuthorName(commentAuthor)}
                              </Link>
                            ) : (
                              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                {getAuthorName(commentAuthor)}
                              </span>
                            )}

                            {ownsComment && (
                              <button
                                type="button"
                                onClick={() => handleDeleteComment(comment.id)}
                                disabled={Boolean(deletingCommentId)}
                                aria-busy={deletingCommentId === comment.id}
                                className="inline-flex items-center text-xs font-medium text-red-500 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {deletingCommentId === comment.id && (
                                  <LoadingSpinner className="mr-1 h-3 w-3" />
                                )}
                                Delete
                              </button>
                            )}
                          </div>

                          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700 dark:text-gray-200">
                            {comment.content}
                          </p>

                          <span className="mt-2 block text-xs text-gray-400 dark:text-gray-500">
                            {formatDate(comment.created_at)}
                          </span>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              <form onSubmit={handleAddComment} className="mt-5 flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  placeholder="Write a comment..."
                  maxLength={1000}
                  className="min-w-0 flex-1 rounded-full border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#009B77] dark:border-white/10 dark:bg-[#014421] dark:text-white dark:placeholder:text-gray-500"
                />

                <button
                  type="submit"
                  disabled={!commentText.trim() || commentSubmitting}
                  aria-busy={commentSubmitting}
                  className="rounded-full bg-[#009B77] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#007F62] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {commentSubmitting && <LoadingSpinner className="mr-2 align-[-2px]" />}
                  {commentSubmitting ? 'Posting...' : 'Send'}
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </article>
  )
}

export default function PostFeed({ posts, currentUserId }) {
  const [deletedPostIds, setDeletedPostIds] = useState([])
  const feedPosts = (posts || []).filter(
    (post) => !deletedPostIds.includes(post.id)
  )

  function handleDeletePost(postId) {
    setDeletedPostIds((current) =>
      current.includes(postId) ? current : [...current, postId]
    )
  }

  if (!feedPosts.length) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm dark:border-[#009B77]/20 dark:bg-[#014421]">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#009B77]/10 text-2xl text-[#009B77] dark:text-[#65D9B8]">
          ✦
        </div>

        <h3 className="font-semibold text-gray-900 dark:text-white">
          Your feed is getting started
        </h3>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Be the first to share something with the TalentLink community.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {feedPosts.map((post) => (
        <PostCard
          key={`${post.id}-${post.likedByMe ? 'liked' : 'unliked'}-${post.likeCount || 0}-${post.commentCount || 0}`}
          post={post}
          currentUserId={currentUserId}
          onDelete={handleDeletePost}
        />
      ))}
    </div>
  )
}
