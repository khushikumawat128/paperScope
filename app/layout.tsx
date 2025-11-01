import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PaperScope – MSBTE & Mumbai University Paper Analyzer',
  description:
    'Analyze MSBTE and Mumbai University question papers (PDFs/images). Extract questions, detect marks and topics, prioritize by frequency, and save subject-based reports.',
  keywords: ['MSBTE', 'Mumbai University', 'question paper analyzer', 'PDF OCR', 'exam preparation', 'PaperScope'],
  creator: 'PaperScope',
  generator: 'v0.dev',
  applicationName: 'PaperScope',
  openGraph: {
    title: 'PaperScope – MSBTE & Mumbai University Paper Analyzer',
    description:
      'Upload PDFs or images of MSBTE/MU papers. We extract questions, marks, topics, and build a priority study list with saved reports.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
