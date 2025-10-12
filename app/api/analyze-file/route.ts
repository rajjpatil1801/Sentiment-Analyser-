import { type NextRequest, NextResponse } from "next/server"
import tokenWeights from "@/app/data/sentiment-token-weights.json"

const POS_W = new Map<string, number>(
  Array.isArray((tokenWeights as any)?.positive) ? (tokenWeights as any).positive : [],
)
const NEG_W = new Map<string, number>(
  Array.isArray((tokenWeights as any)?.negative) ? (tokenWeights as any).negative : [],
)

export async function POST(request: NextRequest) {
  try {
    const { content, fileType, fileName } = await request.json()

    console.log("[v0] File analysis started for:", fileName)
    console.log("[v0] Content length:", content?.length)

    if (!content) {
      return NextResponse.json({ error: "No content provided" }, { status: 400 })
    }

    const result = await analyzeFileContent(content, fileType)
    console.log("[v0] Analysis result:", result)

    return NextResponse.json({
      ...result,
      fileName,
      analyzedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error analyzing file:", error)
    return NextResponse.json({ error: "Failed to analyze file" }, { status: 500 })
  }
}

async function analyzeFileContent(content: string, fileType: string) {
  let texts: string[] = []

  if (fileType === "csv") {
    // Parse CSV content - improved parsing
    const lines = content.split("\n").filter((line) => line.trim())
    console.log("[v0] CSV lines found:", lines.length)

    if (lines.length > 1) {
      // Skip header row, take first column
      texts = lines
        .slice(1)
        .map((line) => {
          // Handle CSV parsing with potential commas in quotes
          const columns = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || [line]
          return columns[0]?.replace(/"/g, "").trim() || ""
        })
        .filter((text) => text.length > 0)
    }
  } else {
    // Plain text - each line is a review
    texts = content
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
  }

  console.log("[v0] Texts to analyze:", texts.length)
  console.log("[v0] Sample texts:", texts.slice(0, 3))

  if (texts.length === 0) {
    return {
      total_count: 0,
      percentages: { positive: 0, neutral: 0, negative: 0 },
      overall_sentiment: "Neutral",
      individual_results: [],
      original_texts: [],
    }
  }

  const results = []
  const sentimentCounts = { Positive: 0, Neutral: 0, Negative: 0 }

  for (const text of texts) {
    const analysis = await analyzeTextRobust(text)
    console.log("[v0] Analysis for text:", text.substring(0, 50), "->", analysis.label, analysis.score)

    results.push({
      label: analysis.label,
      score: analysis.score,
      positiveHits: analysis.positiveMatches || [],
      negativeHits: analysis.negativeMatches || [],
    })
    sentimentCounts[analysis.label as keyof typeof sentimentCounts]++
  }

  const total = results.length
  const percentages = {
    positive: Math.round((sentimentCounts.Positive / total) * 100 * 10) / 10,
    neutral: Math.round((sentimentCounts.Neutral / total) * 100 * 10) / 10,
    negative: Math.round((sentimentCounts.Negative / total) * 100 * 10) / 10,
  }

  // Determine overall sentiment
  const maxSentiment = Object.keys(sentimentCounts).reduce((a, b) =>
    sentimentCounts[a as keyof typeof sentimentCounts] > sentimentCounts[b as keyof typeof sentimentCounts] ? a : b,
  )

  console.log("[v0] Final sentiment counts:", sentimentCounts)
  console.log("[v0] Overall sentiment:", maxSentiment)

  return {
    total_count: total,
    percentages,
    overall_sentiment: maxSentiment,
    individual_results: results,
    original_texts: texts, // Include original texts in response
    sentiment_distribution: sentimentCounts,
  }
}

async function analyzeTextRobust(text: string) {
  // Much more comprehensive word lists
  const strongPositive = new Set([
    "excellent",
    "amazing",
    "awesome",
    "fantastic",
    "brilliant",
    "outstanding",
    "exceptional",
    "superb",
    "magnificent",
    "wonderful",
    "perfect",
    "incredible",
    "marvelous",
    "terrific",
    "love",
    "loved",
    "adore",
    "adored",
    "best",
    "great",
    "good",
  ])

  // NOTE: removed "quality" (too ambiguous; often appears in negative contexts like "quality control is non-existent")
  const positiveWords = new Set([
    "like",
    "liked",
    "enjoy",
    "enjoyed",
    "happy",
    "pleased",
    "satisfied",
    "glad",
    "delighted",
    "nice",
    "fine",
    "cool",
    "sweet",
    "decent",
    "solid",
    "helpful",
    "useful",
    "easy",
    "smooth",
    "fast",
    "quick",
    "reliable",
    "stable",
    "works",
    "working",
    "effective",
    "efficient",
    "recommend",
    "worth",
    "valuable",
    "appreciate",
    "thanks",
    "thank",
    "grateful",
    "fun",
    "entertaining",
    "comfortable",
    "convenient",
    "intuitive",
    "responsive",
    "clean",
    "fresh",
    "smart",
    "clever",
    "beautiful",
    "pleasant",
    "success",
    "successful",
    "win",
  ])

  const strongNegative = new Set([
    "terrible",
    "awful",
    "horrible",
    "disgusting",
    "pathetic",
    "ridiculous",
    "worst",
    "hate",
    "hated",
    "despise",
    "loathe",
    "disaster",
    "nightmare",
    "catastrophe",
    "abysmal",
    "atrocious",
  ])

  const negativeWords = new Set([
    "bad",
    "poor",
    "worse",
    "disappointing",
    "disappointed",
    "sad",
    "angry",
    "annoying",
    "frustrated",
    "irritating",
    "confusing",
    "difficult",
    "hard",
    "slow",
    "broken",
    "buggy",
    "useless",
    "waste",
    "problem",
    "problems",
    "issue",
    "issues",
    "fail",
    "failure",
    "error",
    "errors",
    "bug",
    "bugs",
    "crash",
    "crashes",
    "freeze",
    "frozen",
    "lag",
    "lagging",
    "stuck",
    "lost",
    "confused",
    "mess",
    "messy",
    "complicated",
    "weak",
    "cheap",
    "fake",
    "wrong",
    "suck",
    "sucks",
    "stupid",
    "dumb",
    "boring",
    "lame",
    "ugly",
    "dislike",
    "disliked",
    "unreliable",
    "unstable",
    "uncomfortable",
    "inconvenient",
    "unresponsive",
    "glitchy",
    "faulty",
    "defective",
    "flawed",
    "inadequate",
    "lacking",
    "insufficient",
    "pain",
    "painful",
    "annoyed",
    "upset",
    "dissatisfied",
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
    "missing", // often indicates defect/packaging issues
    "leak",
    "leaks",
    "leaking",
    "leaky",
    "smells",
    "smelled",
    "smelling",
  ])

  const intensifiers = new Set([
    "very",
    "really",
    "extremely",
    "incredibly",
    "absolutely",
    "totally",
    "completely",
    "quite",
    "pretty",
    "rather",
    "fairly",
    "highly",
    "super",
    "ultra",
    "mega",
    "so",
    "too",
    "way",
  ])

  const negations = new Set([
    "not",
    "never",
    "no",
    "hardly",
    "barely",
    "scarcely",
    "without",
    "don't",
    "doesn't",
    "didn't",
    "won't",
    "wouldn't",
    "can't",
    "cannot",
    "isn't",
    "aren't",
    "wasn't",
    "weren't",
    "nothing",
    "none",
    "nonexistent",
    "non-existent",
    "lack",
    "lacks",
    "lacking",
  ])

  // Tokenize and normalize
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .filter(Boolean)

  let score = 0
  const posMatches: string[] = []
  const negMatches: string[] = []

  // Context-aware analysis with sliding window
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    let isNegated = false
    let intensifierMultiplier = 1

    // Check for negation and intensifiers in previous 4 words
    for (let j = Math.max(0, i - 4); j < i; j++) {
      if (negations.has(tokens[j])) {
        isNegated = true
      }
      if (intensifiers.has(tokens[j])) {
        intensifierMultiplier = 2.0
      }
    }

    let delta = 0

    // Strong sentiment words get higher weights
    if (strongPositive.has(token)) {
      delta = 3.0 * intensifierMultiplier
      posMatches.push(token)
    } else if (positiveWords.has(token)) {
      delta = 1.5 * intensifierMultiplier
      posMatches.push(token)
    } else if (strongNegative.has(token)) {
      delta = -3.0 * intensifierMultiplier
      negMatches.push(token)
    } else if (negativeWords.has(token)) {
      delta = -1.5 * intensifierMultiplier
      negMatches.push(token)
    }

    if (delta !== 0) {
      // Apply negation
      if (isNegated) {
        delta = -delta * 0.9
      }

      // Position weighting - later words matter more
      const positionWeight = 1 + (i / tokens.length) * 0.3
      score += delta * positionWeight
    }

    const tokenPositionWeight = 1 + (i / tokens.length) * 0.3
    const wp = POS_W.get(token)
    if (wp) score += wp * 0.4 * tokenPositionWeight
    const wn = NEG_W.get(token)
    if (wn) score += wn * 0.4 * tokenPositionWeight
  }

  // Normalize score based on text length
  let normalizedScore = tokens.length > 0 ? score / Math.sqrt(tokens.length) : 0

  // Capture phrase penalty separately to allow override below
  const pp = phrasePenalty(text)
  normalizedScore += pp

  // clamp to stable range
  normalizedScore = Math.max(-2, Math.min(2, normalizedScore))

  // Raise positive threshold to curb false positives
  let label: "Positive" | "Negative" | "Neutral" = "Neutral"
  if (normalizedScore > 0.25) {
    label = "Positive"
  } else if (normalizedScore < -0.1) {
    label = "Negative"
  }

  // If phrase penalty indicates strong negative context, override neutral/positive (unless strong positive exists)
  if (label !== "Negative" && pp <= -0.25) {
    const hasStrongPositive = tokens.some((token) => strongPositive.has(token))
    if (!hasStrongPositive) {
      label = "Negative"
    }
  }

  return {
    text,
    label,
    score: normalizedScore,
    positiveMatches: [...new Set(posMatches)],
    negativeMatches: [...new Set(negMatches)],
  }
}

function phrasePenalty(raw: string): number {
  const t = raw.toLowerCase()
  let p = 0

  // quality control + non-existent/poor/bad/lack
  if (t.includes("quality control") && /(non[-\s]?existent|poor|bad|lack|lack of)/.test(t)) {
    p -= 0.6
  }

  // physical defects
  if (/(peel|peeling|delaminate|delamination)/.test(t)) p -= 0.3
  if (/(crack|cracked|fracture)/.test(t)) p -= 0.3

  // packaging fragility
  if (/(poorly\s+packaged|fragile|flimsy)/.test(t)) p -= 0.3

  // overwhelming chemical smells
  if (
    /(overpowering|strong)\s+(smell|odor|odour|chemical|chemicals)/.test(t) ||
    /(smell|odor|odour).*(chemical|chemicals|overpowering|strong)/.test(t)
  ) {
    p -= 0.3
  }

  // returns/refunds often signal dissatisfaction
  if (/(returned|refund)/.test(t)) p -= 0.2

  // Penalize patterns indicating the item had to be left outside due to smell
  if (/(leave|left)\s+(it\s+)?outside/.test(t) && /(smell|odor|odour|chemical|chemicals)/.test(t)) p -= 0.2

  return p
}
