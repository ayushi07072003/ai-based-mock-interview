import { useState, useEffect, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useUser } from "@clerk/clerk-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Loader } from "@/components/shared/Loader"
import { useToast } from "@/components/ui/use-toast"
import { 
  Play, 
  Pause, 
  Square, 
  Mic, 
  Video, 
  VideoOff,
  Volume2,
  VolumeX,
  ArrowLeft,
  CheckCircle,
  Clock
} from "lucide-react"
import { interviewService, answerService, feedbackService } from "@/config/lib/firebase"
import type { CreateAnswerRequest } from "@/types"
import { geminiService } from "@/services/gemini.service"
import { useSpeechToText } from "@/hooks/useSpeechToText"
import type { Interview, Question } from "@/types"

export function InterviewPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useUser()
  const { toast } = useToast()

  const [interview, setInterview] = useState<Interview | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [isVideoOn, setIsVideoOn] = useState(true)
  const [isAudioOn, setIsAudioOn] = useState(true)
  const [currentAnswer, setCurrentAnswer] = useState("")
  const [isPlayingQuestion, setIsPlayingQuestion] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null)
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunksRef = useRef<Blob[]>([])
  const localVideoRef = useRef<HTMLVideoElement | null>(null)

  const {
    transcript,
    isSupported: isSpeechSupported,
    startListening,
    stopListening,
    resetTranscript
  } = useSpeechToText({
    onResult: (text) => {
      setCurrentAnswer(text)
    },
    onError: (error) => {
      toast({
        title: "Speech Recognition Error",
        description: error,
        variant: "destructive",
      })
    }
  })

  const currentQuestion = interview?.questions[currentQuestionIndex]

  useEffect(() => {
    if (id && user) {
      loadInterview()
    }
  }, [id, user])

  const loadInterview = async () => {
    if (!id || !user) return

    try {
      setIsLoading(true)
      const interviewData = await interviewService.getById(id)
      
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

      // Generate questions if not already generated
      if (interviewData.questions.length === 0) {
        await generateQuestions(interviewData)
      }
    } catch (error) {
      console.error('Error loading interview:', error)
      toast({
        title: "Error",
        description: "Failed to load interview. Please try again.",
        variant: "destructive",
      })
      navigate("/dashboard")
    } finally {
      setIsLoading(false)
    }
  }

  const generateQuestions = async (interviewData: Interview) => {
    if (!user) return

    try {
      setIsGeneratingQuestions(true)
      
      const questions = await geminiService.generateQuestions({
        interviewId: interviewData.id,
        jobDescription: interviewData.jobDescription,
        requirements: interviewData.requirements,
        skills: interviewData.skills,
        position: interviewData.position,
        experienceLevel: interviewData.experienceLevel,
        interviewType: interviewData.interviewType,
        questionCount: 5
      })

      // Update interview with generated questions
      try {
        await interviewService.update(interviewData.id, { 
          questions,
          status: 'ready'
        } as any)
      } catch (persistErr) {
        console.warn('Failed to persist generated questions to Firestore, showing them in UI anyway:', persistErr)
        toast({
          title: 'Warning',
          description: 'Generated questions could not be saved to the server. They are available in the current session.',
          variant: 'destructive',
        })
      }

      // Update UI regardless of persistence result so the user can start the interview
      setInterview(prev => prev ? { ...prev, questions, status: 'ready' } : null)

      toast({
        title: "Success",
        description: "Questions generated successfully! You can now start the interview.",
      })
    } catch (error) {
      console.error('Error generating questions:', error)
      toast({
        title: "Error",
        description: "Failed to generate questions. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGeneratingQuestions(false)
    }
  }

  const startInterview = () => {
    if (!interview) return
    
    interviewService.updateStatus(interview.id, 'in_progress')
    setInterview(prev => prev ? { ...prev, status: 'in_progress' } : null)
    
    // Start with first question
    if (currentQuestion) {
      playQuestion(currentQuestion)
    }
  }

  const playQuestion = (question: Question) => {
    if (!question) return

    setIsPlayingQuestion(true)
    
    // Use Web Speech API for text-to-speech
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(question.text)
      utterance.rate = 0.9
      utterance.pitch = 1
      utterance.volume = 1
      
      utterance.onend = () => {
        setIsPlayingQuestion(false)
      }
      
      utterance.onerror = () => {
        setIsPlayingQuestion(false)
      }
      
      speechSynthesis.speak(utterance)
    } else {
      setIsPlayingQuestion(false)
    }
  }

  const stopQuestion = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel()
    }
    setIsPlayingQuestion(false)
  }

  const startRecording = () => {
    if (isSpeechSupported) {
      // Reset transcript state first so interim results display freshly
      resetTranscript()
      setCurrentAnswer("")
      startListening()
      setIsRecording(true)
    } else {
      toast({
        title: "Speech Recognition Not Supported",
        description: "Your browser doesn't support speech recognition.",
        variant: "destructive",
      })
    }
  }

  const stopRecording = () => {
    stopListening()
    setIsRecording(false)
    setCurrentAnswer(transcript)
  }

  // Media (webcam + audio) handling for video preview & recording
  useEffect(() => {
    // Open/close camera based on isRecording and isVideoOn
    const openCamera = async () => {
      try {
        const constraints: MediaStreamConstraints = {
          video: isVideoOn,
          audio: true
        }
        const stream = await navigator.mediaDevices.getUserMedia(constraints)
        setMediaStream(stream)
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream
        }
      } catch (err) {
        console.warn('Could not access camera/microphone', err)
      }
    }

    if (isRecording) {
      openCamera()
    } else {
      // Stop tracks when not recording
      if (mediaStream) {
        mediaStream.getTracks().forEach(t => t.stop())
        setMediaStream(null)
      }
    }

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(t => t.stop())
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording, isVideoOn])

  // Start/Stop MediaRecorder when recording starts/stops
  useEffect(() => {
    if (!isRecording) {
      // stop recorder and assemble blob
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop()
      }
      return
    }

    if (!mediaStream) return

    try {
      recordedChunksRef.current = []
      const options: MediaRecorderOptions = { mimeType: 'video/webm;codecs=vp8,opus' }
      const recorder = new MediaRecorder(mediaStream, options)
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (e: BlobEvent) => {
        if (e.data && e.data.size > 0) recordedChunksRef.current.push(e.data)
      }

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' })
        const url = URL.createObjectURL(blob)
        setRecordedVideoUrl(url)
      }

      recorder.start()
    } catch (err) {
      console.warn('Failed to start MediaRecorder', err)
    }

    // cleanup will be handled by stopRecording/open close logic
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording, mediaStream])

  const submitAnswer = async () => {
    if (!currentQuestion || !interview || !user) return

    // If user is still recording, stop first to commit the transcript and stop recognition
    if (isRecording) {
      try {
        stopRecording()
        // Give the SpeechRecognition a short moment to emit final results
        await new Promise(res => setTimeout(res, 300))
      } catch (e) {
        console.warn('Error stopping recording before submit:', e)
      }
    }

    try {
      setIsSubmitting(true)
      const answer: CreateAnswerRequest = {
        questionId: currentQuestion.id,
        interviewId: interview.id,
        userId: user.id,
        text: currentAnswer,
        duration: 0, // TODO: Calculate actual duration
        isComplete: true
      }

      // Save answer
      const savedAnswer = await answerService.create(answer)

      // Generate AI feedback for this answer (async, but we await to persist and show in FeedbackPage)
      try {
        const feedbackPayload = await geminiService.generateFeedback({
          answer: savedAnswer,
          question: currentQuestion,
          interviewId: interview.id,
          jobDescription: interview.jobDescription,
          requirements: interview.requirements,
          skills: interview.skills,
          experienceLevel: interview.experienceLevel
        } as any)

        // Persist feedback
        await feedbackService.create({
          answerId: savedAnswer.id,
          interviewId: interview.id,
          userId: user.id,
          overallScore: feedbackPayload.overallScore,
          technicalScore: feedbackPayload.technicalScore,
          communicationScore: feedbackPayload.communicationScore,
          problemSolvingScore: feedbackPayload.problemSolvingScore,
          strengths: feedbackPayload.strengths,
          weaknesses: feedbackPayload.weaknesses,
          suggestions: feedbackPayload.suggestions,
          detailedFeedback: feedbackPayload.detailedFeedback,
        })
      } catch (fbErr) {
        console.warn('Failed to generate or persist feedback for answer:', fbErr)
      }

      // Clear recorded clip reference (we don't persist video) for next question
      if (recordedVideoUrl) {
        try {
          URL.revokeObjectURL(recordedVideoUrl)
        } catch (e) {
          // ignore
        }
        setRecordedVideoUrl(null)
      }

      // Move to next question or complete interview
      if (currentQuestionIndex < interview.questions.length - 1) {
  setCurrentQuestionIndex(prev => prev + 1)
  // Clear current answer and reset transcript to avoid showing previous text on next question
  setCurrentAnswer("")
  resetTranscript()
        
        // Play next question
        const nextQuestion = interview.questions[currentQuestionIndex + 1]
        setTimeout(() => playQuestion(nextQuestion), 1000)
      } else {
        // Complete interview
        await interviewService.updateStatus(interview.id, 'completed')
        setInterview(prev => prev ? { ...prev, status: 'completed' } : null)
        
        toast({
          title: "Interview Completed!",
          description: "Great job! Your interview has been completed successfully.",
        })
        
        // Generate overall interview feedback (aggregate answers)
        try {
          const answers = await answerService.getByInterviewId(interview.id)
          const combinedText = answers.map(a => `Q:${a.questionId}\nA:${a.text}`).join('\n\n')

          // Create a synthetic question object representing the whole interview
          const syntheticQuestion = {
            id: `overall_${interview.id}`,
            text: `Overall interview performance summary for interview ${interview.title}`,
            type: 'behavioral',
            difficulty: 'medium',
            category: 'Summary'
          } as Question

          const overallFeedback = await geminiService.generateFeedback({
            answer: { ...answers[0], text: combinedText, duration: answers.reduce((s, a) => s + (a.duration || 0), 0) } as any,
            question: syntheticQuestion,
            interviewId: interview.id,
            jobDescription: interview.jobDescription,
            requirements: interview.requirements,
            skills: interview.skills,
            experienceLevel: interview.experienceLevel
          } as any)

          // Persist overall feedback (use answerId of first answer or empty)
          await feedbackService.create({
            answerId: answers[0]?.id || '',
            interviewId: interview.id,
            userId: user.id,
            overallScore: overallFeedback.overallScore,
            technicalScore: overallFeedback.technicalScore,
            communicationScore: overallFeedback.communicationScore,
            problemSolvingScore: overallFeedback.problemSolvingScore,
            strengths: overallFeedback.strengths,
            weaknesses: overallFeedback.weaknesses,
            suggestions: overallFeedback.suggestions,
            detailedFeedback: overallFeedback.detailedFeedback,
          })
        } catch (overallErr) {
          console.warn('Failed to generate overall interview feedback:', overallErr)
        }

        // Navigate to feedback page
        navigate(`/interview/${interview.id}/feedback`)
      }
    } catch (error) {
      console.error('Error submitting answer:', error)
      toast({
        title: "Error",
        description: "Failed to submit answer. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const progress = interview ? ((currentQuestionIndex + 1) / interview.questions.length) * 100 : 0

  if (isLoading) {
    return <Loader size="lg" text="Loading interview..." />
  }

  if (!interview) {
    return <div>Interview not found</div>
  }

  if (isGeneratingQuestions) {
    return <Loader size="lg" text="Generating AI questions..." />
  }

  if (interview.questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>No Questions Generated</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Questions haven't been generated for this interview yet.
            </p>
            <Button onClick={() => generateQuestions(interview)} className="w-full">
              Generate Questions
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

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
                <h1 className="text-xl font-semibold">{interview.title}</h1>
                <p className="text-sm text-gray-600">{interview.company} • {interview.position}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Badge variant={interview.status === 'completed' ? 'default' : 'secondary'}>
                {interview.status.replace('_', ' ')}
              </Badge>
              <div className="text-sm text-gray-600">
                Question {currentQuestionIndex + 1} of {interview.questions.length}
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Question Section */}
          <div className="lg:col-span-2">
            <div className="mx-auto max-w-3xl">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <span>Question {currentQuestionIndex + 1}</span>
                    <Badge variant="outline">{currentQuestion?.type}</Badge>
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={isPlayingQuestion ? stopQuestion : () => playQuestion(currentQuestion!)}
                      disabled={!currentQuestion}
                    >
                      {isPlayingQuestion ? <Pause className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={isAudioOn ? () => setIsAudioOn(false) : () => setIsAudioOn(true)}
                    >
                      {isAudioOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="p-6 bg-gray-50 rounded-lg">
                    <p className="text-lg leading-relaxed">
                      {currentQuestion?.text}
                    </p>
                  </div>

                  {/* Answer Recording Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium">Your Answer</h3>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant={isRecording ? "destructive" : "outline"}
                          size="sm"
                          onClick={isRecording ? stopRecording : startRecording}
                          disabled={!isSpeechSupported}
                        >
                          {isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                          {isRecording ? "Stop Recording" : "Start Recording"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={isVideoOn ? () => setIsVideoOn(false) : () => setIsVideoOn(true)}
                        >
                          {isVideoOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>

                    <div className="min-h-[200px] p-4 border rounded-lg bg-white">
                        <div className="space-y-4">
                          {currentAnswer ? (
                            <p className="text-gray-800 leading-relaxed">{currentAnswer}</p>
                          ) : (
                            <p className="text-gray-500 italic">
                              {isRecording ? "Listening... Speak your answer." : "Click 'Start Recording' to begin your answer."}
                            </p>
                          )}

                          {/* Local video preview while recording */}
                          {isVideoOn && (
                            <div className="mt-2">
                              <video
                                ref={localVideoRef}
                                autoPlay
                                muted
                                playsInline
                                className="w-full max-h-48 bg-black rounded-md"
                              />
                            </div>
                          )}

                          {/* Recorded clip preview */}
                          {recordedVideoUrl && (
                            <div className="mt-2">
                              <p className="text-sm text-gray-600 mb-1">Recorded clip</p>
                              <video src={recordedVideoUrl} controls className="w-full max-h-48 rounded-md bg-black" />
                            </div>
                          )}
                        </div>
                    </div>

                    {isRecording && (
                      <div className="flex items-center space-x-2 text-red-600">
                        <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                        <span className="text-sm">Recording in progress...</span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap justify-end gap-4">
                    {interview.status === 'ready' && currentQuestionIndex === 0 && (
                      <Button onClick={startInterview} size="lg" className="w-full sm:w-auto">
                        <Play className="h-4 w-4 mr-2" />
                        Start Interview
                      </Button>
                    )}
                    
                    {interview.status === 'in_progress' && (
                      <Button 
                        onClick={submitAnswer} 
                        disabled={!currentAnswer.trim() || isSubmitting}
                        size="lg"
                        className="w-full sm:w-auto"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        {isSubmitting ? 'Submitting...' : 'Submit Answer'}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Interview Info */}
            <Card>
              <CardHeader>
                <CardTitle>Interview Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">{interview.duration} minutes</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline">{interview.experienceLevel}</Badge>
                  <Badge variant="outline">{interview.interviewType}</Badge>
                </div>
                <div className="text-sm text-gray-600">
                  <p><strong>Company:</strong> {interview.company}</p>
                  <p><strong>Position:</strong> {interview.position}</p>
                </div>
              </CardContent>
            </Card>

            {/* Question Navigation */}
            <Card>
              <CardHeader>
                <CardTitle>Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {interview.questions.map((question, index) => (
                    <div
                      key={question.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        index === currentQuestionIndex
                          ? 'bg-emerald-100 border border-emerald-300'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                      onClick={() => setCurrentQuestionIndex(index)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Question {index + 1}</span>
                        <Badge variant="outline" className="text-xs">
                          {question.type}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                        {question.text}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
