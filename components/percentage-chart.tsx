"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

interface PercentageChartProps {
  data: {
    positive: number
    neutral: number
    negative: number
  }
  totalCount: number
  overallSentiment: string
}

export function PercentageChart({ data, totalCount, overallSentiment }: PercentageChartProps) {
  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "Positive":
        return <TrendingUp className="h-5 w-5 text-green-600" />
      case "Negative":
        return <TrendingDown className="h-5 w-5 text-red-600" />
      default:
        return <Minus className="h-5 w-5 text-gray-600" />
    }
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "Positive":
        return "text-green-600"
      case "Negative":
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getSentimentIcon(overallSentiment)}
          Sentiment Distribution
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <div className={`text-2xl font-bold ${getSentimentColor(overallSentiment)}`}>{overallSentiment}</div>
          <div className="text-sm text-muted-foreground">Overall sentiment from {totalCount} reviews</div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-green-600">Positive</span>
              <span className="text-sm font-bold text-green-600">{data.positive}%</span>
            </div>
            <Progress value={data.positive} className="h-2" />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Neutral</span>
              <span className="text-sm font-bold text-gray-600">{data.neutral}%</span>
            </div>
            <Progress value={data.neutral} className="h-2" />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-red-600">Negative</span>
              <span className="text-sm font-bold text-red-600">{data.negative}%</span>
            </div>
            <Progress value={data.negative} className="h-2" />
          </div>
        </div>

        <div className="pt-4 border-t">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-lg font-bold text-green-600">{Math.round((data.positive / 100) * totalCount)}</div>
              <div className="text-xs text-muted-foreground">Positive</div>
            </div>
            <div>
              <div className="text-lg font-bold text-gray-600">{Math.round((data.neutral / 100) * totalCount)}</div>
              <div className="text-xs text-muted-foreground">Neutral</div>
            </div>
            <div>
              <div className="text-lg font-bold text-red-600">{Math.round((data.negative / 100) * totalCount)}</div>
              <div className="text-xs text-muted-foreground">Negative</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
