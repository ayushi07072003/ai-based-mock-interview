import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useUser } from "@clerk/clerk-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Loader } from "@/components/shared/Loader"
import { useToast } from "@/components/ui/use-toast"
import { 
  ArrowLeft, 
  Star, 
  Lightbulb, 
  Target,
  CheckCircle,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown
} from "lucide-react"
import { interviewService, feedbackService, answerService } from "@/config/lib/firebase"
import type { Interview, Feedback, Answer } from "@/types"

export function FeedbackPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useUser()
  const { toast } = useToast()

  const [interview, setInterview] = useState<Interview | null>(null)
  const [feedback, setFeedback] = useState<Feedback[]>([])
  const [answers, setAnswers] = useState<Answer[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (id && user) {
      loadData()
    }
  }, [id, user])

  const loadData = async () => {
    if (!id || !user) return
    let interviewData: Interview | null = null

    try {
      setIsLoading(true)

      // Load interview
      interviewData = await interviewService.getById(id)
      if (!interviewData) {
        toast({
          title: "Interview Not Found",
          description: "The interview you're looking for doesn't exist.",
          variant: "destructive",
        })
        navigate("/dashboard")
        return
      }

      if (interviewData.userId !== user.id) {
        toast({
          title: "Access Denied",
          description: "You don't have permission to access this interview.",
          variant: "destructive",
        })
        navigate("/dashboard")
        return
      }

      setInterview(interviewData)

      // Load feedback and answers
      const [feedbackData, answersData] = await Promise.all([
        feedbackService.getByInterviewId(id),
        answerService.getByInterviewId(id)
      ])

      setFeedback(feedbackData)
      setAnswers(answersData)
    } catch (error) {
      console.error('Error loading feedback:', error)
      // If we have the interview (either just fetched or already in state), show demo feedback instead of navigating away
      const sourceInterview = interviewData || interview
      if (sourceInterview) {
        toast({
          title: "Offline / Demo Feedback",
          description: "Failed to load saved feedback — showing demo feedback for this interview.",
        })
        setFeedback(buildDemoFeedback(sourceInterview, []))
        setAnswers([])
      } else {
        toast({
          title: "Error",
          description: "Failed to load feedback. Please try again.",
          variant: "destructive",
        })
        navigate("/dashboard")
      }
    } finally {
      setIsLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-green-600"
    if (score >= 6) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBackground = (score: number) => {
    if (score >= 8) return "bg-green-100"
    if (score >= 6) return "bg-yellow-100"
    return "bg-red-100"
  }

  // Build demo feedback when none is present so users still see a useful example
  const buildDemoFeedback = (interview: Interview, answers: Answer[]): Feedback[] => {
    return interview.questions.map((q) => {
      const ans = answers.find(a => a.questionId === q.id) || { id: `demo_a_${q.id}`, questionId: q.id, interviewId: interview.id, userId: interview.userId, text: 'No answer provided', duration: 0, createdAt: new Date(), isComplete: false } as Answer

      return {
        id: `demo_f_${interview.id}_${q.id}`,
        answerId: ans.id,
        interviewId: interview.id,
        userId: interview.userId,
        overallScore: 6,
        technicalScore: 6,
        communicationScore: 6,
        problemSolvingScore: 6,
        strengths: ['Clear structure', 'Relevant examples'],
        weaknesses: ['Missing some edge case handling', 'Could be more concise'],
        suggestions: ['Practice concise summaries', 'Mention trade-offs explicitly'],
        detailedFeedback: `Demo feedback: ${ans.text?.slice(0, 300) || 'No answer provided'}`,
        createdAt: new Date()
      } as Feedback
    })
  }

  if (isLoading) {
    return <Loader size="lg" text="Loading feedback..." />
  }

  if (!interview) {
    return <div>Interview not found</div>
  }

  // If no feedback exists, provide demo feedback so the user still sees the UI and example output
  const usingDemoFeedback = feedback.length === 0
  const effectiveFeedback = usingDemoFeedback && interview ? buildDemoFeedback(interview, answers) : feedback

  const getOverallRating = () => {
    if (!effectiveFeedback || effectiveFeedback.length === 0) return 0
    const total = effectiveFeedback.reduce((sum, f) => sum + f.overallScore, 0)
    return Math.round(total / effectiveFeedback.length * 10) / 10
  }

  const getCategoryScore = (category: keyof Pick<Feedback, 'technicalScore' | 'communicationScore' | 'problemSolvingScore'>) => {
    if (!effectiveFeedback || effectiveFeedback.length === 0) return 0
    const total = effectiveFeedback.reduce((sum, f) => sum + f[category], 0)
    return Math.round(total / effectiveFeedback.length * 10) / 10
  }

  const overallRating = getOverallRating()
  const technicalScore = getCategoryScore('technicalScore')
  const communicationScore = getCategoryScore('communicationScore')
  const problemSolvingScore = getCategoryScore('problemSolvingScore')

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => navigate("/dashboard")}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-xl font-semibold">Interview Feedback</h1>
                <p className="text-sm text-gray-600">{interview.title} • {interview.company}</p>
              </div>
            </div>
            
            <Badge variant="default" className="bg-green-600">
              Completed
            </Badge>
          </div>
        </div>
      </div>

          {/* Main Content */}
          <div className="container mx-auto px-4 py-8">
            {usingDemoFeedback && (
              <div className="mb-6">
                <div className="rounded-md bg-yellow-50 p-4 border border-yellow-200">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M12 20.5c4.694 0 8.5-3.806 8.5-8.5S16.694 3.5 12 3.5 3.5 7.306 3.5 12 7.306 20.5 12 20.5z" />
                      </svg>
                    </div>
                    <div className="ml-3 w-0 flex-1">
                      <p className="text-sm font-medium text-yellow-800">Demo feedback being shown</p>
                      <p className="mt-1 text-sm text-yellow-700">We couldn't load saved feedback — showing demo feedback so you can see example results. This data is not persisted.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
        {/* Overall Performance */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Star className="h-5 w-5" />
              <span>Overall Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className={`text-4xl font-bold ${getScoreColor(overallRating)}`}>
                  {overallRating}/10
                </div>
                <p className="text-sm text-gray-600 mt-1">Overall Score</p>
              </div>
              
              <div className="text-center">
                <div className={`text-3xl font-bold ${getScoreColor(technicalScore)}`}>
                  {technicalScore}/10
                </div>
                <p className="text-sm text-gray-600 mt-1">Technical</p>
              </div>
              
              <div className="text-center">
                <div className={`text-3xl font-bold ${getScoreColor(communicationScore)}`}>
                  {communicationScore}/10
                </div>
                <p className="text-sm text-gray-600 mt-1">Communication</p>
              </div>
              
              <div className="text-center">
                <div className={`text-3xl font-bold ${getScoreColor(problemSolvingScore)}`}>
                  {problemSolvingScore}/10
                </div>
                <p className="text-sm text-gray-600 mt-1">Problem Solving</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Feedback */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Question-by-Question Feedback</h2>
          
          <Accordion type="single" collapsible className="space-y-4">
            {interview.questions.map((question, index) => {
              const answer = answers.find(a => a.questionId === question.id)
              // Try to find a matching feedback by answerId first; if none and we're using demo data, match by the demo id
              const questionFeedback = effectiveFeedback.find(f => f.answerId === answer?.id) || effectiveFeedback.find(f => f.id === `demo_f_${interview.id}_${question.id}`)
              
              if (!questionFeedback) return null

              return (
                <AccordionItem key={question.id} value={`question-${index}`} className="border rounded-lg">
                  <AccordionTrigger className="px-6 py-4 hover:no-underline">
                    <div className="flex items-center justify-between w-full mr-4">
                      <div className="flex items-center space-x-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${getScoreBackground(questionFeedback.overallScore)} ${getScoreColor(questionFeedback.overallScore)}`}>
                          {questionFeedback.overallScore}
                        </div>
                        <div>
                          <h3 className="text-lg font-medium">Question {index + 1}</h3>
                          <p className="text-sm text-gray-600 line-clamp-1">{question.text}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{question.type}</Badge>
                        <Badge variant="outline">{question.difficulty}</Badge>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-6">
                    <div className="space-y-6">
                      {/* Question */}
                      <div>
                        <h4 className="font-medium mb-2">Question:</h4>
                        <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{question.text}</p>
                      </div>

                      {/* Answer */}
                      <div>
                        <h4 className="font-medium mb-2">Your Answer:</h4>
                          <p className="text-gray-700 bg-blue-50 p-3 rounded-lg">{answer ? answer.text : 'No answer recorded.'}</p>
                      </div>

                      {/* Scores */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <div className={`text-2xl font-bold ${getScoreColor(questionFeedback.technicalScore)}`}>
                            {questionFeedback.technicalScore}/10
                          </div>
                          <p className="text-sm text-gray-600">Technical</p>
                        </div>
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <div className={`text-2xl font-bold ${getScoreColor(questionFeedback.communicationScore)}`}>
                            {questionFeedback.communicationScore}/10
                          </div>
                          <p className="text-sm text-gray-600">Communication</p>
                        </div>
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <div className={`text-2xl font-bold ${getScoreColor(questionFeedback.problemSolvingScore)}`}>
                            {questionFeedback.problemSolvingScore}/10
                          </div>
                          <p className="text-sm text-gray-600">Problem Solving</p>
                        </div>
                      </div>

                      {/* Detailed Feedback */}
                      <div>
                        <h4 className="font-medium mb-2">Detailed Feedback:</h4>
                        <p className="text-gray-700 bg-yellow-50 p-3 rounded-lg">{questionFeedback.detailedFeedback}</p>
                      </div>

                      {/* Strengths and Weaknesses */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium mb-2 flex items-center space-x-2">
                            <ThumbsUp className="h-4 w-4 text-green-600" />
                            <span>Strengths</span>
                          </h4>
                          <ul className="space-y-1">
                            {questionFeedback.strengths.map((strength, idx) => (
                              <li key={idx} className="flex items-start space-x-2 text-sm">
                                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                                <span>{strength}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div>
                          <h4 className="font-medium mb-2 flex items-center space-x-2">
                            <ThumbsDown className="h-4 w-4 text-red-600" />
                            <span>Areas for Improvement</span>
                          </h4>
                          <ul className="space-y-1">
                            {questionFeedback.weaknesses.map((weakness, idx) => (
                              <li key={idx} className="flex items-start space-x-2 text-sm">
                                <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                                <span>{weakness}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Suggestions */}
                      <div>
                        <h4 className="font-medium mb-2 flex items-center space-x-2">
                          <Lightbulb className="h-4 w-4 text-yellow-600" />
                          <span>Suggestions for Improvement</span>
                        </h4>
                        <ul className="space-y-1">
                          {questionFeedback.suggestions.map((suggestion, idx) => (
                            <li key={idx} className="flex items-start space-x-2 text-sm">
                              <Target className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                              <span>{suggestion}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )
            })}
          </Accordion>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center space-x-4">
          <Button onClick={() => navigate("/dashboard")} variant="outline">
            Back to Dashboard
          </Button>
          <Button onClick={() => navigate(`/interview/${interview.id}`)}>
            Retake Interview
          </Button>
        </div>
      </div>
    </div>
  )
}
