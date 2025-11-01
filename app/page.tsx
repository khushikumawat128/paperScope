import Link from "next/link"
import { Button } from "@/components/ui/button"
import { FileText, ArrowRight, ChevronDown, Search, FileUp, BarChart3, Clock } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import Footer from "@/components/footer"

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="w-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 px-4 text-center py-32 min-h-screen">
        <div className="flex items-center justify-center gap-2 text-4xl font-bold text-primary md:text-5xl">
          <FileText className="h-10 w-10 md:h-12 md:w-12" />
          <span>PaperScope</span>
        </div>
        <p className="mt-4 text-xl text-muted-foreground md:text-2xl">Analyze papers with precision and insight</p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Button size="lg" className="gap-2" asChild>
            <Link href="/upload">
              Try It <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>

          <Button variant="outline" size="lg" asChild>
            <Link href="/signup">Create Account</Link>
          </Button>
        </div>

        <div className="mt-16">
          <Button variant="ghost" size="sm" className="animate-bounce" asChild>
            <a href="#about">
              <ChevronDown className="h-6 w-6" />
            </a>
          </Button>
        </div>
      </section>

      {/* What PaperScope Is */}
      <section id="about" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-8">What PaperScope Is</h2>

          <div className="flex justify-center mb-8">
            <FileText className="h-16 w-16" />
          </div>

          <p className="text-center text-lg text-muted-foreground max-w-4xl mx-auto mb-16">
            PaperScope is an advanced academic paper analysis tool designed for researchers, students, and academics. It
            leverages artificial intelligence to help users quickly understand, extract, and analyze information from
            scholarly articles and research papers.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <h3 className="text-xl font-semibold mb-3">For Researchers</h3>
                <p className="text-muted-foreground">
                  Accelerate your research by quickly extracting key information from papers.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <h3 className="text-xl font-semibold mb-3">For Students</h3>
                <p className="text-muted-foreground">Better understand complex academic papers for your studies.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <h3 className="text-xl font-semibold mb-3">For Academics</h3>
                <p className="text-muted-foreground">
                  Stay up-to-date with research by processing more papers in less time.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How PaperScope Works */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-8">How PaperScope Works</h2>

          <p className="text-center text-lg text-muted-foreground max-w-4xl mx-auto mb-16">
            Our platform uses advanced AI to transform how you interact with academic papers
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            <Card>
              <CardContent className="p-8 text-center">
                <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">1. Upload Your Paper</h3>
                <p className="text-muted-foreground">
                  Simply upload your academic paper in PDF format or paste the text directly into PaperScope.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-8 text-center">
                <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FileUp className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">2. AI Analysis</h3>
                <p className="text-muted-foreground">
                  Our AI engine analyzes the content, identifying key concepts, methodologies, findings, and
                  conclusions.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-8 text-center">
                <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <BarChart3 className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">3. Interactive Results</h3>
                <p className="text-muted-foreground">
                  Receive a comprehensive breakdown of the paper with interactive visualizations and summaries.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-8 text-center">
                <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Clock className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">4. Ask Questions</h3>
                <p className="text-muted-foreground">
                  Ask specific questions about the paper and get accurate, contextual answers based on the content.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {["Save research time", "Improve comprehension", "Extract key information", "Multiple languages"].map(
              (benefit, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="bg-green-500 rounded-full p-1">
                    <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-muted-foreground">{benefit}</span>
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* Feedback Section */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-8">We Value Your Feedback</h2>

          <p className="text-center text-lg text-muted-foreground max-w-4xl mx-auto mb-12">
            Help us improve PaperScope by sharing your experience
          </p>

          <form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="name" className="font-medium">
                  Name
                </label>
                <input id="name" type="text" placeholder="Your name" className="w-full p-3 border rounded-md" />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="font-medium">
                  Email
                </label>
                <input id="email" type="email" placeholder="Your email" className="w-full p-3 border rounded-md" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-medium">How would you rate your experience?</label>
              <div className="flex gap-4">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <label key={rating} className="flex items-center gap-2">
                    <input type="radio" name="rating" value={rating} defaultChecked={rating === 5} />
                    {rating}
                  </label>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">1 = Poor, 5 = Excellent</p>
            </div>

            <div className="space-y-2">
              <label htmlFor="feedback" className="font-medium">
                Your Feedback
              </label>
              <textarea
                id="feedback"
                rows={6}
                placeholder="Share your thoughts, suggestions, or report issues..."
                className="w-full p-3 border rounded-md"
              ></textarea>
            </div>

            <Button className="w-full">Submit Feedback</Button>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  )
}

