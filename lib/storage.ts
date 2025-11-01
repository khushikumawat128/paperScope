import type { Question, AnalysisResult } from './question-analyzer'

export interface SubjectReport {
  id: string
  subjectName: string
  createdAt: string
  updatedAt: string
  analysis: AnalysisResult
  fileNames: string[]
}

const STORAGE_KEY = 'paperscope_reports'

/**
 * Get all saved reports
 */
export function getAllReports(): SubjectReport[] {
  if (typeof window === 'undefined') return []
  
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Error reading reports from localStorage:', error)
    return []
  }
}

/**
 * Get a specific report by ID
 */
export function getReport(id: string): SubjectReport | null {
  const reports = getAllReports()
  return reports.find(report => report.id === id) || null
}

/**
 * Get a report by subject name
 */
export function getReportBySubject(subjectName: string): SubjectReport | null {
  const reports = getAllReports()
  return reports.find(report => report.subjectName.toLowerCase() === subjectName.toLowerCase()) || null
}

/**
 * Save a new report or update existing one
 */
export function saveReport(
  subjectName: string,
  analysis: AnalysisResult,
  fileNames: string[]
): SubjectReport {
  const reports = getAllReports()
  const now = new Date().toISOString()
  
  // Check if report for this subject already exists
  const existingReportIndex = reports.findIndex(
    report => report.subjectName.toLowerCase() === subjectName.toLowerCase()
  )
  
  let report: SubjectReport
  
  if (existingReportIndex !== -1) {
    // Update existing report
    report = {
      ...reports[existingReportIndex],
      updatedAt: now,
      analysis,
      fileNames: [...new Set([...reports[existingReportIndex].fileNames, ...fileNames])],
    }
    reports[existingReportIndex] = report
  } else {
    // Create new report
    report = {
      id: generateId(),
      subjectName,
      createdAt: now,
      updatedAt: now,
      analysis,
      fileNames,
    }
    reports.push(report)
  }
  
  // Save to localStorage
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports))
  } catch (error) {
    console.error('Error saving report to localStorage:', error)
    throw new Error('Failed to save report')
  }
  
  return report
}

/**
 * Delete a report by ID
 */
export function deleteReport(id: string): boolean {
  const reports = getAllReports()
  const filteredReports = reports.filter(report => report.id !== id)
  
  if (filteredReports.length === reports.length) {
    return false // Report not found
  }
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredReports))
    return true
  } catch (error) {
    console.error('Error deleting report from localStorage:', error)
    return false
  }
}

/**
 * Clear all reports
 */
export function clearAllReports(): void {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error('Error clearing reports from localStorage:', error)
  }
}

/**
 * Export report as JSON
 */
export function exportReport(report: SubjectReport): string {
  return JSON.stringify(report, null, 2)
}

/**
 * Import report from JSON
 */
export function importReport(jsonString: string): SubjectReport {
  try {
    const report = JSON.parse(jsonString) as SubjectReport
    
    // Validate report structure
    if (!report.id || !report.subjectName || !report.analysis) {
      throw new Error('Invalid report format')
    }
    
    // Save the imported report
    const reports = getAllReports()
    const existingIndex = reports.findIndex(r => r.id === report.id)
    
    if (existingIndex !== -1) {
      reports[existingIndex] = report
    } else {
      reports.push(report)
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports))
    return report
  } catch (error) {
    console.error('Error importing report:', error)
    throw new Error('Failed to import report')
  }
}

/**
 * Generate a unique ID
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

/**
 * Get storage usage statistics
 */
export function getStorageStats(): {
  reportsCount: number
  totalQuestions: number
  totalMarks: number
  storageSize: string
} {
  const reports = getAllReports()
  const totalQuestions = reports.reduce((sum, r) => sum + r.analysis.totalQuestions, 0)
  const totalMarks = reports.reduce((sum, r) => sum + r.analysis.totalMarks, 0)
  
  // Calculate approximate storage size
  const storageData = localStorage.getItem(STORAGE_KEY) || ''
  const storageSizeBytes = new Blob([storageData]).size
  const storageSizeKB = (storageSizeBytes / 1024).toFixed(2)
  
  return {
    reportsCount: reports.length,
    totalQuestions,
    totalMarks,
    storageSize: `${storageSizeKB} KB`,
  }
}
