import { SignIn } from '@clerk/clerk-react'
import { useLocation } from 'react-router-dom'

export function SignInForm() {
  const location = useLocation()

  const from = location.state?.from?.pathname || '/dashboard'

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 rounded-lg bg-emerald-600 flex items-center justify-center">
            <span className="text-white font-bold text-xl">AI</span>
          </div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Access your AI-powered mock interview platform
          </p>
        </div>
        
        <div className="flex justify-center">
          <SignIn 
            appearance={{
              elements: {
                formButtonPrimary: 'bg-emerald-600 hover:bg-emerald-700 text-sm normal-case',
                card: 'shadow-lg',
                headerTitle: 'hidden',
                headerSubtitle: 'hidden',
                socialButtonsBlockButton: 'border-gray-300 text-gray-700 hover:bg-gray-50',
                formFieldInput: 'border-gray-300 focus:border-emerald-500 focus:ring-emerald-500',
                footerActionLink: 'text-emerald-600 hover:text-emerald-700'
              }
            }}
            redirectUrl={from}
            afterSignInUrl={from}
          />
        </div>
      </div>
    </div>
  )
}
