import type {
  GenerateQuestionsRequest,
  GenerateFeedbackRequest,
  Question,
  Feedback
} from '../types'

/**
 * Gemini service: lightweight wrapper around a generative model endpoint.
 * If VITE_GEMINI_API_KEY is not set, returns deterministic sample data so the app remains usable.
 */
class GeminiService {
  private apiKey: string
  private baseUrl = 'https://generativelanguage.googleapis.com/v1beta'

  constructor() {
    this.apiKey = import.meta.env.VITE_GEMINI_API_KEY || ''
    if (!this.apiKey) console.warn('VITE_GEMINI_API_KEY not set — Gemini calls will use sample data')
  }

  private async makeRequest(endpoint: string, data: any): Promise<any> {
    const proxyUrl = (import.meta as any)?.env?.VITE_GEMINI_PROXY_URL || ''
    const useProxy = !!proxyUrl
    const url = useProxy
      ? `${proxyUrl.replace(/\/$/, '')}/${endpoint}?key=${this.apiKey}`
      : `${this.baseUrl}/${endpoint}?key=${this.apiKey}`

    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!resp.ok) {
      const text = await resp.text()
      throw new Error(`Gemini API error: ${resp.status} - ${text}`)
    }

    return resp.json()
  }

  private generateQuestionsPrompt(req: GenerateQuestionsRequest) {
    const { jobDescription, requirements, skills = [], experienceLevel, interviewType, questionCount = 5 } = req
    const exp = ({ entry: 'entry-level', mid: 'mid-level', senior: 'senior-level', lead: 'lead/principal-level' } as any)[experienceLevel]
    const it = ({ technical: 'technical', behavioral: 'behavioral', mixed: 'mixed technical and behavioral' } as any)[interviewType]

    return `You are an expert interviewer. Generate ${questionCount} unique ${it} interview questions for a ${exp} position.\n\nJob Description:\n${jobDescription}\n\nKey Requirements:\n${requirements.map(r => `- ${r}`).join('\n')}\n\nSkills:\n${skills.map(s => `- ${s}`).join('\n')}\n\nReturn a JSON array of objects with fields: text, focusSkill, type, difficulty, category, timeLimit.`
  }

  private generateFeedbackPrompt(req: GenerateFeedbackRequest) {
    const { question, answer, jobDescription, requirements, skills, experienceLevel } = req
    const exp = ({ entry: 'entry-level', mid: 'mid-level', senior: 'senior-level', lead: 'lead/principal-level' } as any)[experienceLevel]
    return `You are an expert interviewer. Provide JSON feedback for the candidate's answer including overallScore, technicalScore, communicationScore, problemSolvingScore, strengths (array), weaknesses (array), suggestions (array), detailedFeedback.\n\nContext:\nPosition: ${exp}\nJob Description: ${jobDescription}\nKey Requirements: ${requirements.join(', ')}\nSkills: ${skills.join(', ')}\n\nQuestion:\n${question.text}\n\nAnswer:\n${answer.text}`
  }

  async generateQuestions(req: GenerateQuestionsRequest): Promise<Question[]> {
    const buildSamples = (): Question[] => {
      const count = req.questionCount || 5
      const position = (req as any).position || 'this role'
      const skills = req.skills && req.skills.length > 0 ? req.skills : ['general']

      // Create more varied questions cycling through skills and question types
      const templates = [
        (skill: string) => `Describe a time you used ${skill} in a ${position} context. What was the challenge and the outcome?`,
        (skill: string) => `Walk through how you would design or implement a solution that uses ${skill} to solve a practical problem.`,
        (skill: string) => `What trade-offs would you consider when choosing ${skill} for a ${position} project? Provide examples.`,
        (skill: string) => `Give a step-by-step approach for debugging or troubleshooting an issue faced in ${skill}.`,
        (skill: string) => `How do you measure success when applying ${skill} in a team or product setting?`
      ]

      return Array.from({ length: count }).map((_, i) => {
        const skill = skills[i % skills.length]
        const template = templates[i % templates.length]
  const text = template(skill)
        const type = i % 2 === 0 ? 'technical' : 'behavioral'
        const difficulty = i % 3 === 0 ? 'hard' : i % 3 === 1 ? 'medium' : 'easy'

        return {
          id: `sample_q_${Date.now()}_${i}`,
          text,
          type: type as any,
          difficulty: difficulty as any,
          category: skill.charAt(0).toUpperCase() + skill.slice(1),
          timeLimit: 300,
        }
      })
    }

    if (!this.apiKey) return buildSamples()

    const requestData = {
      contents: [{ parts: [{ text: this.generateQuestionsPrompt(req) }] }],
      generationConfig: { temperature: 0.7, topK: 40, topP: 0.95, maxOutputTokens: 2048 }
    }

    try {
      const resp = await this.makeRequest('models/text-bison-001:generate', requestData)
      const text = resp.candidates?.[0]?.content?.parts?.[0]?.text
      if (!text) return buildSamples()
      try {
        const parsed = JSON.parse(text)
        const arr = Array.isArray(parsed) ? parsed : [parsed]
        return arr.map((q: any, i: number) => ({
          id: `q_${Date.now()}_${i}`,
          text: q.text || String(q),
          type: q.type || 'technical',
          difficulty: q.difficulty || 'medium',
          category: q.category || 'General',
          timeLimit: q.timeLimit || 300,
        }))
      } catch (e) {
        console.warn('Failed to parse Gemini questions response, returning samples', e)
        return buildSamples()
      }
    } catch (e) {
      console.error('Gemini questions API failed, returning samples', e)
      return buildSamples()
    }
  }

  async generateFeedback(req: GenerateFeedbackRequest): Promise<Omit<Feedback, 'id' | 'answerId' | 'interviewId' | 'userId' | 'createdAt'>> {
    const sample = {
      overallScore: 6,
      technicalScore: 6,
      communicationScore: 6,
      problemSolvingScore: 6,
      strengths: ['Clear structure', 'Relevant examples'],
      weaknesses: ['Missing some edge case handling', 'Could be more concise'],
      suggestions: ['Practice concise summaries', 'Mention trade-offs explicitly'],
      detailedFeedback: 'Fallback feedback: the answer covers main points but could go deeper on technical reasoning.'
    }

    if (!this.apiKey) return sample as any

    const requestData = {
      contents: [{ parts: [{ text: this.generateFeedbackPrompt(req) }] }],
      generationConfig: { temperature: 0.3, topK: 40, topP: 0.95, maxOutputTokens: 1024 }
    }

    try {
      const resp = await this.makeRequest('models/text-bison-001:generate', requestData)
      const text = resp.candidates?.[0]?.content?.parts?.[0]?.text
      if (!text) return sample as any
      try {
        const parsed = JSON.parse(text)
        return {
          overallScore: Math.max(1, Math.min(10, parsed.overallScore ?? sample.overallScore)),
          technicalScore: Math.max(1, Math.min(10, parsed.technicalScore ?? sample.technicalScore)),
          communicationScore: Math.max(1, Math.min(10, parsed.communicationScore ?? sample.communicationScore)),
          problemSolvingScore: Math.max(1, Math.min(10, parsed.problemSolvingScore ?? sample.problemSolvingScore)),
          strengths: parsed.strengths || sample.strengths,
          weaknesses: parsed.weaknesses || sample.weaknesses,
          suggestions: parsed.suggestions || sample.suggestions,
          detailedFeedback: parsed.detailedFeedback || sample.detailedFeedback,
        } as any
      } catch (e) {
        console.warn('Failed to parse Gemini feedback response, returning sample', e)
        return sample as any
      }
    } catch (e) {
      console.error('Gemini feedback API failed, returning sample', e)
      return sample as any
    }
  }

  async testConnection(): Promise<boolean> {
    if (!this.apiKey) return false
    try {
      const requestData = {
        contents: [{ parts: [{ text: "Hello, this is a test message. Please respond with 'Connection successful'." }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 50 }
      }
      await this.makeRequest('models/text-bison-001:generate', requestData)
      return true
    } catch (e) {
      console.error('Gemini API connection test failed', e)
      return false
    }
  }
}

export const geminiService = new GeminiService()
export default geminiService
