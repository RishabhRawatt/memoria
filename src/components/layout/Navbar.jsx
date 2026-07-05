import { Camera, Upload, LogOut, Settings } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAdmin } from '../../hooks/useAdmin'

export function Navbar({ onUploadClick }) {
  const { isAdmin, logout } = useAdmin()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 bg-[#0f0f0f] border-b border-[#1a1a1a]">
      <div className="max-w-screen-xl mx-auto px-5 h-14 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center">
            <Camera className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-semibold text-base text-white tracking-tight">
            Memoria
          </span>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {isAdmin ? (
            <>
              {/* Admin: Upload + Logout */}
              <button
                onClick={onUploadClick}
                id="nav-upload-btn"
                className="btn btn-dark text-sm px-4 py-2"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload
              </button>

              <button
                onClick={handleLogout}
                id="nav-logout-btn"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#555] hover:text-white hover:bg-[#1a1a1a] transition-colors"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            /* Public: small discreet admin link */
            <Link
              to="/admin"
              id="nav-admin-link"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#2a2a2a] hover:text-[#555] transition-colors"
              title="Admin"
            >
              <Settings className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
