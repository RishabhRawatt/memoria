import { supabase } from './supabase'

/**
 * Fetch all photos for the authenticated user.
 * @returns {{ data: Array, error: Error|null }}
 */
export async function fetchPhotos() {
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .order('uploaded_at', { ascending: false })

  return { data, error }
}

/**
 * Insert a new photo record.
 * Automatically stamps user_id from the current session so the RLS
 * policy (auth.uid() = user_id) is satisfied.
 * @param {Object} photoPayload
 * @returns {{ data: Object, error: Error|null }}
 */
export async function createPhoto(photoPayload) {
  const { data: { user } } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('photos')
    .insert([{ ...photoPayload, user_id: user?.id }])
    .select()
    .single()

  return { data, error }
}

/**
 * Update an existing photo record.
 * @param {string} id
 * @param {Object} updates
 * @returns {{ data: Object, error: Error|null }}
 */
export async function updatePhoto(id, updates) {
  const { data, error } = await supabase
    .from('photos')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  return { data, error }
}

/**
 * Delete a photo record.
 * @param {string} id
 * @returns {{ error: Error|null }}
 */
export async function deletePhoto(id) {
  const { error } = await supabase.from('photos').delete().eq('id', id)
  return { error }
}

/**
 * Fetch a single photo by id.
 * @param {string} id
 * @returns {{ data: Object, error: Error|null }}
 */
export async function fetchPhotoById(id) {
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('id', id)
    .single()

  return { data, error }
}
