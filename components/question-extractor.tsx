"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Question {
  id: string
  text: string
  marks: number
  topic: string
  year: string
  difficulty: "Easy" | "Medium" | "Hard"
}

export default function QuestionExtractor() {
  const [extractedQuestions, setExtractedQuestions] = useState<Question[]>([
    {
      id: "Q.39",
      text: "Consider the context-free grammar G below S→aSb|X X→aX|Xb|a|b, where S and X are non-terminals, and a and b are terminal symbols. The starting non-terminal is S. Which one of the following statements is CORRECT?",
      marks: 2,
      topic: "Theory of Computation",
      year: "2023",
      difficulty: "Medium",
    },
    {
      id: "Q.63",
      text: "Consider the language L over the alphabet {0,1}, given below: L={w∈{0,1}* | w does not contain three or more consecutive 1's}. The minimum number of states in a Deterministic Finite-State Automaton (DFA) for L is?",
      marks: 2,
      topic: "Theory of Computation",
      year: "2023",
      difficulty: "Hard",
    },
    {
      id: "Q.33",
      text: "Consider a 3-stage pipelined processor having a delay of 10 ns, 20 ns, and 14 ns, for the first, second, and the third stages, respectively. The total execution time for executing 100 instructions on this processor is?",
      marks: 1,
      topic: "Computer Architecture",
      year: "2023",
      difficulty: "Medium",
    },
    {
      id: "Q.64",
      text: "An 8-way set associative cache of size 64 KB is used in a system with 32-bit address. The address is sub-divided into TAG, INDEX, and BLOCK OFFSET. The number of bits in the TAG is?",
      marks: 2,
      topic: "Computer Architecture",
      year: "2023",
      difficulty: "Hard",
    },
    {
      id: "Q.40",
      text: "Consider a digital display system (DDS) shown in the figure that displays the contents of register X. A 16-bit code word is used to load a word in X, either from S or from R. S is a 1024-word memory segment and R is a 32-word register file. Based on the value of mode bit M, T selects an input word to load in X. P and Q interface with the corresponding bits in the code word to choose the addressed word. Which one of the following represents the functionality of P, Q, and T?",
      marks: 2,
      topic: "Digital Logic",
      year: "2022",
      difficulty: "Medium",
    },
  ])

  const [selectedTopics, setSelectedTopics] = useState<string[]>([])
  const [selectedDifficulty, setSelectedDifficulty] = useState<string[]>([])
  const [selectedYear, setSelectedYear] = useState<string>("")

  const topics = Array.from(new Set(extractedQuestions.map((q) => q.topic)))
  const years = Array.from(new Set(extractedQuestions.map((q) => q.year)))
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

  const filteredQuestions = extractedQuestions.filter((q) => {
    const topicMatch = selectedTopics.length === 0 || selectedTopics.includes(q.topic)
    const difficultyMatch = selectedDifficulty.length === 0 || selectedDifficulty.includes(q.difficulty)
    const yearMatch = selectedYear === "" || q.year === selectedYear
    return topicMatch && difficultyMatch && yearMatch
  })

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Filter Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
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
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="all">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">All Questions ({filteredQuestions.length})</TabsTrigger>
          <TabsTrigger value="1-mark">
            1 Mark Questions ({filteredQuestions.filter((q) => q.marks === 1).length})
          </TabsTrigger>
          <TabsTrigger value="2-mark">
            2 Mark Questions ({filteredQuestions.filter((q) => q.marks === 2).length})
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
  )
}

function QuestionCard({ question }: { question: Question }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex gap-2">
            <Badge variant="outline">{question.id}</Badge>
            <Badge>{question.topic}</Badge>
            <Badge variant="secondary">{question.year}</Badge>
          </div>
          <Badge variant="destructive">
            {question.marks} mark{question.marks > 1 ? "s" : ""}
          </Badge>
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

