import { type NextRequest, NextResponse } from "next/server"

// Mock real-time transcription - replace with actual streaming implementation
export async function POST(request: NextRequest) {
  try {
    const { audioChunk, language = "en", sessionId } = await request.json()

    if (!audioChunk) {
      return NextResponse.json({ error: "No audio chunk provided" }, { status: 400 })
    }

    console.log("[v0] Processing audio chunk for session:", sessionId)

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    // Mock streaming transcription result
    const mockWords = [
      "Hello",
      "world",
      "this",
      "is",
      "real",
      "time",
      "transcription",
      "testing",
      "the",
      "streaming",
      "functionality",
      "of",
      "our",
      "system",
    ]

    const randomWord = mockWords[Math.floor(Math.random() * mockWords.length)]

    const result = {
      word: {
        text: randomWord,
        confidence: 0.8 + Math.random() * 0.2,
        timestamp: Date.now(),
        isPartial: Math.random() > 0.7, // Sometimes return partial results
      },
      sessionId,
      isComplete: false,
    }

    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error("[v0] Streaming transcription error:", error)
    return NextResponse.json({ error: "Failed to process audio chunk" }, { status: 500 })
  }
}
