import { useAuth } from '@clerk/clerk-react'
import { Navigate, useLocation } from 'react-router-dom'
import { Loader } from '@/components/shared/Loader'

interface ProtectedRouteProps {
  children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isSignedIn, isLoaded } = useAuth()
  const location = useLocation()

  if (!isLoaded) {
    return <Loader size="lg" text="Loading..." />
  }

  if (!isSignedIn) {
    // Redirect to sign-in page with return URL
    return <Navigate to="/sign-in" state={{ from: location }} replace />
  }

  return <>{children}</>
}
