import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Calendar, 
  Clock, 
  Building, 
  Users, 
  Play, 
  Edit, 
  Trash2, 
  Eye,
  CheckCircle,
  AlertCircle,
  Pause
} from "lucide-react"
import { formatDate } from "@/config/lib/utils"
import type { Interview } from "@/types"
import { cn } from "@/config/lib/utils"

interface InterviewCardProps {
  interview: Interview
  onStart: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
  onView: (id: string) => void
  onFeedback?: (id: string) => void
}

export function InterviewCard({ 
  interview, 
  onStart, 
  onEdit, 
  onDelete, 
  onView,
  onFeedback
}: InterviewCardProps) {
  const getStatusIcon = (status: Interview['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'in_progress':
        return <Play className="h-4 w-4 text-blue-600" />
      case 'ready':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />
      case 'draft':
        return <Pause className="h-4 w-4 text-gray-600" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: Interview['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'ready':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'draft':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getExperienceLevelColor = (level: Interview['experienceLevel']) => {
    switch (level) {
      case 'entry':
        return 'bg-green-100 text-green-800'
      case 'mid':
        return 'bg-blue-100 text-blue-800'
      case 'senior':
        return 'bg-purple-100 text-purple-800'
      case 'lead':
        return 'bg-orange-100 text-orange-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getInterviewTypeColor = (type: Interview['interviewType']) => {
    switch (type) {
      case 'technical':
        return 'bg-emerald-100 text-emerald-800'
      case 'behavioral':
        return 'bg-blue-100 text-blue-800'
      case 'mixed':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Card className="group hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold line-clamp-1">
              {interview.title}
            </CardTitle>
            <CardDescription className="flex items-center space-x-2">
              <Building className="h-4 w-4 text-muted-foreground" />
              <span>{interview.company}</span>
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            {getStatusIcon(interview.status)}
            <Badge 
              variant="outline" 
              className={cn("text-xs", getStatusColor(interview.status))}
            >
              {interview.status.replace('_', ' ')}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <div className="flex items-center space-x-1">
            <Clock className="h-4 w-4" />
            <span>{interview.duration} min</span>
          </div>
          <div className="flex items-center space-x-1">
            <Users className="h-4 w-4" />
            <span>{interview.questions.length} questions</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge 
            variant="secondary" 
            className={cn("text-xs", getExperienceLevelColor(interview.experienceLevel))}
          >
            {interview.experienceLevel}
          </Badge>
          <Badge 
            variant="secondary" 
            className={cn("text-xs", getInterviewTypeColor(interview.interviewType))}
          >
            {interview.interviewType}
          </Badge>
        </div>

        <div className="text-xs text-muted-foreground">
          <div className="flex items-center space-x-1">
            <Calendar className="h-3 w-3" />
            <span>Created {formatDate(interview.createdAt)}</span>
          </div>
          {interview.completedAt && (
            <div className="flex items-center space-x-1 mt-1">
              <CheckCircle className="h-3 w-3" />
              <span>Completed {formatDate(interview.completedAt)}</span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-3">
        <div className="flex w-full space-x-2">
          {interview.status === 'ready' && (
            <Button 
              onClick={() => onStart(interview.id)} 
              className="flex-1"
              size="sm"
            >
              <Play className="h-4 w-4 mr-2" />
              Start
            </Button>
          )}
          
          {interview.status === 'draft' && (
            <Button 
              onClick={() => onEdit(interview.id)} 
              variant="default"
              className="flex-1"
              size="sm"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          )}

          <Button 
            onClick={() => onView(interview.id)} 
            variant="outline"
            size="sm"
          >
            <Eye className="h-4 w-4" />
          </Button>

            {interview.status === 'completed' && onFeedback && (
            <Button
              onClick={() => onFeedback(interview.id)}
              variant="ghost"
              size="sm"
              className="ml-2"
            >
              Feedback
            </Button>
          )}

          <Button 
            onClick={() => onDelete(interview.id)} 
            variant="outline"
            size="sm"
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
