"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Filter, Download, Save, BookMarked, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import Footer from "@/components/footer"
import type { AnalysisResult } from "@/lib/question-analyzer"
import { saveReport } from "@/lib/storage"

interface Question {
  id: string
  text: string
  marks: number
  topic: string
  year: string
  difficulty: "Easy" | "Medium" | "Hard"
  frequency: number
  weightage: number
  priority: number
}

export default function ResultsPage() {
  const { toast } = useToast()
  const [questions, setQuestions] = useState<Question[]>([])
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [subjectName, setSubjectName] = useState<string>("")
  const [fileNames, setFileNames] = useState<string[]>([])
  const [selectedTopics, setSelectedTopics] = useState<string[]>([])
  const [selectedDifficulty, setSelectedDifficulty] = useState<string[]>([])
  const [selectedYear, setSelectedYear] = useState<string>("")
  const [sortBy, setSortBy] = useState<string>("priority")

  useEffect(() => {
    // Get data from localStorage
    const storedAnalysis = localStorage.getItem("currentAnalysis")
    const storedSubject = localStorage.getItem("currentSubject")
    const storedFileNames = localStorage.getItem("currentFileNames")

    if (storedAnalysis) {
      const analysis: AnalysisResult = JSON.parse(storedAnalysis)
      setQuestions(analysis.questions)
      setFilteredQuestions(analysis.questions)
    }

    if (storedSubject) {
      setSubjectName(storedSubject)
    }

    if (storedFileNames) {
      setFileNames(JSON.parse(storedFileNames))
    }

    // Simulate loading delay
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    // Apply filters and sorting
    let result = [...questions]

    // Apply topic filter
    if (selectedTopics.length > 0) {
      result = result.filter((q) => selectedTopics.includes(q.topic))
    }

    // Apply difficulty filter
    if (selectedDifficulty.length > 0) {
      result = result.filter((q) => selectedDifficulty.includes(q.difficulty))
    }

    // Apply year filter
    if (selectedYear) {
      result = result.filter((q) => q.year === selectedYear)
    }

    // Apply sorting
    if (sortBy === "priority") {
      result.sort((a, b) => b.priority - a.priority)
    } else if (sortBy === "frequency") {
      result.sort((a, b) => b.frequency - a.frequency)
    } else if (sortBy === "marks") {
      result.sort((a, b) => b.marks - a.marks)
    } else if (sortBy === "year") {
      result.sort((a, b) => b.year.localeCompare(a.year))
    }

    setFilteredQuestions(result)
  }, [questions, selectedTopics, selectedDifficulty, selectedYear, sortBy])

  const topics = Array.from(new Set(questions.map((q) => q.topic)))
  const years = Array.from(new Set(questions.map((q) => q.year)))
  const difficulties = ["Easy", "Medium", "Hard"]

  const toggleTopic = (topic: string) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter((t) => t !== topic))
    } else {
      setSelectedTopics([...selectedTopics, topic])
    }
  }

  const toggleDifficulty = (difficulty: string) => {
    if (selectedDifficulty.includes(difficulty)) {
      setSelectedDifficulty(selectedDifficulty.filter((d) => d !== difficulty))
    } else {
      setSelectedDifficulty([...selectedDifficulty, difficulty])
    }
  }

  const totalMarks = filteredQuestions.reduce((sum, q) => sum + q.marks, 0)
  const totalFrequency = filteredQuestions.reduce((sum, q) => sum + q.frequency, 0)
  const estimatedStudyMarks = filteredQuestions.slice(0, 10).reduce((sum, q) => sum + q.marks * q.frequency, 0)

  // Handle save report
  const handleSaveReport = () => {
    try {
      const analysis: AnalysisResult = {
        questions,
        totalQuestions: questions.length,
        totalMarks: questions.reduce((sum, q) => sum + q.marks, 0),
        topicDistribution: {},
        yearDistribution: {},
      }

      // Calculate distributions
      for (const question of questions) {
        analysis.topicDistribution[question.topic] = (analysis.topicDistribution[question.topic] || 0) + 1
        analysis.yearDistribution[question.year] = (analysis.yearDistribution[question.year] || 0) + 1
      }

      saveReport(subjectName, analysis, fileNames)
      
      toast({
        title: "Report Saved",
        description: `Analysis for ${subjectName} has been saved successfully.`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save report. Please try again.",
        variant: "destructive",
      })
    }
  }

  // Handle export
  const handleExport = () => {
    const dataStr = JSON.stringify({
      subject: subjectName,
      questions: filteredQuestions,
      totalMarks,
      totalQuestions: filteredQuestions.length,
    }, null, 2)
    
    const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`
    const exportFileDefaultName = `${subjectName.replace(/\s+/g, '_')}_analysis.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
    
    toast({
      title: "Export Complete",
      description: "Analysis has been exported successfully.",
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
          <p className="mt-4 text-lg">Analyzing extracted questions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="flex-grow p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <Button variant="outline" size="sm" asChild>
              <Link href="/upload" className="flex items-center gap-1">
                <ArrowLeft className="h-4 w-4" /> Back to Upload
              </Link>
            </Button>
          </div>

          <div className="mb-8">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold">{subjectName} - Question Analysis</h1>
                <p className="text-muted-foreground mt-2">
                  Analyzed {questions.length} questions from {fileNames.length} file{fileNames.length > 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleSaveReport}>
                  <Save className="h-4 w-4 mr-2" /> Save Report
                </Button>
                <Button variant="outline" onClick={handleExport}>
                  <Download className="h-4 w-4 mr-2" /> Export
                </Button>
                <Button asChild>
                  <Link href="/reports">
                    <BookMarked className="h-4 w-4 mr-2" /> View Reports
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Priority Study List */}
          <Card className="mb-6 border-primary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Priority Study List
              </CardTitle>
              <CardDescription>
                Top 10 high-priority questions based on frequency, marks, and difficulty
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {filteredQuestions.slice(0, 10).map((question, index) => (
                  <div key={question.id} className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{question.id} - {question.topic}</p>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          Priority: {question.priority.toFixed(1)}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {question.marks}M × {question.frequency}F
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm font-medium text-green-900">
                  Estimated Impact: ~{estimatedStudyMarks} marks
                </p>
                <p className="text-xs text-green-700 mt-1">
                  Focus on these questions for maximum exam preparation efficiency
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <Card className="sticky top-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Filter className="h-5 w-5" />
                    Filters
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Sort By</label>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="priority">Priority Score (High to Low)</SelectItem>
                        <SelectItem value="frequency">Frequency (High to Low)</SelectItem>
                        <SelectItem value="marks">Marks (High to Low)</SelectItem>
                        <SelectItem value="year">Year (Newest First)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium mb-2">Topics</h3>
                    <div className="flex flex-wrap gap-2">
                      {topics.map((topic) => (
                        <Badge
                          key={topic}
                          variant={selectedTopics.includes(topic) ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => toggleTopic(topic)}
                        >
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium mb-2">Difficulty</h3>
                    <div className="flex flex-wrap gap-2">
                      {difficulties.map((difficulty) => (
                        <Badge
                          key={difficulty}
                          variant={selectedDifficulty.includes(difficulty) ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => toggleDifficulty(difficulty)}
                        >
                          {difficulty}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium mb-2">Year</h3>
                    <div className="flex flex-wrap gap-2">
                      <Badge
                        variant={selectedYear === "" ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => setSelectedYear("")}
                      >
                        All
                      </Badge>
                      {years.map((year) => (
                        <Badge
                          key={year}
                          variant={selectedYear === year ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => setSelectedYear(year)}
                        >
                          {year}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Total Questions:</span>
                      <Badge>{filteredQuestions.length}</Badge>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Total Marks:</span>
                      <Badge variant="secondary">{totalMarks}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Total Frequency:</span>
                      <Badge variant="outline">{totalFrequency}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Est. Study Impact:</span>
                      <Badge className="bg-green-600">{estimatedStudyMarks}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-2">
              <Tabs defaultValue="all">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="all">All Questions ({filteredQuestions.length})</TabsTrigger>
                  <TabsTrigger value="1-mark">
                    1 Mark ({filteredQuestions.filter((q) => q.marks === 1).length})
                  </TabsTrigger>
                  <TabsTrigger value="2-mark">
                    2 Marks ({filteredQuestions.filter((q) => q.marks === 2).length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="space-y-4 mt-4">
                  {filteredQuestions.map((question) => (
                    <QuestionCard key={question.id} question={question} />
                  ))}
                </TabsContent>

                <TabsContent value="1-mark" className="space-y-4 mt-4">
                  {filteredQuestions
                    .filter((q) => q.marks === 1)
                    .map((question) => (
                      <QuestionCard key={question.id} question={question} />
                    ))}
                </TabsContent>

                <TabsContent value="2-mark" className="space-y-4 mt-4">
                  {filteredQuestions
                    .filter((q) => q.marks === 2)
                    .map((question) => (
                      <QuestionCard key={question.id} question={question} />
                    ))}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}

function QuestionCard({ question }: { question: Question }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{question.id}</Badge>
            <Badge>{question.topic}</Badge>
            <Badge variant="secondary">{question.year}</Badge>
          </div>
          <div className="flex gap-2">
            <Badge variant="destructive">
              {question.marks} mark{question.marks > 1 ? "s" : ""}
            </Badge>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              Freq: {question.frequency}
            </Badge>
            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
              Priority: {question.priority.toFixed(1)}
            </Badge>
          </div>
        </div>
        <p className="text-sm">{question.text}</p>
        <div className="flex justify-between items-center mt-3">
          <Badge
            variant="outline"
            className={
              question.difficulty === "Easy"
                ? "bg-green-50 text-green-700 border-green-200"
                : question.difficulty === "Medium"
                  ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                  : "bg-red-50 text-red-700 border-red-200"
            }
          >
            {question.difficulty}
          </Badge>
          <Button variant="outline" size="sm">
            View Solution
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

