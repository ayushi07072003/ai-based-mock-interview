import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Plus, X } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import type { CreateInterviewRequest, ExperienceLevel, InterviewType } from "@/types"
import { interviewService } from "@/config/lib/firebase"
import { geminiService } from "@/services/gemini.service"
import { useUser } from "@clerk/clerk-react"

const interviewSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title must be less than 100 characters"),
  company: z.string().min(1, "Company is required").max(100, "Company must be less than 100 characters"),
  position: z.string().min(1, "Position is required").max(100, "Position must be less than 100 characters"),
  jobDescription: z.string().min(10, "Job description must be at least 10 characters").max(2000, "Job description must be less than 2000 characters"),
  experienceLevel: z.enum(['entry', 'mid', 'senior', 'lead']),
  interviewType: z.enum(['technical', 'behavioral', 'mixed']),
  duration: z.number().min(15, "Duration must be at least 15 minutes").max(120, "Duration must be less than 120 minutes"),
})

type InterviewFormData = z.infer<typeof interviewSchema>

interface NewInterviewFormProps {
  onSuccess: () => void
  trigger?: React.ReactNode
}

export function NewInterviewForm({ onSuccess, trigger }: NewInterviewFormProps) {
  const [open, setOpen] = useState(false)
  const [requirements, setRequirements] = useState<string[]>([])
  const [skills, setSkills] = useState<string[]>([])
  const [newRequirement, setNewRequirement] = useState("")
  const [newSkill, setNewSkill] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  
  const { toast } = useToast()
  const { user } = useUser()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<InterviewFormData>({
    resolver: zodResolver(interviewSchema),
    defaultValues: {
      experienceLevel: 'mid',
      interviewType: 'technical',
      duration: 30,
    },
  })

  const experienceLevel = watch('experienceLevel')
  const interviewType = watch('interviewType')

  const addRequirement = () => {
    if (newRequirement.trim() && !requirements.includes(newRequirement.trim())) {
      setRequirements([...requirements, newRequirement.trim()])
      setNewRequirement("")
    }
  }

  const removeRequirement = (index: number) => {
    setRequirements(requirements.filter((_, i) => i !== index))
  }

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()])
      setNewSkill("")
    }
  }

  const removeSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index))
  }

  const onSubmit = async (data: InterviewFormData) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be signed in to create an interview",
        variant: "destructive",
      })
      return
    }

    if (requirements.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one requirement",
        variant: "destructive",
      })
      return
    }

    if (skills.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one skill",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const interviewData: CreateInterviewRequest = {
        ...data,
        requirements,
        skills,
      }

      const created = await interviewService.create(interviewData, user.id)

      toast({
        title: "Success",
        description: "Interview created successfully! Generating questions...",
      })

      // Generate questions in-line so the interview has questions immediately
      try {
        const questions = await geminiService.generateQuestions({
          interviewId: created.id,
          jobDescription: created.jobDescription,
          requirements: created.requirements,
          skills: created.skills,
          experienceLevel: created.experienceLevel,
          interviewType: created.interviewType,
          questionCount: 5,
        })

        // Persist generated questions
        try {
          await interviewService.addQuestions(created.id, questions)
          toast({
            title: 'Questions Generated',
            description: 'AI questions generated and saved successfully.',
          })
        } catch (persistErr) {
          console.warn('Failed to persist generated questions after creation:', persistErr)
          toast({
            title: 'Warning',
            description: 'Questions were generated but could not be saved to the server. They are available in this session.',
            variant: 'destructive',
          })
        }
      } catch (genErr) {
        console.error('Question generation failed after creation:', genErr)
        toast({
          title: 'Question Generation Failed',
          description: 'AI question generation failed. You can generate questions from the interview page.',
          variant: 'destructive',
        })
      }

      // Reset form
      reset()
      setRequirements([])
      setSkills([])
      setOpen(false)
      onSuccess()
    } catch (error) {
      console.error('Error creating interview:', error)
      const msg = (error as any)?.message || String(error)
      toast({
        title: 'Error creating interview',
        description: msg.includes('requires an index')
          ? 'Firestore requires a composite index for this query. Check the console for the index link.'
          : `Failed to create interview: ${msg}`,
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      reset()
      setRequirements([])
      setSkills([])
      setNewRequirement("")
      setNewSkill("")
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Interview
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Interview</DialogTitle>
          <DialogDescription>
            Set up a new mock interview with AI-generated questions based on your job requirements.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Interview Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Frontend Developer Interview"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="company">Company *</Label>
              <Input
                id="company"
                placeholder="e.g., Google, Microsoft"
                {...register("company")}
              />
              {errors.company && (
                <p className="text-sm text-red-600">{errors.company.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="position">Position *</Label>
            <Input
              id="position"
              placeholder="e.g., Senior Software Engineer"
              {...register("position")}
            />
            {errors.position && (
              <p className="text-sm text-red-600">{errors.position.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="jobDescription">Job Description *</Label>
            <Textarea
              id="jobDescription"
              placeholder="Describe the role, responsibilities, and what the company is looking for..."
              rows={4}
              {...register("jobDescription")}
            />
            {errors.jobDescription && (
              <p className="text-sm text-red-600">{errors.jobDescription.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="experienceLevel">Experience Level *</Label>
              <Select
                value={experienceLevel}
                onValueChange={(value) => setValue("experienceLevel", value as ExperienceLevel)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="entry">Entry Level</SelectItem>
                  <SelectItem value="mid">Mid Level</SelectItem>
                  <SelectItem value="senior">Senior Level</SelectItem>
                  <SelectItem value="lead">Lead/Principal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="interviewType">Interview Type *</Label>
              <Select
                value={interviewType}
                onValueChange={(value) => setValue("interviewType", value as InterviewType)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="technical">Technical</SelectItem>
                  <SelectItem value="behavioral">Behavioral</SelectItem>
                  <SelectItem value="mixed">Mixed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes) *</Label>
              <Input
                id="duration"
                type="number"
                min="15"
                max="120"
                {...register("duration", { valueAsNumber: true })}
              />
              {errors.duration && (
                <p className="text-sm text-red-600">{errors.duration.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Requirements *</Label>
            <div className="flex space-x-2">
              <Input
                placeholder="Add a requirement..."
                value={newRequirement}
                onChange={(e) => setNewRequirement(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRequirement())}
              />
              <Button type="button" onClick={addRequirement} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {requirements.map((req, index) => (
                <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                  <span>{req}</span>
                  <button
                    type="button"
                    onClick={() => removeRequirement(index)}
                    className="ml-1 hover:text-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Skills *</Label>
            <div className="flex space-x-2">
              <Input
                placeholder="Add a skill..."
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              />
              <Button type="button" onClick={addSkill} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {skills.map((skill, index) => (
                <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => removeSkill(index)}
                    className="ml-1 hover:text-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Interview"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
