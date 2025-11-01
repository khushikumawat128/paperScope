import Tesseract from 'tesseract.js'
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf'

// Configure pdf.js worker for browser execution
try {
  // Generate a URL that bundlers (Next.js) can resolve at runtime
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  (GlobalWorkerOptions as any).workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
} catch {
  // Fallback to CDN if bundler URL resolution fails at runtime
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  (GlobalWorkerOptions as any).workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.worker.min.mjs'
}

export interface ExtractedText {
  text: string
  pageCount: number
  source: string
}

/**
 * Extract text from PDF file (browser-friendly via pdfjs-dist)
 */
export async function extractTextFromPDF(file: File): Promise<ExtractedText> {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const loadingTask = getDocument({ data: arrayBuffer })
    const pdf = await loadingTask.promise

    let fullText = ''
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum)
      const content = await page.getTextContent()
      const strings = content.items.map((item: any) => ('str' in item ? item.str : '')).filter(Boolean)
      fullText += strings.join(' ') + '\n'
    }

    return {
      text: fullText,
      pageCount: pdf.numPages,
      source: file.name,
    }
  } catch (error) {
    console.error('Error extracting text from PDF:', error)
    throw new Error('Failed to extract text from PDF')
  }
}

/**
 * Extract text from image file using OCR
 */
export async function extractTextFromImage(file: File): Promise<ExtractedText> {
  try {
    const { data: { text } } = await Tesseract.recognize(file, 'eng', {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`)
        }
      }
    })
    
    return {
      text,
      pageCount: 1,
      source: file.name
    }
  } catch (error) {
    console.error('Error extracting text from image:', error)
    throw new Error('Failed to extract text from image')
  }
}

/**
 * Process multiple files (PDFs and images)
 */
export async function processFiles(
  files: File[],
  onProgress?: (fileIndex: number, progress: number) => void
): Promise<ExtractedText[]> {
  const results: ExtractedText[] = []
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    onProgress?.(i, 0)
    
    try {
      let extractedText: ExtractedText
      
      if (file.type === 'application/pdf') {
        extractedText = await extractTextFromPDF(file)
      } else if (file.type.startsWith('image/')) {
        extractedText = await extractTextFromImage(file)
      } else {
        throw new Error(`Unsupported file type: ${file.type}`)
      }
      
      results.push(extractedText)
      onProgress?.(i, 100)
    } catch (error) {
      console.error(`Error processing file ${file.name}:`, error)
      throw error
    }
  }
  
  return results
}
