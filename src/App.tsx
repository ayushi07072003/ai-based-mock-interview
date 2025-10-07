import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/components/auth/AuthProvider'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { Toaster } from '@/components/ui/toaster'
import { HomePage } from '@/pages/HomePage'
import { DashboardPage } from '@/pages/DashboardPage'
import { InterviewPage } from '@/pages/InterviewPage'
import { FeedbackPage } from '@/pages/FeedbackPage'
import InterviewViewPage from '@/pages/InterviewViewPage'
import { GeminiDebugPage } from '@/pages/GeminiDebugPage'
import { SignInForm } from '@/components/auth/SignInForm'
import { SignUpForm } from '@/components/auth/SignUpForm'
import { NotFoundPage } from '@/pages/NotFoundPage'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-background">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/sign-in" element={<SignInForm />} />
            <Route path="/sign-up" element={<SignUpForm />} />
            
            {/* Protected Routes */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/interview/:id" 
              element={
                <ProtectedRoute>
                  <InterviewPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/interview/:id/view" 
              element={
                <ProtectedRoute>
                  <InterviewViewPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/interview/:id/feedback" 
              element={
                <ProtectedRoute>
                  <FeedbackPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Catch all route */}
            <Route path="/404" element={<NotFoundPage />} />
            {/* Debug routes (dev only) */}
            <Route path="/__debug/gemini" element={<GeminiDebugPage />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
          
          <Toaster />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
