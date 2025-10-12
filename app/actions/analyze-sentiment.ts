"use server"

// A compact, rule-based sentiment analyzer with basic negation handling.

const POSITIVE_WORDS = new Set([
  "good",
  "great",
  "excellent",
  "amazing",
  "awesome",
  "love",
  "loved",
  "like",
  "liked",
  "fantastic",
  "positive",
  "happy",
  "joy",
  "joyful",
  "delight",
  "delighted",
  "brilliant",
  "wonderful",
  "best",
  "perfect",
  "superb",
  "satisfying",
  "satisfied",
  "recommend",
  "incredible",
  "intuitive",
  "fast",
  "helpful",
  "pleasant",
  "beautiful",
  "easy",
  "easily",
  "success",
  "successful",
  "win",
  "wins",
])

const NEGATIVE_WORDS = new Set([
  "bad",
  "terrible",
  "awful",
  "hate",
  "hated",
  "dislike",
  "disliked",
  "poor",
  "worse",
  "worst",
  "negative",
  "sad",
  "angry",
  "annoying",
  "buggy",
  "slow",
  "hard",
  "difficult",
  "broken",
  "waste",
  "useless",
  "confusing",
  "problem",
  "problems",
  "issue",
  "issues",
  "disappointing",
  "disappointed",
  "fail",
  "failure",
  "pain",
  "horrible",
  "ugly",
  "peel",
  "peeling",
  "delaminate",
  "delamination",
  "crack",
  "cracked",
  "fracture",
  "fragile",
  "flimsy",
  "poorly",
  "packaged",
  "overpowering",
  "smell",
  "odor",
  "odour",
  "stink",
  "stinks",
  "chemical",
  "chemicals",
  "returned",
  "return",
  "refund",
  "refunded",
  "missing",
  "defect",
  "defects",
  "leak",
  "leaks",
  "leaking",
  "leaky",
  "smells",
  "smelled",
  "smelling",
])

const NEGATIONS = new Set([
  "not",
  "never",
  "no",
  "hardly",
  "barely",
  "scarcely",
  "without",
  "nonexistent",
  "non-existent",
  "lack",
  "lacks",
  "lacking",
])

type Ok = {
  label: "Positive" | "Negative" | "Neutral"
  score: number
  positiveMatches: string[]
  negativeMatches: string[]
}

type Err = { error: string }

export async function analyzeSentiment(formData: FormData): Promise<Ok | Err> {
  const raw = (formData.get("input") as string) || ""
  const text = raw.trim()

  if (!text) {
    return { error: "Please enter a statement to analyze." }
  }

  // Normalize and tokenize
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .filter(Boolean)

  let score = 0
  const posMatches: string[] = []
  const negMatches: string[] = []

  let negateNext = false
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]

    if (NEGATIONS.has(t)) {
      negateNext = true
      continue
    }

    let delta = 0
    if (POSITIVE_WORDS.has(t)) {
      delta = 1
      posMatches.push(t)
    } else if (NEGATIVE_WORDS.has(t)) {
      delta = -1
      negMatches.push(t)
    }

    if (delta !== 0) {
      // Increase weight slightly for repeated signals
      const weight = 1 + Math.min(0.5, Math.abs(score) * 0.1)
      score += (negateNext ? -delta : delta) * weight
      negateNext = false
    } else {
      // Reset negation if an unrelated token appears
      negateNext = false
    }
  }

  // Normalize score by length to reduce long-text bias
  const normRaw = tokens.length > 0 ? score / Math.sqrt(tokens.length) : 0

  const adjusted = clamp(normRaw + phrasePenalty(raw), -2, 2)

  let label: Ok["label"] = "Neutral"
  if (adjusted > 0.35) label = "Positive"
  else if (adjusted < -0.15) label = "Negative"

  return {
    label,
    score: adjusted,
    positiveMatches: posMatches,
    negativeMatches: negMatches,
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function phrasePenalty(raw: string): number {
  const t = (raw || "").toLowerCase()
  let p = 0
  if (t.includes("quality control") && /(non[-\s]?existent|poor|bad|lacking|lack of)/.test(t)) p -= 0.6
  if (/(peel|peeling|delaminate|delamination)/.test(t)) p -= 0.3
  if (/(crack|cracked|fracture)/.test(t)) p -= 0.3
  if (/(poorly\s+packaged|fragile|flimsy)/.test(t)) p -= 0.3
  if (
    /(overpowering|strong)\s+(smell|odor|odour|chemical|chemicals)/.test(t) ||
    /(smell|odor|odour).*(chemical|chemicals|overpowering|strong)/.test(t)
  )
    p -= 0.3
  if (/(returned|refund)/.test(t)) p -= 0.2
  if (/(leave|left)\s+(it\s+)?outside/.test(t) && /(smell|odor|odour|chemical|chemicals)/.test(t)) p -= 0.2
  return p
}
