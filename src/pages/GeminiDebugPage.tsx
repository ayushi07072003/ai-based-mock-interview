import { useState } from 'react'
import { geminiService } from '@/services/gemini.service'
import { Button } from '@/components/ui/button'

export function GeminiDebugPage() {
  const [loading, setLoading] = useState(false)
  const [raw, setRaw] = useState<Record<string, any> | null>(null)
  const [questions, setQuestions] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)

  const runTest = async () => {
    setLoading(true)
    setError(null)
    setRaw(null)
    setQuestions([])

    try {
      // try testConnection first
  const ok = await geminiService.testConnection()
  setRaw((prev) => ({ ...(prev || {}), testConnection: ok }))

      const request = {
        interviewId: 'debug-1',
        jobDescription: 'Debugging prompt generation',
        requirements: ['Write solid unit tests', 'Design systems'],
        skills: ['mysql', 'performance', 'schema design'],
        experienceLevel: 'mid',
        interviewType: 'technical',
        questionCount: 5,
      }

      const qs = await geminiService.generateQuestions(request as any)
  setQuestions(qs)
  setRaw((prev) => ({ ...(prev || {}), generatedCount: qs.length }))
    } catch (e: any) {
      setError(e?.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Gemini Debug</h1>
      <p className="mb-4">Use this page to trigger question generation and inspect the raw output & fallback behavior.</p>
      <div className="space-x-2 mb-4">
        <Button onClick={runTest} disabled={loading}>{loading ? 'Running...' : 'Run Generation Test'}</Button>
      </div>

      {error && <pre className="bg-red-50 p-4 rounded text-red-700">{error}</pre>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h2 className="font-semibold">Generated Questions</h2>
          <pre className="bg-gray-50 p-4 rounded h-96 overflow-auto">{JSON.stringify(questions, null, 2)}</pre>
        </div>
        <div>
          <h2 className="font-semibold">Raw Info</h2>
          <pre className="bg-gray-50 p-4 rounded h-96 overflow-auto">{JSON.stringify(raw, null, 2)}</pre>
        </div>
      </div>
    </div>
  )
}

export default GeminiDebugPage
