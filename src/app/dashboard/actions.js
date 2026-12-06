
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { randomUUID } from 'crypto'

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function validOptionalUrl(value, label) {
  if (!value) return null

  try {
    const url = new URL(value)

    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new Error()
    }

    return url.toString()
  } catch {
    throw new Error(
      `${label} must be a valid URL starting with https:// or http://.`
    )
  }
}

// Verify the JWT locally and obtain the authenticated user's ID.
async function getAuthenticatedUser(supabase) {
  const { data, error } = await supabase.auth.getClaims()

  if (error || !data?.claims?.sub) {
    return null
  }

  return { id: data.claims.sub }
}

/* ------------------------------
   PROFILE UPDATE
------------------------------ */

export async function updateProfile(formData) {
  const supabase = await createClient()
  const user = await getAuthenticatedUser(supabase)

  if (!user) {
    return { success: false, error: 'Please log in first.' }
  }

  const { data: currentUser, error: userError } = await supabase
    .from('users')
    .select('id, role, profile_picture_url')
    .eq('id', user.id)
    .single()

  if (userError || !currentUser) {
    return { success: false, error: 'Could not load your account.' }
  }

  const firstName = cleanText(formData.get('first_name'))
  const lastName = cleanText(formData.get('last_name'))
  const headline = cleanText(formData.get('headline')) || null
  const location = cleanText(formData.get('location')) || null

  const contactEmail = cleanText(formData.get('contact_email'))
  const phone = cleanText(formData.get('phone'))
  const whatsappNumber = cleanText(formData.get('whatsapp_number'))

  if (!firstName || !lastName) {
    return {
      success: false,
      error: 'First name and last name are required.',
    }
  }

  if (firstName.length > 80 || lastName.length > 80) {
    return {
      success: false,
      error: 'Names cannot exceed 80 characters.',
    }
  }

  if (headline && headline.length > 150) {
    return {
      success: false,
      error: 'Headline cannot exceed 150 characters.',
    }
  }

  if (location && location.length > 120) {
    return {
      success: false,
      error: 'Location cannot exceed 120 characters.',
    }
  }

  if (
    contactEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)
  ) {
    return {
      success: false,
      error: 'Enter a valid contact email address.',
    }
  }

  if (contactEmail.length > 254) {
    return {
      success: false,
      error: 'Contact email is too long.',
    }
  }

  if (phone.length > 30 || whatsappNumber.length > 30) {
    return {
      success: false,
      error: 'Phone numbers cannot exceed 30 characters.',
    }
  }

  let candidateData = null
  let employerData = null
  let oldCompanyLogoUrl = null

  if (currentUser.role === 'candidate') {
    const skills = cleanText(formData.get('skills'))
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean)

    const experienceValue = cleanText(
      formData.get('experience_years')
    )

    const experienceYears =
      experienceValue === '' ? null : Number(experienceValue)

    if (
      experienceYears !== null &&
      (!Number.isInteger(experienceYears) ||
        experienceYears < 0 ||
        experienceYears > 80)
    ) {
      return {
        success: false,
        error: 'Enter a valid number of years of experience.',
      }
    }

    if (
      skills.length > 30 ||
      skills.some((skill) => skill.length > 50)
    ) {
      return {
        success: false,
        error: 'Add no more than 30 skills, each up to 50 characters.',
      }
    }

    try {
      candidateData = {
        user_id: user.id,
        skills,
        experience_years: experienceYears,
        education: cleanText(formData.get('education')) || null,
        portfolio_url: validOptionalUrl(
          cleanText(formData.get('portfolio_url')),
          'Portfolio URL'
        ),
        linkedin_url: validOptionalUrl(
          cleanText(formData.get('linkedin_url')),
          'LinkedIn URL'
        ),
        updated_at: new Date().toISOString(),
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  } else if (currentUser.role === 'employer') {
    const companyName = cleanText(formData.get('company_name'))

    const companyDescription =
      cleanText(formData.get('company_description')) || null

    const companyWebsite = cleanText(
      formData.get('company_website')
    )

    const industry = cleanText(formData.get('industry')) || null
    const companySize = cleanText(formData.get('company_size')) || null

    if (!companyName) {
      return {
        success: false,
        error: 'Company name is required.',
      }
    }

    if (companyName.length > 150) {
      return {
        success: false,
        error: 'Company name is too long.',
      }
    }

    try {
      const { data: existingCompany } = await supabase
        .from('employer_profiles')
        .select('company_logo_url')
        .eq('user_id', user.id)
        .maybeSingle()

      oldCompanyLogoUrl =
        existingCompany?.company_logo_url || null

      employerData = {
        user_id: user.id,
        company_name: companyName,
        company_description: companyDescription,
        company_website: validOptionalUrl(
          companyWebsite,
          'Company website'
        ),
        industry,
        company_size: companySize,
        updated_at: new Date().toISOString(),
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  } else {
    return {
      success: false,
      error: 'Unsupported account type.',
    }
  }

  const profileImage = formData.get('profile_picture')
  const companyLogo = formData.get('company_logo')

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ]

  async function uploadImage(file, label) {
    if (!file || typeof file.size !== 'number' || file.size === 0) {
      return { url: null, path: null }
    }

    if (!allowedTypes.includes(file.type)) {
      throw new Error(`${label} must be a JPG, PNG or WebP image.`)
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error(`${label} cannot exceed 5MB.`)
    }

    const extension = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }[file.type]

    const path = `${user.id}/${randomUUID()}.${extension}`

    const { error } = await supabase.storage
      .from('profile-images')
      .upload(path, file, {
        contentType: file.type,
        cacheControl: '31536000',
        upsert: false,
      })

    if (error) throw new Error(error.message)

    const { data } = supabase.storage
      .from('profile-images')
      .getPublicUrl(path)

    return { url: data.publicUrl, path }
  }

  function getOwnedImagePath(url) {
    if (!url) return null

    try {
      const parsed = new URL(url)

      const marker =
        '/storage/v1/object/public/profile-images/'

      const index = parsed.pathname.indexOf(marker)

      if (index === -1) return null

      const path = decodeURIComponent(
        parsed.pathname.slice(index + marker.length)
      )

      return path.startsWith(`${user.id}/`) ? path : null
    } catch {
      return null
    }
  }

  let newProfileImage = null
  let newCompanyLogo = null

  try {
    newProfileImage = await uploadImage(
      profileImage,
      'Profile picture'
    )

    if (currentUser.role === 'employer') {
      newCompanyLogo = await uploadImage(
        companyLogo,
        'Company logo'
      )
    }
  } catch (error) {
    const paths = [
      newProfileImage?.path,
      newCompanyLogo?.path,
    ].filter(Boolean)

    if (paths.length) {
      await supabase.storage
        .from('profile-images')
        .remove(paths)
    }

    return { success: false, error: error.message }
  }

  if (newCompanyLogo?.url) {
    employerData.company_logo_url = newCompanyLogo.url
  } else if (employerData) {
    employerData.company_logo_url = oldCompanyLogoUrl
  }

  // Save role-specific information first.
  if (candidateData) {
    const { error } = await supabase
      .from('candidate_profiles')
      .upsert(candidateData, { onConflict: 'user_id' })

    if (error) {
      const paths = [
        newProfileImage?.path,
        newCompanyLogo?.path,
      ].filter(Boolean)

      if (paths.length) {
        await supabase.storage
          .from('profile-images')
          .remove(paths)
      }

      return { success: false, error: error.message }
    }
  }

  if (employerData) {
    const { error } = await supabase
      .from('employer_profiles')
      .upsert(employerData, { onConflict: 'user_id' })

    if (error) {
      const paths = [
        newProfileImage?.path,
        newCompanyLogo?.path,
      ].filter(Boolean)

      if (paths.length) {
        await supabase.storage
          .from('profile-images')
          .remove(paths)
      }

      return { success: false, error: error.message }
    }
  }

  // Save the main user record, including contact information.
  const userUpdate = {
    first_name: firstName,
    last_name: lastName,
    headline,
    location,
    contact_email: contactEmail || null,
    phone: phone || null,
    whatsapp_number: whatsappNumber || null,
    ...(newProfileImage?.url
      ? { profile_picture_url: newProfileImage.url }
      : {}),
  }

  const { error: updateError } = await supabase
    .from('users')
    .update(userUpdate)
    .eq('id', user.id)

  if (updateError) {
    const paths = [
      newProfileImage?.path,
      newCompanyLogo?.path,
    ].filter(Boolean)

    if (paths.length) {
      await supabase.storage
        .from('profile-images')
        .remove(paths)
    }

    return { success: false, error: updateError.message }
  }

  // Remove replaced images from storage.
  const oldPaths = [
    newProfileImage?.url
      ? getOwnedImagePath(currentUser.profile_picture_url)
      : null,
    newCompanyLogo?.url
      ? getOwnedImagePath(oldCompanyLogoUrl)
      : null,
  ].filter(Boolean)

  if (oldPaths.length) {
    await supabase.storage
      .from('profile-images')
      .remove(oldPaths)
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/profile')
  revalidatePath('/profile', 'layout')
  revalidatePath('/connections')

  return {
    success: true,
    message: 'Your profile has been updated.',
  }
}

/* ------------------------------
   CONNECTIONS
------------------------------ */

export async function sendConnectionRequest(receiverId) {
  const supabase = await createClient()
  const user = await getAuthenticatedUser(supabase)

  if (!user) {
    return { success: false, error: 'Please log in first.' }
  }

  if (!receiverId || receiverId === user.id) {
    return {
      success: false,
      error: 'You cannot connect with yourself.',
    }
  }

  const { data: existing, error: lookupError } = await supabase
    .from('connections')
    .select('id, sender_id, receiver_id, status')
    .or(
      `and(sender_id.eq.${user.id},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${user.id})`
    )
    .maybeSingle()

  if (lookupError) {
    return { success: false, error: lookupError.message }
  }

  if (existing?.status === 'accepted') {
    return { success: false, error: 'You are already connected.' }
  }

  if (existing?.status === 'pending') {
    return {
      success: false,
      error: 'A connection request is already pending.',
    }
  }

  if (existing?.status === 'rejected') {
    if (existing.sender_id !== user.id) {
      return {
        success: false,
        error: 'This request was previously declined.',
      }
    }

    const { error } = await supabase
      .from('connections')
      .delete()
      .eq('id', existing.id)

    if (error) {
      return { success: false, error: error.message }
    }
  }

  const { data: newRequest, error: insertError } = await supabase
    .from('connections')
    .insert({
      sender_id: user.id,
      receiver_id: receiverId,
      status: 'pending',
    })
    .select('id')
    .single()

  if (insertError) {
    return { success: false, error: insertError.message }
  }

  revalidatePath('/connections')
  revalidatePath('/dashboard')

  return { success: true, requestId: newRequest.id }
}

export async function respondToConnectionRequest(requestId, response) {
  const supabase = await createClient()
  const user = await getAuthenticatedUser(supabase)

  if (!user) {
    return { success: false, error: 'Please log in first.' }
  }

  if (!['accepted', 'rejected'].includes(response)) {
    return { success: false, error: 'Invalid response.' }
  }

  const { data, error } = await supabase
    .from('connections')
    .update({
      status: response,
      updated_at: new Date().toISOString(),
    })
    .eq('id', requestId)
    .eq('receiver_id', user.id)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle()

  if (error) {
    return { success: false, error: error.message }
  }

  if (!data) {
    return {
      success: false,
      error: 'Request not found or already handled.',
    }
  }

  revalidatePath('/connections')
  revalidatePath('/dashboard')

  return { success: true }
}

export async function cancelConnectionRequest(requestId) {
  const supabase = await createClient()
  const user = await getAuthenticatedUser(supabase)

  if (!user) {
    return { success: false, error: 'Please log in first.' }
  }

  const { data, error } = await supabase
    .from('connections')
    .delete()
    .eq('id', requestId)
    .eq('sender_id', user.id)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle()

  if (error) {
    return { success: false, error: error.message }
  }

  if (!data) {
    return {
      success: false,
      error: 'Pending request not found.',
    }
  }

  revalidatePath('/connections')
  revalidatePath('/dashboard')

  return { success: true }
}

export async function removeConnection(connectionId) {
  const supabase = await createClient()
  const user = await getAuthenticatedUser(supabase)

  if (!user) {
    return { success: false, error: 'Please log in first.' }
  }

  const { data, error } = await supabase
    .from('connections')
    .delete()
    .eq('id', connectionId)
    .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .select('id')
    .maybeSingle()

  if (error) {
    return { success: false, error: error.message }
  }

  if (!data) {
    return { success: false, error: 'Connection not found.' }
  }

  revalidatePath('/connections')
  revalidatePath('/dashboard')

  return { success: true }
}

export async function searchPublicProfiles(searchTerm) {
  const supabase = await createClient()
  const user = await getAuthenticatedUser(supabase)

  if (!user) {
    return {
      success: false,
      error: 'Please log in first.',
      people: [],
    }
  }

  const term = cleanText(searchTerm)

  if (term.length < 2) {
    return {
      success: true,
      people: [],
    }
  }

  const { data, error } = await supabase.rpc(
    'search_public_profiles',
    { search_term: term }
  )

  if (error) {
    console.error('Profile search error:', error.message)

    return {
      success: false,
      error: error.message,
      people: [],
    }
  }

  return {
    success: true,
    people: data || [],
  }
}

/* ------------------------------
   POSTS
------------------------------ */

export async function createPost(formData) {
  const supabase = await createClient()
  const user = await getAuthenticatedUser(supabase)

  if (!user) {
    return { success: false, error: 'Please log in first.' }
  }

  const content = cleanText(formData.get('content'))
  const image = formData.get('image')

  if (
    !content &&
    (!image || typeof image.size !== 'number' || image.size === 0)
  ) {
    return {
      success: false,
      error: 'Write something before publishing.',
    }
  }

  if (content.length > 3000) {
    return {
      success: false,
      error: 'Your post cannot exceed 3000 characters.',
    }
  }

  let imageUrl = null
  let imagePath = null

  if (
    image &&
    typeof image.size === 'number' &&
    image.size > 0
  ) {
    const extensions = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }

    const extension = extensions[image.type]

    if (!extension) {
      return {
        success: false,
        error: 'Only JPG, PNG and WebP images are allowed.',
      }
    }

    if (image.size > 5 * 1024 * 1024) {
      return {
        success: false,
        error: 'Image size cannot exceed 5MB.',
      }
    }

    imagePath = `${user.id}/posts/${randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('profile-images')
      .upload(imagePath, image, {
        contentType: image.type,
        cacheControl: '31536000',
        upsert: false,
      })

    if (uploadError) {
      return {
        success: false,
        error: uploadError.message,
      }
    }

    const { data } = supabase.storage
      .from('profile-images')
      .getPublicUrl(imagePath)

    imageUrl = data.publicUrl
  }

  const { error } = await supabase.from('posts').insert({
    user_id: user.id,
    content,
    image_url: imageUrl,
  })

  if (error) {
    if (imagePath) {
      const { error: cleanupError } = await supabase.storage
        .from('profile-images')
        .remove([imagePath])

      if (cleanupError) {
        console.error(
          'Error cleaning up post image:',
          cleanupError.message
        )
      }
    }

    return { success: false, error: error.message }
  }

  revalidatePath('/dashboard')
  revalidatePath('/profile', 'layout')

  return { success: true, error: '' }
}

export async function togglePostLike(postId) {
  const supabase = await createClient()
  const user = await getAuthenticatedUser(supabase)

  if (!user) {
    return { success: false, error: 'Please log in first.' }
  }

  const { data: existing, error: lookupError } = await supabase
    .from('post_likes')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (lookupError) {
    return { success: false, error: lookupError.message }
  }

  if (existing) {
    const { error } = await supabase
      .from('post_likes')
      .delete()
      .eq('id', existing.id)
      .eq('user_id', user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath('/dashboard')
    return { success: true, liked: false }
  }

  const { error } = await supabase.from('post_likes').insert({
    post_id: postId,
    user_id: user.id,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true, liked: true }
}

export async function deletePost(postId) {
  const supabase = await createClient()
  const user = await getAuthenticatedUser(supabase)

  if (!user) {
    return { success: false, error: 'Please log in first.' }
  }

  const { data, error } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId)
    .eq('user_id', user.id)
    .select('id')
    .maybeSingle()

  if (error) {
    return { success: false, error: error.message }
  }

  if (!data) {
    return {
      success: false,
      error: 'Post not found or you cannot delete it.',
    }
  }

  revalidatePath('/dashboard')
  revalidatePath('/profile', 'layout')

  return { success: true }
}

/* ------------------------------
   COMMENTS
------------------------------ */

export async function addComment(postId, content) {
  const supabase = await createClient()
  const user = await getAuthenticatedUser(supabase)

  if (!user) {
    return { success: false, error: 'Please log in first.' }
  }

  const cleanContent = cleanText(content)

  if (!cleanContent) {
    return {
      success: false,
      error: 'Comment cannot be empty.',
    }
  }

  if (cleanContent.length > 1000) {
    return {
      success: false,
      error: 'Comment cannot exceed 1000 characters.',
    }
  }

  const { error } = await supabase.from('comments').insert({
    post_id: postId,
    user_id: user.id,
    content: cleanContent,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function getPostComments(postId) {
  const supabase = await createClient()
  const user = await getAuthenticatedUser(supabase)

  if (!user) {
    return {
      success: false,
      error: 'Please log in first.',
      comments: [],
    }
  }

  const { data: comments, error } = await supabase
    .from('comments')
    .select('id, post_id, user_id, content, created_at')
    .eq('post_id', postId)
    .order('created_at', { ascending: true })

  if (error) {
    return {
      success: false,
      error: error.message,
      comments: [],
    }
  }

  if (!comments?.length) {
    return { success: true, comments: [] }
  }

  const authorIds = [
    ...new Set(comments.map((comment) => comment.user_id)),
  ]

  const { data: authors, error: authorError } = await supabase.rpc(
    'get_public_profiles',
    { profile_ids: authorIds }
  )

  if (authorError) {
    return {
      success: false,
      error: authorError.message,
      comments: [],
    }
  }

  const authorMap = new Map(
    (authors || []).map((author) => [author.id, author])
  )

  return {
    success: true,
    comments: comments.map((comment) => ({
      ...comment,
      author: authorMap.get(comment.user_id) || null,
    })),
  }
}

export async function deleteComment(commentId) {
  const supabase = await createClient()
  const user = await getAuthenticatedUser(supabase)

  if (!user) {
    return { success: false, error: 'Please log in first.' }
  }

  const { data, error } = await supabase
    .from('comments')
    .delete()
    .eq('id', commentId)
    .eq('user_id', user.id)
    .select('id')
    .maybeSingle()

  if (error) {
    return { success: false, error: error.message }
  }

  if (!data) {
    return {
      success: false,
      error: 'Comment not found or you cannot delete it.',
    }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

/* ------------------------------
   LOGOUT
------------------------------ */

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

/* ------------------------------
   COMPANY PROFILE
------------------------------ */

export async function updateCompanyProfile(formData) {
  const supabase = await createClient()

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims()

  const user = claimsData?.claims?.sub
    ? { id: claimsData.claims.sub }
    : null

  if (authError || !user) {
    return { error: 'You must be logged in.' }
  }

  const { data: account } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (account?.role !== 'employer') {
    return {
      error: 'Only employers can manage company profiles.',
    }
  }

  const companyName = String(
    formData.get('company_name') || ''
  ).trim()

  const description = String(
    formData.get('company_description') || ''
  ).trim()

  const website = String(
    formData.get('company_website') || ''
  ).trim()

  const industry = String(
    formData.get('industry') || ''
  ).trim()

  const companySize = String(
    formData.get('company_size') || ''
  ).trim()

  const location = String(
    formData.get('company_location') || ''
  ).trim()

  if (!companyName) {
    return { error: 'Company name is required.' }
  }

  if (website) {
    try {
      const parsed = new URL(website)

      if (!['http:', 'https:'].includes(parsed.protocol)) {
        return { error: 'Enter a valid company website.' }
      }
    } catch {
      return { error: 'Enter a valid company website.' }
    }
  }

  let logoUrl = null

  const logo = formData.get('company_logo')

  if (
    logo &&
    typeof logo !== 'string' &&
    logo.size > 0
  ) {
    if (!logo.type.startsWith('image/')) {
      return { error: 'Company logo must be an image.' }
    }

    if (logo.size > 5 * 1024 * 1024) {
      return {
        error: 'Company logo must be smaller than 5MB.',
      }
    }

    const extension =
      logo.name.split('.').pop()?.toLowerCase() || 'png'

    const filePath =
      `${user.id}/company-${randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('profile-images')
      .upload(filePath, logo, {
        cacheControl: '3600',
        upsert: false,
        contentType: logo.type,
      })

    if (uploadError) {
      return {
        error: `Logo upload failed: ${uploadError.message}`,
      }
    }

    const { data: publicUrlData } = supabase.storage
      .from('profile-images')
      .getPublicUrl(filePath)

    logoUrl = publicUrlData.publicUrl
  }

  const updates = {
    user_id: user.id,
    company_name: companyName,
    company_description: description || null,
    company_website: website || null,
    industry: industry || null,
    company_size: companySize || null,
    company_location: location || null,
  }

  if (logoUrl) {
    updates.company_logo_url = logoUrl
  }

  const { error: saveError } = await supabase
    .from('employer_profiles')
    .upsert(updates, { onConflict: 'user_id' })

  if (saveError) {
    return { error: saveError.message }
  }

  revalidatePath('/dashboard/company')
  revalidatePath(`/company/${user.id}`)
  revalidatePath('/dashboard')

  return { success: true }
}
