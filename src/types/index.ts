export interface User {
  id: string
  email: string
  firstName?: string
  lastName?: string
  imageUrl?: string
  createdAt: Date
  updatedAt: Date
}

export interface Interview {
  id: string
  userId: string
  title: string
  company: string
  position: string
  jobDescription: string
  requirements: string[]
  skills: string[]
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead'
  interviewType: 'technical' | 'behavioral' | 'mixed'
  duration: number // in minutes
  questions: Question[]
  status: 'draft' | 'ready' | 'in_progress' | 'completed'
  createdAt: Date
  updatedAt: Date
  completedAt?: Date
}

export interface Question {
  id: string
  text: string
  type: 'technical' | 'behavioral' | 'system_design' | 'coding'
  difficulty: 'easy' | 'medium' | 'hard'
  category: string
  focusSkill?: string
  expectedAnswer?: string
  timeLimit?: number // in seconds
}

export interface Answer {
  id: string
  questionId: string
  interviewId: string
  userId: string
  text: string
  audioUrl?: string
  videoUrl?: string
  duration: number // in seconds
  createdAt: Date
  isComplete: boolean
}

export interface Feedback {
  id: string
  answerId: string
  interviewId: string
  userId: string
  overallScore: number // 1-10
  technicalScore: number // 1-10
  communicationScore: number // 1-10
  problemSolvingScore: number // 1-10
  strengths: string[]
  weaknesses: string[]
  suggestions: string[]
  detailedFeedback: string
  createdAt: Date
}

export interface InterviewSession {
  id: string
  interviewId: string
  userId: string
  startTime: Date
  endTime?: Date
  currentQuestionIndex: number
  answers: Answer[]
  feedback: Feedback[]
  status: 'not_started' | 'in_progress' | 'completed'
  createdAt: Date
  startedAt?: Date
  endedAt?: Date
}

export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'lead'
export type InterviewType = 'technical' | 'behavioral' | 'mixed'
export type QuestionType = 'technical' | 'behavioral' | 'system_design' | 'coding'
export type DifficultyLevel = 'easy' | 'medium' | 'hard'
export type InterviewStatus = 'draft' | 'ready' | 'in_progress' | 'completed'
export type SessionStatus = 'not_started' | 'in_progress' | 'completed'

export interface CreateInterviewRequest {
  title: string
  company: string
  position: string
  jobDescription: string
  requirements: string[]
  skills: string[]
  experienceLevel: ExperienceLevel
  interviewType: InterviewType
  duration: number
}

export interface UpdateInterviewRequest extends Partial<CreateInterviewRequest> {
  id: string
}

export interface GenerateQuestionsRequest {
  interviewId: string
  jobDescription: string
  requirements: string[]
  skills: string[]
  experienceLevel: ExperienceLevel
  interviewType: InterviewType
  questionCount?: number
  position?: string
}

export interface CreateAnswerRequest {
  questionId: string
  interviewId: string
  userId: string
  text: string
  audioUrl?: string
  videoUrl?: string
  duration: number
  isComplete: boolean
}

export interface CreateFeedbackRequest {
  answerId: string
  interviewId: string
  userId: string
  overallScore: number
  technicalScore: number
  communicationScore: number
  problemSolvingScore: number
  strengths: string[]
  weaknesses: string[]
  suggestions: string[]
  detailedFeedback: string
}

export interface CreateSessionRequest {
  interviewId: string
  userId: string
  startTime: Date
  currentQuestionIndex: number
  status: SessionStatus
}

export interface GenerateFeedbackRequest {
  answerId: string
  question: Question
  answer: Answer
  jobDescription: string
  requirements: string[]
  skills: string[]
  experienceLevel: ExperienceLevel
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}

export interface FilterOptions {
  status?: InterviewStatus[]
  experienceLevel?: ExperienceLevel[]
  interviewType?: InterviewType[]
  dateRange?: {
    start: Date
    end: Date
  }
}

export interface SortOptions {
  field: 'createdAt' | 'updatedAt' | 'title' | 'company'
  direction: 'asc' | 'desc'
}
