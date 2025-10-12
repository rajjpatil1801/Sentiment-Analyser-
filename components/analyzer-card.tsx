"use client"

import { useMemo, useState, useTransition, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SentimentResultPanel } from "@/components/sentiment-result-panel"
import { HistoryList } from "@/components/history-list"
import { FileUpload } from "@/components/file-upload"
import { PercentageChart } from "@/components/percentage-chart"

type SentimentLabel = "Positive" | "Negative" | "Neutral"

type Analysis = {
  label: SentimentLabel
  score: number // -1..1
  positiveHits: string[]
  negativeHits: string[]
}

type FileAnalysisResult = {
  total_count: number
  percentages: {
    positive: number
    neutral: number
    negative: number
  }
  overall_sentiment: string
  individual_results: Analysis[]
  fileName?: string
  original_texts?: string[]
  analyzedAt?: string
}

export function AnalyzerCard() {
  const [text, setText] = useState("")
  const [result, setResult] = useState<Analysis | null>(null)
  const [fileResult, setFileResult] = useState<FileAnalysisResult | null>(null)
  const [history, setHistory] = useState<{ text: string; result: Analysis }[]>([])
  const [fileHistory, setFileHistory] = useState<FileAnalysisResult[]>([])
  const [isPending, startTransition] = useTransition()
  const [isFileAnalyzing, setIsFileAnalyzing] = useState(false)

  const charCount = text.length
  const disabled = isPending || charCount === 0

  const examples = useMemo(
    () => [
      "I absolutely love this product, it made my day!",
      "This is the worst experience I've had this year.",
      "It works as expected, nothing special.",
    ],
    [],
  )

  useEffect(() => {
    try {
      const raw = localStorage.getItem("fileAnalysisHistory")
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) setFileHistory(parsed)
      }
    } catch (e) {
      console.error("[v0] Failed to load file analysis history:", e)
    }
  }, [])

  async function analyze(input: string) {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: input }),
    })
    if (!res.ok) {
      throw new Error("Failed to analyze")
    }
    return (await res.json()) as Analysis
  }

  const onAnalyze = () => {
    startTransition(async () => {
      try {
        const data = await analyze(text)
        setResult(data)
        setHistory((h) => [{ text, result: data }, ...h].slice(0, 6))
      } catch (e) {
        console.error("Analysis error:", e)
      }
    })
  }

  const onClear = () => {
    setText("")
    setResult(null)
  }

  const onUseExample = (v: string) => {
    setText(v)
    setResult(null)
  }

  const saveFileHistory = (entries: FileAnalysisResult[]) => {
    try {
      localStorage.setItem("fileAnalysisHistory", JSON.stringify(entries))
    } catch (e) {
      console.error("[v0] Failed to save file analysis history:", e)
    }
  }

  const handleFileAnalyzed = (result: FileAnalysisResult) => {
    setFileResult(result)
    setIsFileAnalyzing(false)
    const stamped: FileAnalysisResult = {
      ...result,
      analyzedAt: (result as any).analyzedAt || new Date().toISOString(),
    } as any
    const next = [stamped, ...fileHistory].slice(0, 10)
    setFileHistory(next)
    saveFileHistory(next)
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="text" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="text">Text Analysis</TabsTrigger>
          <TabsTrigger value="file">File Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="text" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Sentiment Analyzer</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="input" className="text-sm font-medium">
                    Your text
                  </label>
                  <Textarea
                    id="input"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type or paste text to analyze sentiment..."
                    className="min-h-[140px] resize-y"
                  />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Tip: Include full sentences for best results.</span>
                    <span>{charCount} characters</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-muted-foreground pr-1">Examples:</span>
                  {examples.map((ex) => (
                    <button
                      key={ex}
                      onClick={() => onUseExample(ex)}
                      className="text-xs rounded-md border px-2 py-1 hover:bg-muted transition text-left"
                    >
                      {ex}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <Button onClick={onAnalyze} disabled={disabled} className="bg-cyan-600 hover:bg-cyan-700 text-white">
                    {isPending ? "Analyzing..." : "Analyze"}
                  </Button>
                  <Button onClick={onClear} variant="outline">
                    Clear
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <SentimentResultPanel result={result} />
              <HistoryList
                items={history}
                onSelect={(item) => {
                  setText(item.text)
                  setResult(item.result)
                }}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="file" className="space-y-6">
          <Tabs defaultValue="upload" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="upload">Upload</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <FileUpload onFileAnalyzed={handleFileAnalyzed} isAnalyzing={isFileAnalyzing} />

                {fileResult && (
                  <PercentageChart
                    data={fileResult.percentages}
                    totalCount={fileResult.total_count}
                    overallSentiment={fileResult.overall_sentiment}
                  />
                )}
              </div>

              {fileResult && fileResult.individual_results.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Individual Results</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Showing all {fileResult.individual_results.length} results from{" "}
                      {fileResult.fileName || "uploaded file"}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {fileResult.individual_results.map((result, index) => (
                        <div key={index} className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">Review {index + 1}</span>
                            <span
                              className={`text-sm font-bold ${
                                result.label === "Positive"
                                  ? "text-green-600"
                                  : result.label === "Negative"
                                    ? "text-red-600"
                                    : "text-gray-600"
                              }`}
                            >
                              {result.label}
                            </span>
                          </div>
                          {fileResult.original_texts && fileResult.original_texts[index] && (
                            <div className="text-xs text-muted-foreground mb-2 p-2 bg-muted/50 rounded italic">
                              "
                              {fileResult.original_texts[index].length > 150
                                ? fileResult.original_texts[index].substring(0, 150) + "..."
                                : fileResult.original_texts[index]}
                              "
                            </div>
                          )}
                          {result.positiveHits && result.positiveHits.length > 0 && (
                            <div className="text-xs text-green-600 mb-1">
                              Positive: {result.positiveHits.join(", ")}
                            </div>
                          )}
                          {result.negativeHits && result.negativeHits.length > 0 && (
                            <div className="text-xs text-red-600">Negative: {result.negativeHits.join(", ")}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Previous File Analyses</CardTitle>
                </CardHeader>
                <CardContent>
                  {fileHistory.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No file analyses yet. Upload a file to get started.</p>
                  ) : (
                    <div className="space-y-3">
                      {fileHistory.map((entry, idx) => (
                        <div key={idx} className="p-3 border rounded-md flex items-center justify-between">
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{entry.fileName || "Uploaded file"}</div>
                            <div className="text-xs text-muted-foreground">
                              {new Date((entry as any).analyzedAt || Date.now()).toLocaleString()}
                              {" • "}
                              {entry.total_count} reviews • P {entry.percentages.positive}% • N{" "}
                              {entry.percentages.negative}% • Neu {entry.percentages.neutral}%
                            </div>
                            <div className="text-xs text-muted-foreground">Overall: {entry.overall_sentiment}</div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Button variant="outline" size="sm" onClick={() => setFileResult(entry)}>
                              View Summary
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>
    </div>
  )
}
