"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileUp, X } from "lucide-react"
import { Progress } from "@/components/ui/progress"

export default function UploadPaper() {
  const [file, setFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string>("")

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("")
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0]

      // Validate file type
      if (selectedFile.type !== "application/pdf") {
        setError("Please upload a PDF file")
        return
      }

      // Validate file size (max 10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError("File size should not exceed 10MB")
        return
      }

      setFile(selectedFile)
    }
  }

  const removeFile = () => {
    setFile(null)
  }

  const processFile = () => {
    if (!file) return

    setIsProcessing(true)
    setProgress(0)

    // Simulate processing
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval)
          return prev
        }
        return prev + 5
      })
    }, 200)

    // Simulate completion
    setTimeout(() => {
      clearInterval(interval)
      setProgress(100)
      setIsProcessing(false)
      // Here you would normally handle the extracted questions
    }, 3000)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload GATE Paper</CardTitle>
      </CardHeader>
      <CardContent>
        {!file ? (
          <div
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:bg-gray-50"
            onClick={() => document.getElementById("file-upload")?.click()}
          >
            <FileUp className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 text-sm text-gray-600">Click to upload or drag and drop</p>
            <p className="mt-1 text-xs text-gray-500">PDF up to 10MB</p>
            <input id="file-upload" type="file" className="hidden" accept=".pdf" onChange={handleFileChange} />
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center">
                <div className="mr-3 p-2 bg-gray-100 rounded-md">
                  <FileUp className="h-6 w-6 text-gray-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={removeFile} disabled={isProcessing}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {isProcessing && (
              <div className="mt-4">
                <div className="flex justify-between mb-1">
                  <span className="text-sm">Processing paper...</span>
                  <span className="text-sm font-medium">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
                <p className="mt-2 text-xs text-gray-500">
                  {progress < 30 && "Analyzing document structure..."}
                  {progress >= 30 && progress < 60 && "Extracting questions..."}
                  {progress >= 60 && progress < 90 && "Identifying topics and difficulty..."}
                  {progress >= 90 && "Finalizing results..."}
                </p>
              </div>
            )}

            {!isProcessing && (
              <Button className="w-full mt-4" onClick={processFile}>
                Extract Questions
              </Button>
            )}
          </div>
        )}

        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </CardContent>
    </Card>
  )
}

