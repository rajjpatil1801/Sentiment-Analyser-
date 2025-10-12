export type SentimentResultType = {
  label: "Positive" | "Negative" | "Neutral"
  score: number
  positiveMatches: string[]
  negativeMatches: string[]
}

export default function SentimentResult({ result }: { result: SentimentResultType }) {
  const { label, score, positiveMatches, negativeMatches } = result

  const labelStyles =
    label === "Positive"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
      : label === "Negative"
        ? "bg-rose-50 text-rose-700 ring-rose-600/20"
        : "bg-zinc-100 text-zinc-700 ring-zinc-600/20"

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1 ${labelStyles}`}>
          {label}
        </span>
        <span className="text-xs text-muted-foreground">Score: {score.toFixed(2)}</span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-medium">Positive matches</h3>
          {positiveMatches.length ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {positiveMatches.map((w, i) => (
                <li
                  key={`${w}-${i}`}
                  className="rounded-md bg-emerald-50 px-2 py-1 text-xs text-emerald-700 ring-1 ring-emerald-600/20"
                >
                  {w}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">None</p>
          )}
        </div>
        <div>
          <h3 className="text-sm font-medium">Negative matches</h3>
          {negativeMatches.length ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {negativeMatches.map((w, i) => (
                <li
                  key={`${w}-${i}`}
                  className="rounded-md bg-rose-50 px-2 py-1 text-xs text-rose-700 ring-1 ring-rose-600/20"
                >
                  {w}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">None</p>
          )}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        The score is calculated from matched keywords with light handling for negations. Positive scores skew Positive,
        negative scores skew Negative, near-zero is Neutral.
      </p>
    </div>
  )
}
