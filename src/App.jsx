import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { GalleryPage } from './pages/GalleryPage'
import { LoginPage } from './pages/LoginPage'
import { ROUTES } from './constants/config'

/**
 * Gallery is fully public — no auth guard on '/'.
 * Only /login and /admin lead to the admin sign-in page.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public gallery — always accessible */}
        <Route path={ROUTES.GALLERY} element={<GalleryPage />} />

        {/* Admin login — both /login and /admin work */}
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path="/admin" element={<LoginPage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to={ROUTES.GALLERY} replace />} />
      </Routes>

      {/* Global toast notifications */}
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#1a1a1a',
            color: '#f0f0f0',
            border: '1px solid #2a2a2a',
            borderRadius: '10px',
            fontSize: '13px',
            padding: '10px 14px',
          },
          success: { iconTheme: { primary: '#34d399', secondary: '#1a1a1a' } },
          error:   { iconTheme: { primary: '#f87171', secondary: '#1a1a1a' } },
          loading: { iconTheme: { primary: '#a78bfa', secondary: '#1a1a1a' } },
        }}
      />
    </BrowserRouter>
  )
}
