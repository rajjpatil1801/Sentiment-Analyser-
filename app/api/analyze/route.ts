import { NextResponse } from "next/server"
import tokenWeights from "@/app/data/sentiment-token-weights.json"

type SentimentLabel = "Positive" | "Negative" | "Neutral"

const positiveWords = [
  "love",
  "like",
  "great",
  "good",
  "amazing",
  "awesome",
  "happy",
  "enjoy",
  "excellent",
  "fantastic",
  "wonderful",
  "best",
  "positive",
  "nice",
  "satisfied",
  "pleased",
  "brilliant",
  "outstanding",
  "superb",
  "delighted",
  "thrilled",
  "impressed",
  "remarkable",
  "perfect",
  "incredible",
  "marvelous",
  "terrific",
  "fabulous",
  "exceptional",
  "magnificent",
  "splendid",
  "works",
  "working",
  "effective",
  "efficient",
  "reliable",
  "stable",
  "robust",
  "secure",
  "comfortable",
  "convenient",
  "user-friendly",
  "intuitive",
  "responsive",
  "quick",
  "speedy",
  "smooth",
  "clean",
  "fresh",
  "smart",
  "clever",
  "useful",
  "valuable",
  "worth",
  "worthwhile",
  "appreciate",
  "grateful",
  "thanks",
  "thank",
  "glad",
  "fun",
  "funny",
  "entertaining",
  "joy",
  "joyful",
  "wonder",
  "trust",
  "trusted",
  "recommend",
  "recommended",
  "recommendation",
  "success",
  "successful",
  "win",
  "winner",
  "winning",
  "progress",
  "growth",
  "prosper",
  "prosperous",
  "improve",
  "improved",
  "improvement",
  "upgrade",
  "upgraded",
  "upgrading",
  "helpful",
  "supportive",
  "positive experience",
  "good job",
  "well done",
  "congratulations",
  "congrats",
  "cheerful",
  "bliss",
  "blissful",
  "smile",
  "smiling",
  "friendly",
  "kind",
  "kindness",
  "generous",
  "generosity",
  "lovely",
  "beautiful",
  "handsome",
  "pretty",
  "cute",
  "adorable",
  "sweet",
  "sweetheart",
  "amusing",
  "awesome job",
  "super",
  "superior",
  "elegant",
  "charming",
  "polite",
  "gentle",
  "respect",
  "respected",
  "honest",
  "honesty",
  "loyal",
  "loyalty",
  "faithful",
  "strong",
  "stronger",
  "strength",
  "courage",
  "courageous",
  "bright",
  "brighter",
  "brilliance",
  "achieve",
  "achievement",
  "talent",
  "talented",
  "gifted",
  "creative",
  "innovative",
  "inspiring",
  "inspirational",
  "motivate",
  "motivated",
  "motivating",
  "encourage",
  "encouraging",
  "hope",
  "hopeful",
  "optimistic",
  "optimism",
  "energetic",
  "energy",
  "passion",
  "passionate",
  "dedicated",
  "commitment",
  "committed",
  "celebrate",
  "celebration",
  "festive",
  "victory",
  "hero",
  "legend",
  "legendary",
  "star",
  "superstar",
  "amazing experience",
  "fantastic job",
  "great effort",
  "keep it up",
  "bravo",
  "awesome work",
  "outstanding effort",
  "genuine",
  "classy",
  "top",
  "top-notch",
  "first-class",
  "five-star",
  "best ever",
  "all-time best",
  "masterpiece",
  "life-changing",
  "game-changer",
  "miracle",
  "magical",
  "phenomenal",
  "extraordinary",
  "unbelievable",
  "super cool",
  "cool",
  "coolest",
]

const negativeWords = [
  "hate",
  "bad",
  "terrible",
  "awful",
  "horrible",
  "sad",
  "angry",
  "worst",
  "negative",
  "disappointed",
  "poor",
  "broken",
  "slow",
  "buggy",
  "issue",
  "problem",
  "disgusting",
  "pathetic",
  "ridiculous",
  "frustrating",
  "annoyed",
  "irritating",
  "useless",
  "worthless",
  "dreadful",
  "appalling",
  "atrocious",
  "deplorable",
  "abysmal",
  "disastrous",
  "unreliable",
  "unstable",
  "insecure",
  "uncomfortable",
  "inconvenient",
  "unresponsive",
  "glitchy",
  "faulty",
  "defective",
  "flawed",
  "inadequate",
  "insufficient",
  "lacking",
  "confusing",
  "difficult",
  "hard",
  "complicated",
  "mess",
  "messy",
  "stuck",
  "lost",
  "waste",
  "fail",
  "failure",
  "crash",
  "freeze",
  "lag",
  "error",
  "bug",
  "wrong",
  "horrid",
  "awfully",
  "trash",
  "trashy",
  "garbage",
  "junk",
  "cheap",
  "worthless",
  "nonsense",
  "pointless",
  "meaningless",
  "hopeless",
  "helpless",
  "unhelpful",
  "careless",
  "clumsy",
  "lazy",
  "uselessness",
  "pain",
  "painful",
  "hurt",
  "hurting",
  "annoying",
  "aggravating",
  "infuriating",
  "mad",
  "furious",
  "rude",
  "disrespectful",
  "arrogant",
  "hateful",
  "toxic",
  "offensive",
  "horrendous",
  "nightmare",
  "awfully bad",
  "chaos",
  "chaotic",
  "mess up",
  "messing",
  "pathetically bad",
  "failure",
  "scam",
  "cheat",
  "cheating",
  "fake",
  "phony",
  "unfair",
  "biased",
  "untrustworthy",
  "dishonest",
  "lies",
  "lying",
  "liar",
  "unacceptable",
  "intolerable",
  "shame",
  "shameful",
  "disgrace",
  "disgraceful",
  "worst ever",
  "never again",
  "hate it",
  "do not recommend",
  "ruined",
  "ruin",
  "destroy",
  "destroyed",
  "broken down",
  "terribly wrong",
  "major issue",
  "big problem",
  "horribly slow",
  "super slow",
  "pathetic service",
  "bad experience",
  "waste of money",
  "waste of time",
  "wasteful",
  "ineffective",
  "inefficient",
  "leak",
  "leaks",
  "leaking",
  "leaky",
  "smells",
  "smelled",
  "smelling",
]

const negators = [
  "not",
  "never",
  "no",
  "hardly",
  "barely",
  "without",
  "n't",
  "don't",
  "doesn't",
  "didn't",
  "won't",
  "wouldn't",
  "can't",
  "cannot",
  "nothing",
  "nowhere",
  "neither",
  "nor",
  "nobody",
  "none",
  "hasn't",
  "haven't",
  "hadn't",
  "isn't",
  "aren't",
  "wasn't",
  "weren't",
  "shouldn't",
  "mustn't",
  "couldn't",
  "may not",
  "might not",
  "cannot be",
  "no one",
  "nonexistent",
  "non-existent",
  "lack",
  "lacks",
  "lacking",
]

// Cache token-weight maps; arrays are [token, weight] pairs
const POS_W = new Map<string, number>(
  Array.isArray((tokenWeights as any)?.positive) ? (tokenWeights as any).positive : [],
)
const NEG_W = new Map<string, number>(
  Array.isArray((tokenWeights as any)?.negative) ? (tokenWeights as any).negative : [],
)

function analyzeText(text: string) {
  const tokens = text
    .toLowerCase()
    .replace(/[^\w\s']/g, " ") // Better punctuation handling
    .split(/\s+/)
    .filter(Boolean)

  let score = 0
  const posHits: string[] = []
  const negHits: string[] = []

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    let isNegated = false
    let intensifierMultiplier = 1

    // Check for negation and intensifiers in previous words
    for (let j = Math.max(0, i - 3); j < i; j++) {
      if (negators.some((neg) => tokens[j].includes(neg))) {
        isNegated = true
      }
      if (
        [
          "very",
          "really",
          "extremely",
          "incredibly",
          "absolutely",
          "totally",
          "quite",
          "pretty",
          "super",
          "highly",
          "deeply",
          "truly",
          "so",
          "too",
          "utterly",
          "awfully",
          "amazingly",
          "remarkably",
          "extraordinarily",
          "exceptionally",
          "immensely",
          "hugely",
          "vastly",
          "supremely",
          "intensely",
          "terribly",
          "fiercely",
          "unbelievably",
          "overly",
          "insanely",
          "wildly",
          "mega",
          "ultra",
          "crazy",
          "ridiculously",
          "phenomenally",
          "colossally",
          "tremendously",
          "fantastically",
          "marvelously",
        ].includes(tokens[j])
      ) {
        intensifierMultiplier = 1.5
      }
    }

    if (positiveWords.includes(t)) {
      let delta = 1.2 * intensifierMultiplier
      if (isNegated) delta = -delta * 0.8
      const positionWeight = 1 + (i / tokens.length) * 0.4
      score += delta * positionWeight
      posHits.push(t)
    } else if (
      [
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
      ].includes(t) ||
      negativeWords.includes(t)
    ) {
      let delta = -1.2 * intensifierMultiplier
      if (isNegated) delta = -delta * 0.8
      const positionWeight = 1 + (i / tokens.length) * 0.4
      score += delta * positionWeight
      negHits.push(t)
    }

    // Apply trained model token weights if present (signed weights)
    const wPos = POS_W.get(t)
    if (wPos) {
      const positionWeight = 1 + (i / tokens.length) * 0.3
      // modest scale to blend with rule-based score
      score += wPos * 0.4 * positionWeight
    }
    const wNeg = NEG_W.get(t)
    if (wNeg) {
      const positionWeight = 1 + (i / tokens.length) * 0.3
      score += wNeg * 0.4 * positionWeight
    }
  }

  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
  let norm = tokens.length > 0 ? clamp(score / Math.sqrt(tokens.length), -2, 2) : 0

  norm += phrasePenalty(text)
  norm = clamp(norm, -2, 2)

  let label: SentimentLabel = "Neutral"
  if (norm > 0.35) label = "Positive"
  else if (norm < -0.12) label = "Negative"

  return {
    label,
    score: Number(norm.toFixed(3)),
    positiveHits: Array.from(new Set(posHits)),
    negativeHits: Array.from(new Set(negHits)),
  }
}

function phrasePenalty(raw: string): number {
  const t = raw.toLowerCase()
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

export async function POST(req: Request) {
  try {
    const { text } = (await req.json()) as { text?: string }
    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 })
    }
    const result = analyzeText(text)
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
