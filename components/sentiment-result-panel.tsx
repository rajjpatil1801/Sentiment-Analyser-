"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, ReferenceLine } from "recharts"

type SentimentLabel = "Positive" | "Negative" | "Neutral"

export type Analysis = {
  label: SentimentLabel
  score: number // -1..1
  positiveHits: string[]
  negativeHits: string[]
}

export function SentimentResultPanel({ result }: { result: Analysis | null }) {
  if (!result) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Result</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Run an analysis to see sentiment, confidence, and drivers here.
        </CardContent>
      </Card>
    )
  }

  const confidence = Math.round(Math.abs(result.score) * 100)
  const sentimentColor =
    result.label === "Positive"
      ? "bg-emerald-600 text-white"
      : result.label === "Negative"
        ? "bg-rose-600 text-white"
        : "bg-zinc-200 text-zinc-900"

  const chartData = [
    { name: "Neg", value: Math.max(0, -result.score) },
    { name: "Pos", value: Math.max(0, result.score) },
  ]

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>Result</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Badge className={sentimentColor}>{result.label}</Badge>
          <span className="text-sm text-muted-foreground">Confidence</span>
          <div className="w-full">
            <Progress value={confidence} className="h-2" />
          </div>
          <span className="text-xs text-muted-foreground w-10 text-right">{confidence}%</span>
        </div>

        <div className="h-28">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis hide domain={[0, 1]} />
              <ReferenceLine y={0} stroke="#e5e7eb" />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="#0891b2" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2">
          <span className="text-sm font-medium">Key drivers</span>
          <div className="flex flex-wrap gap-2">
            {result.positiveHits.map((w) => (
              <Badge key={"p-" + w} variant="outline" className="border-emerald-600 text-emerald-700">
                + {w}
              </Badge>
            ))}
            {result.negativeHits.map((w) => (
              <Badge key={"n-" + w} variant="outline" className="border-rose-600 text-rose-700">
                - {w}
              </Badge>
            ))}
            {result.positiveHits.length === 0 && result.negativeHits.length === 0 && (
              <span className="text-sm text-muted-foreground">No strong cues detected.</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
