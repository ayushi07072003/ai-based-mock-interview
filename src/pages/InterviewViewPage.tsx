import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useUser } from "@clerk/clerk-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader } from "@/components/shared/Loader"
import { useToast } from "@/components/ui/use-toast"
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react"
import { interviewService, answerService, feedbackService } from "@/config/lib/firebase"
import type { Interview, Answer, Feedback } from "@/types"

export function InterviewViewPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useUser()
  const { toast } = useToast()

  const [interview, setInterview] = useState<Interview | null>(null)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [feedback, setFeedback] = useState<Feedback[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (id && user) loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user])

  const loadData = async () => {
    if (!id || !user) return
    try {
      setIsLoading(true)
      const interviewData = await interviewService.getById(id)
      if (!interviewData) {
        toast({ title: "Interview Not Found", description: "Interview not found.", variant: "destructive" })
        navigate("/dashboard")
        return
      }

      if (interviewData.userId !== user.id) {
        toast({ title: "Access Denied", description: "You don't have permission to view this interview.", variant: "destructive" })
        navigate("/dashboard")
        return
      }

      setInterview(interviewData)

      // Load answers and feedback separately so one failing query doesn't break the whole view
      try {
        const answersData = await answerService.getByInterviewId(id)
        setAnswers(answersData)
      } catch (aErr) {
        console.error('Failed to load answers for interview view:', aErr)
        toast({ title: 'Warning', description: 'Could not load submitted answers — showing available data.', variant: 'default' })
        setAnswers([])
      }

      try {
        const feedbackData = await feedbackService.getByInterviewId(id)
        setFeedback(feedbackData)
      } catch (fErr) {
        console.error('Failed to load feedback for interview view:', fErr)
        toast({ title: 'Warning', description: 'Could not load feedback — showing available data.', variant: 'default' })
        setFeedback([])
      }
    } catch (err) {
      console.error('Error loading interview view:', err)
      toast({ title: 'Error', description: 'Failed to load interview details.', variant: 'destructive' })
      navigate('/dashboard')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) return <Loader size="lg" text="Loading interview..." />
  if (!interview) return <div>Interview not found</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">{interview.title}</h1>
            <p className="text-sm text-gray-600">{interview.company} • {interview.position}</p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant={interview.status === 'completed' ? 'default' : 'secondary'}>
              {interview.status.replace('_', ' ')}
            </Badge>
            <Button variant="ghost" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Back
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Questions & Answers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {interview.questions.map((q, idx) => {
                    const answer = answers.find(a => a.questionId === q.id)
                    const fb = feedback.find(f => f.answerId === answer?.id)
                    return (
                      <div key={q.id} className="p-4 bg-white border rounded-lg">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-medium">Question {idx + 1}</h3>
                            <p className="text-sm text-gray-700 mt-1">{q.text}</p>
                          </div>
                          <div className="text-right text-sm text-gray-600">
                            <div>{q.type}</div>
                            <div className="mt-2">Time limit: {q.timeLimit ?? '--'}s</div>
                          </div>
                        </div>

                        <div className="mt-4 bg-gray-50 p-3 rounded">
                          <h4 className="text-sm font-medium">Submitted Answer</h4>
                          <p className="text-gray-800 mt-2">{answer?.text || <em>No answer submitted</em>}</p>
                        </div>

                        {fb && (
                          <div className="mt-4 bg-white p-3 border rounded">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <CheckCircle className="h-5 w-5 text-green-600" />
                                <h4 className="text-sm font-medium">Feedback (Overall: {fb.overallScore}/10)</h4>
                              </div>
                              <div className="text-sm">
                                <div>Tech: {fb.technicalScore}/10</div>
                                <div>Comm: {fb.communicationScore}/10</div>
                                <div>PS: {fb.problemSolvingScore}/10</div>
                              </div>
                            </div>

                            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <h5 className="text-xs font-medium">Strengths</h5>
                                <ul className="text-sm mt-1 list-disc list-inside">
                                  {fb.strengths.map((s, i) => <li key={i}>{s}</li>)}
                                </ul>
                              </div>
                              <div>
                                <h5 className="text-xs font-medium">Weaknesses</h5>
                                <ul className="text-sm mt-1 list-disc list-inside">
                                  {fb.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                                </ul>
                              </div>
                              <div>
                                <h5 className="text-xs font-medium">Suggestions</h5>
                                <ul className="text-sm mt-1 list-disc list-inside">
                                  {fb.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                                </ul>
                              </div>
                            </div>

                            <div className="mt-3">
                              <h5 className="text-xs font-medium">Detailed Feedback</h5>
                              <p className="text-sm mt-1 text-gray-700">{fb.detailedFeedback}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          <aside className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Interview Info</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-gray-700">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4" />
                    <span>{interview.duration} minutes</span>
                  </div>
                  <div className="mt-3">
                    <div><strong>Company:</strong> {interview.company}</div>
                    <div><strong>Position:</strong> {interview.position}</div>
                    <div className="mt-2"><Badge variant="outline">{interview.experienceLevel}</Badge> <Badge variant="outline">{interview.interviewType}</Badge></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-gray-700">
                  <div className="flex items-center justify-between">
                    <div>Total Questions</div>
                    <div>{interview.questions.length}</div>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div>Submitted Answers</div>
                    <div>{answers.length}</div>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div>Feedback Items</div>
                    <div>{feedback.length}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default InterviewViewPage
