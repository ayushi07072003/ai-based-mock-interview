import { useState, useEffect } from "react"
import { useUser } from "@clerk/clerk-react"
import { Header } from "@/components/shared/Header"
import { InterviewCard } from "@/components/dashboard/InterviewCard"
import { NewInterviewForm } from "@/components/dashboard/NewInterviewForm"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader } from "@/components/shared/Loader"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/components/ui/use-toast"
import { useNavigate } from "react-router-dom"
import { Search, Plus, Calendar, TrendingUp, Users } from "lucide-react"
import { interviewService } from "@/config/lib/firebase"
import type { Interview, InterviewStatus, ExperienceLevel, InterviewType } from "@/types"

export function DashboardPage() {
  const { user, isLoaded } = useUser()
  const navigate = useNavigate()
  const { toast } = useToast()

  const [interviews, setInterviews] = useState<Interview[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<InterviewStatus | "all">("all")
  const [experienceFilter, setExperienceFilter] = useState<ExperienceLevel | "all">("all")
  const [typeFilter, setTypeFilter] = useState<InterviewType | "all">("all")
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [interviewToDelete, setInterviewToDelete] = useState<string | null>(null)

  useEffect(() => {
    if (isLoaded && user) {
      loadInterviews()
    }
  }, [isLoaded, user])

  const loadInterviews = async () => {
    if (!user) return

    try {
      setIsLoading(true)
      const interviews = await interviewService.getByUserId(user.id)
      setInterviews(interviews)
    } catch (error) {
      console.error('Error loading interviews:', error)
      const msg = (error as any)?.message || String(error)

      // If Firestore asks for a composite index, surface that to the user
      if (msg.includes('requires an index')) {
        // Try to extract the console URL if present in the message
        const urlMatch = msg.match(/https:\/\/console\.firebase\.google\.com[^\s)]+/)
        const indexUrl = urlMatch ? urlMatch[0] : undefined

        toast({
          title: 'Firestore Index Required',
          description: indexUrl
            ? `This query requires a Firestore composite index. Create it here: ${indexUrl}`
            : 'This query requires a Firestore composite index. Create it in the Firebase console.',
          variant: 'destructive',
        })
      } else {
        toast({
          title: 'Error',
          description: `Failed to load interviews: ${msg}`,
          variant: 'destructive',
        })
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteInterview = async () => {
    if (!interviewToDelete) return

    try {
      await interviewService.delete(interviewToDelete)
      setInterviews(interviews.filter(i => i.id !== interviewToDelete))
      toast({
        title: "Success",
        description: "Interview deleted successfully.",
      })
    } catch (error) {
      console.error('Error deleting interview:', error)
      toast({
        title: "Error",
        description: "Failed to delete interview. Please try again.",
        variant: "destructive",
      })
    } finally {
      setDeleteDialogOpen(false)
      setInterviewToDelete(null)
    }
  }

  const handleStartInterview = (id: string) => {
    navigate(`/interview/${id}`)
  }

  const handleEditInterview = (id: string) => {
    navigate(`/interview/${id}/edit`)
  }

  const handleViewInterview = (id: string) => {
    navigate(`/interview/${id}/view`)
  }

  const handleViewFeedback = (id: string) => {
    navigate(`/interview/${id}/feedback`)
  }

  const handleDeleteInterviewClick = (id: string) => {
    setInterviewToDelete(id)
    setDeleteDialogOpen(true)
  }

  // Filter interviews based on search and filters
  const filteredInterviews = interviews.filter(interview => {
    const matchesSearch = interview.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         interview.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         interview.position.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || interview.status === statusFilter
    const matchesExperience = experienceFilter === "all" || interview.experienceLevel === experienceFilter
    const matchesType = typeFilter === "all" || interview.interviewType === typeFilter

    return matchesSearch && matchesStatus && matchesExperience && matchesType
  })

  // Calculate statistics
  const stats = {
    total: interviews.length,
    completed: interviews.filter(i => i.status === 'completed').length,
    inProgress: interviews.filter(i => i.status === 'in_progress').length,
    ready: interviews.filter(i => i.status === 'ready').length,
  }

  if (!isLoaded) {
    return <Loader size="lg" text="Loading dashboard..." />
  }

  if (!user) {
    return <div>Please sign in to access the dashboard.</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user.firstName || 'User'}!
          </h1>
          <p className="text-gray-600">
            Practice your interview skills with AI-powered mock interviews.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Interviews</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Users className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">{stats.inProgress}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <Calendar className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Ready to Start</p>
                <p className="text-2xl font-bold text-gray-900">{stats.ready}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search interviews..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as InterviewStatus | "all")}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="ready">Ready</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={experienceFilter} onValueChange={(value) => setExperienceFilter(value as ExperienceLevel | "all")}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="entry">Entry</SelectItem>
                  <SelectItem value="mid">Mid</SelectItem>
                  <SelectItem value="senior">Senior</SelectItem>
                  <SelectItem value="lead">Lead</SelectItem>
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as InterviewType | "all")}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="technical">Technical</SelectItem>
                  <SelectItem value="behavioral">Behavioral</SelectItem>
                  <SelectItem value="mixed">Mixed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <NewInterviewForm onSuccess={loadInterviews} />
          </div>
        </div>

        {/* Interviews Grid */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader size="lg" text="Loading interviews..." />
          </div>
        ) : filteredInterviews.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Calendar className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No interviews found</h3>
            <p className="text-gray-600 mb-6">
              {interviews.length === 0 
                ? "Get started by creating your first mock interview."
                : "Try adjusting your search or filters."
              }
            </p>
            {interviews.length === 0 && (
              <NewInterviewForm 
                onSuccess={loadInterviews}
                trigger={
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Interview
                  </Button>
                }
              />
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInterviews.map((interview) => (
              <InterviewCard
                key={interview.id}
                interview={interview}
                onStart={handleStartInterview}
                onEdit={handleEditInterview}
                onDelete={handleDeleteInterviewClick}
                onView={handleViewInterview}
                onFeedback={handleViewFeedback}
              />
            ))}
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Interview</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this interview? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteInterview}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  )
}
