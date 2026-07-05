import { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'

/**
 * Tracks whether the current visitor is the admin (logged-in owner).
 * The gallery is always public — only admin gets edit controls.
 */
export function useAdmin() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check existing session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAdmin(!!session?.user)
      setLoading(false)
    })

    // Listen for login / logout
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setIsAdmin(!!session?.user)
    })

    return () => subscription.unsubscribe()
  }, [])

  const logout = async () => {
    await supabase.auth.signOut()
  }

  return { isAdmin, loading, logout }
}
