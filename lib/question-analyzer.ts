export interface Question {
  id: string
  text: string
  marks: number
  topic: string
  year: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  frequency: number
  weightage: number
  priority: number
}

export interface AnalysisResult {
  questions: Question[]
  totalQuestions: number
  totalMarks: number
  topicDistribution: Record<string, number>
  yearDistribution: Record<string, number>
}

/**
 * Normalize raw OCR/PDF text to improve pattern detection for MSBTE/MU papers
 */
function normalizeText(text: string): string {
  return text
    .replace(/\r/g, ' ')
    .replace(/\t/g, ' ')
    .replace(/\u00A0/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/Que?\.?/gi, 'Q') // Que. -> Q
    .replace(/Q\s*[-.:]?\s*/gi, 'Q') // Q.1, Q-1 -> Q1
}

/**
 * Extract questions from text using robust patterns common in MSBTE/MU papers
 */
function extractQuestions(text: string, source: string): Partial<Question>[] {
  const questions: Partial<Question>[] = []
  const cleaned = normalizeText(text)

  // Matches: Q1, Q.1, 1) and subparts like (a), a), [2M], (2 Marks)
  const questionPattern = /(?:(?:^|\s)(?:Q(?<qnum>\d{1,2})|(?<anum>\d{1,2})[\.)]))\s*(?:\([a-zA-Z]\)|[a-zA-Z]\))?\s*(?<qtext>.+?)(?=(?:\sQ\d{1,2}\b|\s\d{1,2}[\.)]|$))/gis

  const matches = cleaned.matchAll(questionPattern)
  for (const match of matches) {
    const number = (match.groups?.qnum || match.groups?.anum || '').trim()
    let qtext = (match.groups?.qtext || '').trim()
    if (!qtext || qtext.length < 20) continue

    // Extract marks hints within the first 150 chars
    const snippet = qtext.substring(0, 150)
    const marksMatch = snippet.match(/(?:\[?\b(\d{1,2})\s*(?:M|marks?)\]?)/i)
    const marks = marksMatch ? Math.min(10, Math.max(1, parseInt(marksMatch[1], 10))) : undefined

    // Strip explicit marks tokens from text
    qtext = qtext.replace(/\[?\b\d{1,2}\s*(?:M|marks?)\]?/gi, '').trim()

    questions.push({
      id: `Q${number || questions.length + 1}`,
      text: qtext.substring(0, 500),
      year: extractYear(cleaned, source),
      marks: marks as any, // optional; filled later if undefined
    })
  }

  // Fallback: sentence-based extraction
  if (questions.length === 0) {
    const sentences = cleaned.split(/[.?!]\s+/)
    let questionId = 1
    for (const sentence of sentences) {
      if (sentence.length > 50 && isLikelyQuestion(sentence)) {
        questions.push({ id: `Q${questionId++}`, text: sentence.substring(0, 500), year: extractYear(cleaned, source) })
      }
    }
  }

  return questions
}

/**
 * Check if text is likely a question
 */
function isLikelyQuestion(text: string): boolean {
  const questionIndicators = [
    /\b(?:what|which|how|why|where|when|who)\b/i,
    /\b(?:calculate|find|determine|prove|show|explain|describe|state|define|draw)\b/i,
    /\b(?:consider|given|suppose|attempt any)\b/i,
    /\?$/,
  ]
  return questionIndicators.some((p) => p.test(text))
}

/**
 * Extract year from text or filename
 */
function extractYear(text: string, source: string): string {
  const yearPattern = /20\d{2}|19\d{2}/g
  const matches = (source + text).match(yearPattern)
  if (matches && matches.length > 0) {
    return matches.sort().reverse()[0]
  }
  return new Date().getFullYear().toString()
}

/**
 * Identify topic from question text (expanded for MSBTE/MU syllabi)
 */
function identifyTopic(questionText: string): string {
  const topicKeywords: Record<string, string[]> = {
    'Theory of Computation': ['automata', 'dfa', 'nfa', 'cfg', 'grammar', 'turing', 'regular', 'context-free'],
    'Computer Architecture': ['cache', 'pipeline', 'processor', 'memory', 'cpu', 'instruction', 'register', 'microarchitecture'],
    'Operating Systems': ['process', 'thread', 'deadlock', 'scheduling', 'semaphore', 'synchronization', 'virtual memory', 'paging', 'segmentation'],
    'Database Systems': ['sql', 'database', 'relation', 'normalization', 'query', 'transaction', 'acid', 'er model', 'bcnf'],
    'Data Structures': ['array', 'linked list', 'tree', 'graph', 'stack', 'queue', 'hash', 'heap', 'traversal'],
    'Algorithms': ['complexity', 'sorting', 'searching', 'dynamic programming', 'greedy', 'divide and conquer', 'recursion', 'dijkstra', 'mst'],
    'Digital Logic': ['boolean', 'gate', 'circuit', 'flip-flop', 'karnaugh', 'multiplexer', 'decoder', 'counter'],
    'Discrete Mathematics': ['set', 'relation', 'function', 'graph theory', 'combinatorics', 'probability', 'logic', 'permutation'],
    'Computer Networks': ['tcp', 'ip', 'network', 'routing', 'protocol', 'osi', 'subnet', 'packet', 'udp', 'ethernet'],
    'Programming': ['code', 'program', 'function', 'variable', 'loop', 'recursion', 'array', 'pointer', 'java', 'python', 'c++', 'object oriented'],
    'Microprocessors & Microcontrollers': ['8086', '8085', 'instruction set', 'flag register', 'interrupt', 'addressing mode', 'timer', 'i/o'],
    'Software Engineering': ['sdlc', 'uml', 'use case', 'requirement', 'testing', 'agile', 'waterfall', 'dfd'],
    'Computer Graphics': ['bresenham', 'clipping', 'projection', 'transformation', 'shading', 'raster'],
  }

  const lowerText = questionText.toLowerCase()
  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    if (keywords.some((k) => lowerText.includes(k))) return topic
  }
  return 'General'
}

/**
 * Estimate marks from explicit tokens; fallback to heuristic
 */
function estimateMarks(questionText: string): number {
  const token = questionText.match(/\b(\d{1,2})\s*(?:m|marks?)\b/i)
  if (token) {
    const val = parseInt(token[1], 10)
    if (!Number.isNaN(val)) return Math.min(10, Math.max(1, val))
  }
  const length = questionText.length
  if (length > 300) return 2
  if (length > 150) return 2
  return 1
}

/**
 * Determine difficulty based on question characteristics
 */
function determineDifficulty(questionText: string): 'Easy' | 'Medium' | 'Hard' {
  const lowerText = questionText.toLowerCase()
  const hardIndicators = ['prove', 'derive', 'analyze', 'evaluate', 'minimum number', 'maximum number']
  if (hardIndicators.some((i) => lowerText.includes(i))) return 'Hard'
  const easyIndicators = ['define', 'list', 'identify', 'what is', 'which of the following']
  if (easyIndicators.some((i) => lowerText.includes(i))) return 'Easy'
  return 'Medium'
}

/**
 * Calculate similarity between two questions
 */
function calculateSimilarity(q1: string, q2: string): number {
  const words1 = new Set(q1.toLowerCase().split(/\s+/).filter((w) => w.length > 3))
  const words2 = new Set(q2.toLowerCase().split(/\s+/).filter((w) => w.length > 3))
  const intersection = new Set([...words1].filter((x) => words2.has(x)))
  const union = new Set([...words1, ...words2])
  return intersection.size / union.size
}

/**
 * Calculate question frequency across multiple papers
 */
function calculateFrequency(questions: Partial<Question>[]): Question[] {
  const processedQuestions: Question[] = []
  const questionMap = new Map<string, Question>()

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i]
    if (!q.text) continue

    // Check if similar question already exists
    let found = false
    for (const [, existingQ] of questionMap.entries()) {
      const similarity = calculateSimilarity(q.text, existingQ.text)
      if (similarity > 0.7) {
        existingQ.frequency++
        found = true
        break
      }
    }

    if (!found) {
      const topic = identifyTopic(q.text)
      const marks = q.marks ?? estimateMarks(q.text)
      const difficulty = determineDifficulty(q.text)
      const newQuestion: Question = {
        id: q.id || `Q${i + 1}`,
        text: q.text,
        marks,
        topic,
        year: q.year || new Date().getFullYear().toString(),
        difficulty,
        frequency: 1,
        weightage: marks,
        priority: 0,
      }
      questionMap.set(q.text, newQuestion)
    }
  }

  processedQuestions.push(...questionMap.values())

  const difficultyMultiplier = { Easy: 1, Medium: 1.5, Hard: 2 }
  for (const question of processedQuestions) {
    question.priority = question.frequency * question.marks * difficultyMultiplier[question.difficulty]
  }
  processedQuestions.sort((a, b) => b.priority - a.priority)
  return processedQuestions
}

/**
 * Analyze multiple text extracts and return analysis results
 */
export function analyzeQuestions(texts: { text: string; source: string }[]): AnalysisResult {
  const allQuestions: Partial<Question>[] = []
  for (const { text, source } of texts) {
    const questions = extractQuestions(text, source)
    allQuestions.push(...questions)
  }
  const processedQuestions = calculateFrequency(allQuestions)

  const topicDistribution: Record<string, number> = {}
  const yearDistribution: Record<string, number> = {}
  let totalMarks = 0
  for (const question of processedQuestions) {
    topicDistribution[question.topic] = (topicDistribution[question.topic] || 0) + 1
    yearDistribution[question.year] = (yearDistribution[question.year] || 0) + 1
    totalMarks += question.marks
  }
  return {
    questions: processedQuestions,
    totalQuestions: processedQuestions.length,
    totalMarks,
    topicDistribution,
    yearDistribution,
  }
}
