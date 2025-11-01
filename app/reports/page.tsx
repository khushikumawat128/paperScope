"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Trash2, Eye, Download, FileText, Calendar, BookMarked } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast"
import Footer from "@/components/footer"
import { getAllReports, deleteReport, exportReport, getStorageStats, type SubjectReport } from "@/lib/storage"

export default function ReportsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [reports, setReports] = useState<SubjectReport[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [storageStats, setStorageStats] = useState({
    reportsCount: 0,
    totalQuestions: 0,
    totalMarks: 0,
    storageSize: "0 KB",
  })

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = () => {
    const allReports = getAllReports()
    setReports(allReports)
    setStorageStats(getStorageStats())
    setIsLoading(false)
  }

  const handleDelete = (id: string, subjectName: string) => {
    const success = deleteReport(id)
    if (success) {
      toast({
        title: "Report Deleted",
        description: `Report for ${subjectName} has been deleted.`,
      })
      loadReports()
    } else {
      toast({
        title: "Error",
        description: "Failed to delete report.",
        variant: "destructive",
      })
    }
  }

  const handleView = (report: SubjectReport) => {
    // Store report data in localStorage and navigate to results
    localStorage.setItem("currentAnalysis", JSON.stringify(report.analysis))
    localStorage.setItem("currentSubject", report.subjectName)
    localStorage.setItem("currentFileNames", JSON.stringify(report.fileNames))
    router.push("/results")
  }

  const handleExport = (report: SubjectReport) => {
    const jsonString = exportReport(report)
    const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(jsonString)}`
    const exportFileDefaultName = `${report.subjectName.replace(/\s+/g, "_")}_report.json`

    const linkElement = document.createElement("a")
    linkElement.setAttribute("href", dataUri)
    linkElement.setAttribute("download", exportFileDefaultName)
    linkElement.click()

    toast({
      title: "Export Complete",
      description: `Report for ${report.subjectName} has been exported.`,
    })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
          <p className="mt-4 text-lg">Loading reports...</p>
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
              <Link href="/" className="flex items-center gap-1">
                <ArrowLeft className="h-4 w-4" /> Back to Home
              </Link>
            </Button>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Saved Reports</h1>
            <p className="text-muted-foreground">View and manage your analyzed question paper reports</p>
          </div>

          {/* Storage Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{storageStats.reportsCount}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{storageStats.totalQuestions}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Marks</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{storageStats.totalMarks}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Storage Used</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{storageStats.storageSize}</p>
              </CardContent>
            </Card>
          </div>

          {reports.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <BookMarked className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Reports Yet</h3>
                <p className="text-muted-foreground mb-6">
                  Upload question papers and analyze them to create your first report
                </p>
                <Button asChild>
                  <Link href="/upload">Upload Papers</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reports.map((report) => (
                <Card key={report.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{report.subjectName}</CardTitle>
                        <CardDescription className="space-y-1">
                          <div className="flex items-center gap-2 text-xs">
                            <FileText className="h-3 w-3" />
                            {report.fileNames.length} file{report.fileNames.length > 1 ? "s" : ""}
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            <Calendar className="h-3 w-3" />
                            {formatDate(report.updatedAt)}
                          </div>
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Questions:</span>
                        <Badge variant="secondary">{report.analysis.totalQuestions}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Total Marks:</span>
                        <Badge variant="secondary">{report.analysis.totalMarks}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Topics:</span>
                        <Badge variant="outline">{Object.keys(report.analysis.topicDistribution).length}</Badge>
                      </div>
                    </div>

                    {/* Top Topics */}
                    <div className="mt-4">
                      <p className="text-xs text-muted-foreground mb-2">Top Topics:</p>
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(report.analysis.topicDistribution)
                          .sort((a, b) => b[1] - a[1])
                          .slice(0, 3)
                          .map(([topic, count]) => (
                            <Badge key={topic} variant="outline" className="text-xs">
                              {topic} ({count})
                            </Badge>
                          ))}
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="flex gap-2">
                    <Button variant="default" size="sm" className="flex-1" onClick={() => handleView(report)}>
                      <Eye className="h-4 w-4 mr-1" /> View
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleExport(report)}>
                      <Download className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Report</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete the report for {report.subjectName}? This action cannot be
                            undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(report.id, report.subjectName)}>
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  )
}
