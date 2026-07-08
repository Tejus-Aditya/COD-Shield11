import { Link } from 'react-router-dom'
import { ShieldQuestion } from 'lucide-react'
import Button from '../components/ui/Button'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-gray-50 dark:bg-slate-950">
      <div className="w-16 h-16 rounded-2xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-500 mb-5">
        <ShieldQuestion size={32} />
      </div>
      <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">404</h1>
      <p className="text-gray-500 dark:text-gray-400 mt-2 mb-6">The page you're looking for doesn't exist.</p>
      <Link to="/dashboard">
        <Button>Back to Dashboard</Button>
      </Link>
    </div>
  )
}
