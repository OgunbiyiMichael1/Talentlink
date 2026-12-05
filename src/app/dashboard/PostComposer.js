
'use client'

import { useEffect, useRef, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { createPost } from './actions'
import LoadingSpinner from '../LoadingSpinner'

function PublishButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="flex items-center gap-2 rounded-lg bg-[#009B77] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#008568] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending && <LoadingSpinner />}
      {pending ? 'Publishing...' : 'Publish'}
    </button>
  )
}

export default function PostComposer() {
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)
  const formRef = useRef(null)

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview.url)
      }
    }
  }, [preview])

  function handleImageChange(event) {
    const file = event.target.files?.[0]

    setError('')
    setPreview(null)

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Only JPG, PNG and WebP images are allowed.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size cannot exceed 5MB.')
      event.target.value = ''
      return
    }

    setPreview({
      url: URL.createObjectURL(file),
      name: file.name,
    })
  }

  async function handleCreatePost(formData) {
    setError('')

    const result = await createPost(formData)

    if (!result?.success) {
      setError(result?.error || 'Could not publish your post.')
      return
    }

    formRef.current?.reset()
    setPreview(null)
  }

  function removeImage() {
    setPreview(null)
    setError('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-[#009B77]/20 dark:bg-[#014421]">
      <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
        Share something with your network
      </h2>

      <form ref={formRef} action={handleCreatePost}>
        <textarea
          name="content"
          maxLength={3000}
          placeholder="What's happening in your professional world?"
          className="min-h-28 w-full resize-y rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-900 outline-none focus:border-[#009B77] dark:border-white/10 dark:bg-[#022F1F] dark:text-white"
        />

        {preview && (
          <div className="relative mt-4 overflow-hidden rounded-xl border border-gray-200 dark:border-white/10">
            <img
              src={preview.url}
              alt="Selected post image preview"
              className="max-h-[350px] w-full bg-gray-50 object-contain dark:bg-[#022F1F]"
            />

            <div className="flex items-center justify-between gap-3 bg-gray-50 px-3 py-2 dark:bg-[#022F1F]">
              <p className="truncate text-xs text-gray-600 dark:text-gray-300">
                {preview.name}
              </p>

              <button
                type="button"
                onClick={removeImage}
                className="shrink-0 text-sm font-medium text-red-500 hover:text-red-700"
              >
                Remove image
              </button>
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-500">
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="cursor-pointer text-sm font-medium text-[#009B77] hover:text-[#007f62]">
            <span>+ Add image</span>

            <input
              ref={fileInputRef}
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>

          <PublishButton />
        </div>

        <p className="mt-3 text-xs text-gray-400">
          JPG, PNG or WebP. Maximum image size: 5MB.
        </p>
      </form>
    </div>
  )
}
