"use client"

import * as React from "react"
import { analyzeSentiment } from "@/app/actions/analyze-sentiment"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import SentimentResult from "./sentiment-result"

type State = {
  input: string
  result: {
    label: "Positive" | "Negative" | "Neutral"
    score: number
    positiveMatches: string[]
    negativeMatches: string[]
  } | null
  error?: string | null
}

export default function SentimentForm() {
  const [state, formAction, isPending] = React.useActionState(
    async (_prev: State, formData: FormData): Promise<State> => {
      const input = (formData.get("input") as string) || ""
      const res = await analyzeSentiment(formData)
      if ("error" in res) {
        return { input, result: null, error: res.error }
      }
      return { input, result: res, error: null }
    },
    { input: "", result: null, error: null } as State,
  )

  const [text, setText] = React.useState("")
  React.useEffect(() => {
    if (state?.input !== undefined) setText(state.input)
  }, [state?.input])

  return (
    <form action={formAction} className="space-y-6" aria-describedby="analyzer-desc">
      <div>
        <label htmlFor="input" className="block text-sm font-medium">
          Your statement
        </label>
        <p id="analyzer-desc" className="mt-1 text-xs text-muted-foreground">
          Enter a sentence or short paragraph. We’ll analyze its overall sentiment.
        </p>
        <textarea
          id="input"
          name="input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g., I love how intuitive and fast this app feels."
          className="mt-2 w-full rounded-md border bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          rows={5}
          aria-required="true"
        />
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending || !text.trim()} className="bg-blue-600 text-white hover:bg-blue-700">
          {isPending ? "Analyzing..." : "Analyze Sentiment"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setText("")
          }}
        >
          Clear
        </Button>
      </div>

      <div aria-live="polite">
        {state?.error ? (
          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="text-base">Unable to analyze</CardTitle>
              <CardDescription className="text-red-600">{state.error}</CardDescription>
            </CardHeader>
          </Card>
        ) : state?.result ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Result</CardTitle>
              <CardDescription>Overall sentiment and matched keywords</CardDescription>
            </CardHeader>
            <CardContent>
              <SentimentResult result={state.result} />
            </CardContent>
          </Card>
        ) : null}
      </div>
    </form>
  )
}
