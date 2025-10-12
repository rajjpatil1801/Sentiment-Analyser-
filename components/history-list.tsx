"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type Item = {
  text: string
  result: {
    label: "Positive" | "Negative" | "Neutral"
    score: number
    positiveHits: string[]
    negativeHits: string[]
  }
}

export function HistoryList({
  items,
  onSelect,
}: {
  items: Item[]
  onSelect: (item: Item) => void
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>History</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Your recent analyses will appear here.</p>
        ) : (
          <ul className="space-y-2">
            {items.map((it, idx) => (
              <li key={idx}>
                <button
                  onClick={() => onSelect(it)}
                  className="w-full rounded-md border p-2 text-left hover:bg-muted transition"
                >
                  <div className="text-xs text-muted-foreground line-clamp-2">{it.text}</div>
                  <div className="mt-1 text-xs">
                    <span
                      className={
                        it.result.label === "Positive"
                          ? "text-emerald-700"
                          : it.result.label === "Negative"
                            ? "text-rose-700"
                            : "text-zinc-600"
                      }
                    >
                      {it.result.label} ({Math.round(Math.abs(it.result.score) * 100)}%)
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
