import { Hero } from "@/components/hero"
import { AnalyzerCard } from "@/components/analyzer-card"

export default function Page() {
  return (
    <main className="min-h-dvh">
      <Hero />
      <section className="mx-auto w-full max-w-5xl px-6 py-10">
        <AnalyzerCard />
        <p className="mt-8 text-xs text-muted-foreground">
          Tip: Try short, clear statements for best results, e.g., “I absolutely love this product!” or “This is not
          good.”
        </p>
      </section>
    </main>
  )
}
