"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Upload, ArrowLeft, FileUp, X, AlertCircle, Trash2, Image } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Footer from "@/components/footer"
import { processFiles } from "@/lib/pdf-processor"
import { analyzeQuestions } from "@/lib/question-analyzer"

interface UploadedFile {
  id: string
  file: File
  progress: number
  status: "pending" | "processing" | "complete" | "error"
  error?: string
}

export default function UploadPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [subjectName, setSubjectName] = useState<string>("")
  const [error, setError] = useState<string>("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [overallProgress, setOverallProgress] = useState(0)

  // Handle file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("")
    if (e.target.files && e.target.files.length > 0) {
      const newFiles: UploadedFile[] = []

      Array.from(e.target.files).forEach((file) => {
        // Validate file type (PDF or images)
        const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg']
        if (!validTypes.includes(file.type)) {
          setError("Please upload PDF or image files only (PNG, JPG, JPEG)")
          return
        }

        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
          setError("File size should not exceed 10MB")
          return
        }

        // Check for duplicate files
        if (files.some((f) => f.file.name === file.name)) {
          return
        }

        newFiles.push({
          id: Math.random().toString(36).substring(2, 9),
          file,
          progress: 0,
          status: "pending",
        })
      })

      setFiles([...files, ...newFiles])
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  // Remove file
  const removeFile = (id: string) => {
    setFiles(files.filter((file) => file.id !== id))
  }

  // Process PDFs and images with analysis
  const handleProcess = async () => {
    if (files.length === 0) {
      setError("Please upload at least one PDF or image file")
      return
    }

    if (!subjectName.trim()) {
      setError("Please enter a subject name")
      return
    }

    setIsProcessing(true)
    setOverallProgress(0)

    // Update status of all files to processing
    setFiles(
      files.map((file) => ({
        ...file,
        status: "processing",
        progress: 0,
      })),
    )

    try {
      // Extract text from files
      const actualFiles = files.map(f => f.file)
      const extractedTexts = await processFiles(actualFiles, (fileIndex, progress) => {
        const fileId = files[fileIndex].id
        setFiles((prevFiles) => {
          const updated = prevFiles.map((file) =>
            file.id === fileId ? { ...file, progress, status: progress === 100 ? "complete" : "processing" } : file,
          )
          // Update overall progress (file processing contributes 0-50%)
          const completed = updated.filter((f) => f.status === "complete").length
          const overall = Math.floor((completed / files.length) * 50)
          setOverallProgress((p) => Math.max(p, overall))
          return updated
        })
      })

      // Analyze questions
      setOverallProgress(60)
      const analysis = analyzeQuestions(extractedTexts)
      
      setOverallProgress(80)

      // Store analysis results
      localStorage.setItem("currentAnalysis", JSON.stringify(analysis))
      localStorage.setItem("currentSubject", subjectName)
      localStorage.setItem("currentFileNames", JSON.stringify(files.map(f => f.file.name)))

      setOverallProgress(100)

      // Navigate to results page
      setTimeout(() => {
        router.push("/results")
      }, 500)
    } catch (err) {
      console.error(err)
      setError("Error processing files. Please try again.")
      setIsProcessing(false)
      setFiles(
        files.map((file) => ({
          ...file,
          status: "error",
          error: "Processing failed",
        })),
      )
    }
  }

  // Generate mock questions based on number of files
  const generateMockQuestions = (fileCount: number) => {
    const baseQuestions = [
      {
        id: "Q1",
        text: "Consider the context-free grammar G below S→aSb|X X→aX|Xb|a|b, where S and X are non-terminals, and a and b are terminal symbols. The starting non-terminal is S. Which one of the following statements is CORRECT?",
        marks: 2,
        topic: "Theory of Computation",
        year: "2023",
        difficulty: "Medium",
        frequency: fileCount > 1 ? fileCount : 1,
      },
      {
        id: "Q2",
        text: "Consider the language L over the alphabet {0,1}, given below: L={w∈{0,1}* | w does not contain three or more consecutive 1's}. The minimum number of states in a Deterministic Finite-State Automaton (DFA) for L is?",
        marks: 2,
        topic: "Theory of Computation",
        year: "2023",
        difficulty: "Hard",
        frequency: Math.floor(fileCount / 2) + 1,
      },
      {
        id: "Q3",
        text: "Consider a 3-stage pipelined processor having a delay of 10 ns, 20 ns, and 14 ns, for the first, second, and the third stages, respectively. The total execution time for executing 100 instructions on this processor is?",
        marks: 1,
        topic: "Computer Architecture",
        year: "2023",
        difficulty: "Medium",
        frequency: fileCount,
      },
      {
        id: "Q4",
        text: "An 8-way set associative cache of size 64 KB is used in a system with 32-bit address. The address is sub-divided into TAG, INDEX, and BLOCK OFFSET. The number of bits in the TAG is?",
        marks: 2,
        topic: "Computer Architecture",
        year: "2023",
        difficulty: "Hard",
        frequency: Math.ceil(fileCount / 2),
      },
      {
        id: "Q5",
        text: "Consider a digital display system (DDS) shown in the figure that displays the contents of register X. A 16-bit code word is used to load a word in X, either from S or from R. S is a 1024-word memory segment and R is a 32-word register file. Based on the value of mode bit M, T selects an input word to load in X. P and Q interface with the corresponding bits in the code word to choose the addressed word. Which one of the following represents the functionality of P, Q, and T?",
        marks: 2,
        topic: "Digital Logic",
        year: "2022",
        difficulty: "Medium",
        frequency: fileCount > 1 ? fileCount - 1 : 1,
      },
      {
        id: "Q6",
        text: "The number of ways in which 5 different toys can be distributed among 3 children such that each child gets at least one toy is:",
        marks: 1,
        topic: "Discrete Mathematics",
        year: "2022",
        difficulty: "Easy",
        frequency: Math.floor(fileCount * 0.7) + 1,
      },
      {
        id: "Q7",
        text: "Consider a hash table with 9 slots. The hash function is h(k) = k mod 9. The collisions are resolved by chaining. The following 9 keys are inserted in the order: 5, 28, 19, 15, 20, 33, 12, 17, 10. The maximum, minimum, and average chain lengths in the hash table, respectively, are:",
        marks: 2,
        topic: "Data Structures",
        year: "2021",
        difficulty: "Medium",
        frequency: fileCount,
      },
    ]

    // Add more questions if multiple files are uploaded
    if (fileCount > 1) {
      baseQuestions.push(
        {
          id: "Q8",
          text: "The time complexity of Dijkstra's single source shortest path algorithm on a complete graph with n vertices using adjacency matrix representation is:",
          marks: 1,
          topic: "Algorithms",
          year: "2021",
          difficulty: "Medium",
          frequency: Math.ceil(fileCount * 0.8),
        },
        {
          id: "Q9",
          text: "Consider a system with 3 processes and 4 resource types. The current allocation and maximum demand matrices are given below. Which of the following statements is TRUE?",
          marks: 2,
          topic: "Operating Systems",
          year: "2020",
          difficulty: "Hard",
          frequency: Math.floor(fileCount / 2),
        },
        {
          id: "Q10",
          text: "In the context of ER model, the minimum number of entities that can participate in a relationship of cardinality m:n is:",
          marks: 1,
          topic: "Database Systems",
          year: "2020",
          difficulty: "Easy",
          frequency: fileCount,
        },
      )
    }

    return baseQuestions
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="flex-grow p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <Button variant="outline" size="sm" asChild>
              <Link href="/" className="flex items-center gap-1">
                <ArrowLeft className="h-4 w-4" /> Back to Home
              </Link>
            </Button>
          </div>

          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold mb-2">Upload Question Papers</h1>
            <p className="text-muted-foreground">
              Upload PDF files or images to analyze and extract important questions
            </p>
          </div>

          <Card className="shadow-md mb-8">
            <CardHeader>
              <CardTitle>Upload Question Papers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <Label htmlFor="subject">Subject Name *</Label>
                <Input
                  id="subject"
                  type="text"
                  placeholder="e.g., Computer Science, Mathematics, Physics"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  disabled={isProcessing}
                  className="mt-1"
                />
              </div>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div
                className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-12 cursor-pointer hover:bg-gray-50 transition-colors mb-6"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  setError("")
                  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    const droppedFiles = Array.from(e.dataTransfer.files)
                    const newFiles: UploadedFile[] = []

                    droppedFiles.forEach((file) => {
                      // Validate file type
                      const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg']
                      if (!validTypes.includes(file.type)) {
                        setError("Please upload PDF or image files only")
                        return
                      }

                      // Validate file size (max 10MB)
                      if (file.size > 10 * 1024 * 1024) {
                        setError("File size should not exceed 10MB")
                        return
                      }

                      // Check for duplicate files
                      if (files.some((f) => f.file.name === file.name)) {
                        return
                      }

                      newFiles.push({
                        id: Math.random().toString(36).substring(2, 9),
                        file,
                        progress: 0,
                        status: "pending",
                      })
                    })

                    setFiles([...files, ...newFiles])
                  }
                }}
              >
                <Upload className="mb-4 h-12 w-12 text-muted-foreground" />
                <p className="mb-2 text-lg font-medium">Drag and drop your files here</p>
                <p className="mb-6 text-sm text-muted-foreground">PDF or Image files (PNG, JPG)</p>
                <Button asChild>
                  <label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                      accept=".pdf,.png,.jpg,.jpeg"
                      multiple
                    />
                    <FileUp className="mr-2 h-4 w-4" /> Select Files
                  </label>
                </Button>
              </div>

              {files.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-medium">Uploaded Files ({files.length})</h3>

                  {files.map((file) => (
                    <div key={file.id} className="rounded-lg border bg-white p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          {file.file.type.startsWith('image/') ? (
                            <Image className="h-8 w-8 text-primary" />
                          ) : (
                            <FileText className="h-8 w-8 text-primary" />
                          )}
                          <div>
                            <p className="font-medium">{file.file.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {(file.file.size / 1024 / 1024).toFixed(2)} MB • {file.file.type.startsWith('image/') ? 'Image' : 'PDF Document'}
                            </p>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => removeFile(file.id)} disabled={isProcessing}>
                          {file.status === "pending" ? <Trash2 className="h-4 w-4" /> : <X className="h-4 w-4" />}
                        </Button>
                      </div>

                      {file.status === "processing" || file.status === "complete" ? (
                        <div>
                          <div className="flex justify-between mb-1">
                            <p className="text-sm">{file.status === "processing" ? "Processing..." : "Complete"}</p>
                            <p className="text-sm font-medium">{file.progress}%</p>
                          </div>
                          <Progress value={file.progress} className="h-2" />
                          {file.status === "processing" && (
                            <p className="mt-2 text-xs text-muted-foreground">
                              {file.progress < 30 && (file.file.type.startsWith('image/') ? "Performing OCR..." : "Extracting text from PDF...")}
                              {file.progress >= 30 && file.progress < 60 && "Identifying question patterns..."}
                              {file.progress >= 60 && file.progress < 90 && "Analyzing questions..."}
                              {file.progress >= 90 && "Finalizing..."}
                            </p>
                          )}
                        </div>
                      ) : file.status === "error" ? (
                        <p className="text-sm text-red-500">{file.error || "Error processing file"}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col">
              <Button 
                onClick={handleProcess} 
                disabled={files.length === 0 || isProcessing || !subjectName.trim()} 
                className="w-full mb-4"
              >
                {isProcessing ? "Processing Files..." : "Analyze Questions"}
              </Button>

              {isProcessing && (
                <div className="w-full">
                  <div className="flex justify-between mb-1">
                    <p className="text-sm">Overall Progress</p>
                    <p className="text-sm font-medium">{overallProgress}%</p>
                  </div>
                  <Progress value={overallProgress} className="h-2" />
                </div>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  )
}

