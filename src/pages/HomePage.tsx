import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Play, 
  Brain, 
  Mic, 
  Video, 
  MessageSquare, 
  ArrowRight,
  CheckCircle,
  Zap
} from "lucide-react"

export function HomePage() {
  const features = [
    {
      icon: Brain,
      title: "AI-Powered Questions",
      description: "Generate personalized interview questions based on job requirements and your experience level."
    },
    {
      icon: Mic,
      title: "Voice Recording",
      description: "Record your answers with high-quality audio and get real-time transcription."
    },
    {
      icon: Video,
      title: "Webcam Integration",
      description: "Practice with video recording to improve your presentation and body language."
    },
    {
      icon: MessageSquare,
      title: "AI Feedback",
      description: "Receive detailed feedback on your answers with scores and improvement suggestions."
    }
  ]

  const benefits = [
    "Practice with realistic interview scenarios",
    "Get instant feedback on your performance",
    "Track your progress over time",
    "Build confidence for real interviews",
    "Access anytime, anywhere"
  ]

  const stats = [
    { label: "Questions Generated", value: "10,000+" },
    { label: "Interviews Completed", value: "5,000+" },
    { label: "Success Rate", value: "85%" },
    { label: "User Satisfaction", value: "4.8/5" }
  ]

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-secondary/50">
        <div className="container mx-auto px-4 py-20">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="secondary" className="mb-4">
              <Zap className="h-3 w-3 mr-1" />
              AI-Powered Mock Interviews
            </Badge>
            
            <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
              Master Your Next
              <span className="text-primary"> Interview</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Practice with AI-generated questions, record your answers, and get instant feedback 
              to ace your next job interview.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="text-lg px-8 py-6">
                <Link to="/sign-up">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6">
                <Link to="/sign-in">
                  Sign In
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-background border-y border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Our AI-powered platform provides a complete interview preparation experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="mx-auto h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-secondary/50 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto item-center">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Why Choose Our Platform?
              </h2>
              <p className="text-xl text-muted-foreground">
                Join thousands of job seekers who have improved their interview skills with our AI-powered platform.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mx-auto">
              <div className="space-y-6">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <CheckCircle className="h-6 w-6 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground">{benefit}</p>
                  </div>
                ))}
              </div>

              <div className="bg-primary rounded-lg p-8 text-foreground">
                <h3 className="text-2xl font-bold mb-4">Ready to Get Started?</h3>
                <p className="mb-6 opacity-90">
                  Create your first mock interview in minutes and start practicing with AI-generated questions.
                </p>
                <Button asChild variant="secondary" size="lg">
                  <Link to="/sign-up">
                    Start Practicing Now
                    <Play className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="bg-primary rounded-2xl p-12 text-center text-foreground">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Ace Your Next Interview?
            </h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
              Join our community of successful job seekers and start practicing with AI-powered mock interviews today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center text-popover-foreground">
              <Button asChild variant="secondary" size="lg" className="text-lg px-8 py-6">
                <Link to="/sign-up">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6 border-secondary text-secondary-foreground hover:bg-secondary/80">
                <Link to="/sign-in">
                  Sign In
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

