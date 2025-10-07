import { ClerkProvider } from '@clerk/clerk-react'
import { getClerkPublishableKey } from '@/config/lib/clerk'

interface AuthProviderProps {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const publishableKey = getClerkPublishableKey()

  if (!publishableKey) {
    throw new Error('Missing Clerk publishable key')
  }

  return (
    <ClerkProvider publishableKey={publishableKey}>
      {children}
    </ClerkProvider>
  )
}
