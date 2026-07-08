import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, ShieldCheck, Mail, Lock, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'

export default function Login() {
  const { isAuthenticated, login, loginWithGoogle } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [forgotOpen, setForgotOpen] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  const validate = () => {
    const next: { email?: string; password?: string } = {}
    if (!email.trim()) next.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) next.email = 'Enter a valid email'
    if (!password.trim()) next.password = 'Password is required'
    else if (password.length < 4) next.password = 'Password is too short'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await login(email, password, remember)
      showToast('Welcome back! Login successful.', 'success')
      navigate('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setGoogleLoading(true)
    try {
      await loginWithGoogle()
      showToast('Signed in with Google (demo mode).', 'success')
      navigate('/dashboard')
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary-50 via-white to-primary-100 dark:from-slate-950 dark:via-slate-950 dark:to-primary-950 px-4">
      <div className="absolute top-[-6rem] left-[-6rem] w-96 h-96 bg-primary-300/40 rounded-full blur-3xl animate-blob" />
      <div className="absolute bottom-[-6rem] right-[-6rem] w-96 h-96 bg-primary-500/30 rounded-full blur-3xl animate-blob" style={{ animationDelay: '4s' }} />
      <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-purple-300/30 rounded-full blur-3xl animate-blob" style={{ animationDelay: '2s' }} />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative w-full max-w-md glass rounded-3xl shadow-soft p-8"
      >
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-primary-500 flex items-center justify-center text-white shadow-soft mb-3">
            <ShieldCheck size={28} />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">COD Shield AI</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5 max-w-xs">
            AI-powered COD risk intelligence for modern logistics teams
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-300">Email</label>
            <div className="relative mt-1">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl border bg-white/70 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 ${errors.email ? 'border-red-400' : 'border-gray-200 dark:border-slate-700'}`}
              />
            </div>
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-300">Password</label>
            <div className="relative mt-1">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full pl-9 pr-9 py-2.5 rounded-xl border bg-white/70 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 ${errors.password ? 'border-red-400' : 'border-gray-200 dark:border-slate-700'}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="rounded accent-primary-500" />
              Remember me
            </label>
            <button type="button" onClick={() => setForgotOpen(true)} className="text-primary-600 dark:text-primary-400 font-medium">
              Forgot password?
            </button>
          </div>

          <Button type="submit" fullWidth loading={loading} icon={<ArrowRight size={16} />}>
            Sign In
          </Button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-gray-200 dark:bg-slate-700" />
          <span className="text-xs text-gray-400">OR</span>
          <div className="flex-1 h-px bg-gray-200 dark:bg-slate-700" />
        </div>

        <Button variant="outline" fullWidth loading={googleLoading} onClick={handleGoogle} type="button">
          <svg width="16" height="16" viewBox="0 0 24 24" className="mr-1">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.6 5.6 0 0 1-2.42 3.68v3h3.93c2.3-2.12 3.51-5.13 3.51-8.92Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.96-1.06 7.95-2.87l-3.93-3c-1.08.72-2.47 1.16-4.02 1.16-3.1 0-5.73-2.09-6.66-4.9H1.28v3.09A11.996 11.996 0 0 0 12 24Z" />
            <path fill="#FBBC05" d="M5.34 14.39a7.14 7.14 0 0 1 0-4.78V6.52H1.28a12.01 12.01 0 0 0 0 10.96l4.06-3.09Z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.28 6.52l4.06 3.09C6.27 6.8 8.9 4.75 12 4.75Z" />
          </svg>
          Continue with Google
        </Button>

        <p className="text-center text-xs text-gray-400 mt-6">
          Demo mode — any email &amp; password combination will work.
        </p>
      </motion.div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset your password"
        footer={
          <Button
            onClick={() => {
              setForgotOpen(false)
              showToast(`Password reset link sent to ${forgotEmail || 'your email'} (simulated).`, 'success')
              setForgotEmail('')
            }}
          >
            Send reset link
          </Button>
        }
      >
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
          Enter your email address and we'll send a password reset link (simulated for this demo).
        </p>
        <input
          type="email"
          value={forgotEmail}
          onChange={(e) => setForgotEmail(e.target.value)}
          placeholder="you@company.com"
          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
        />
      </Modal>
    </div>
  )
}
