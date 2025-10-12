"use client"

export function Hero() {
  return (
    <header className="w-full border-b">
      <div className="mx-auto max-w-5xl px-6 py-10 md:py-14">
        <div className="flex flex-col gap-6 md:gap-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                aria-hidden
                className="h-8 w-8 rounded-md bg-cyan-600 text-white font-bold flex items-center justify-center"
                title="Brand mark"
              >
                S
              </div>
              <span className="font-semibold text-lg">Sentimetry</span>
            </div>
          </div>

          <div className="max-w-2xl">
            <h1 className="text-balance text-3xl md:text-5xl font-bold tracking-tight">
              Analyze the sentiment of any text in seconds
            </h1>
            <p className="mt-3 md:mt-4 text-pretty text-muted-foreground">
              Paste a sentence, paragraph, or short message and get an instant classification: Positive, Negative, or
              Neutral — plus confidence and key drivers.
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}
