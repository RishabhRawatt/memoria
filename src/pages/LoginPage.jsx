import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Camera, Mail, Lock, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react'
import { supabase } from '../services/supabase'
import { PageWrapper } from '../components/layout/PageWrapper'
import { useAdmin } from '../hooks/useAdmin'
import { Navigate } from 'react-router-dom'

export function LoginPage() {
  const navigate = useNavigate()
  const { isAdmin } = useAdmin()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Already logged in → redirect to gallery
  if (isAdmin) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    if (err) {
      setError('Invalid email or password.')
    } else {
      navigate('/')
    }
    setLoading(false)
  }

  return (
    <PageWrapper>
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-sm">

          {/* Back to gallery */}
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[#555] hover:text-white text-xs mb-8 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to gallery
          </Link>

          {/* Logo */}
          <motion.div
            className="flex flex-col items-center mb-8"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center mb-3">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <h1 className="font-display font-semibold text-2xl text-white">Admin</h1>
            <p className="text-[#555] text-sm mt-1">Sign in to manage the gallery</p>
          </motion.div>

          {/* Card */}
          <motion.div
            className="bg-[#111] border border-[#1f1f1f] rounded-2xl p-6"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#555] pointer-events-none" />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-clean pl-9"
                  id="login-email"
                  autoFocus
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#555] pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-clean pl-9 pr-9"
                  id="login-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555] hover:text-white transition-colors"
                >
                  {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>

              {error && (
                <p className="text-rose-400 text-xs">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn btn-dark w-full justify-center py-2.5"
                id="auth-submit"
              >
                {loading
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : 'Sign in'
                }
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </PageWrapper>
  )
}
