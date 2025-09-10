import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search")

    let transcriptions
    if (search) {
      transcriptions = await db.searchTranscriptions(search)
    } else {
      transcriptions = await db.getTranscriptions(limit)
    }

    return NextResponse.json({
      success: true,
      data: {
        transcriptions,
        total: transcriptions.length,
        hasMore: false, // Local storage doesn't support pagination
      },
    })
  } catch (error) {
    console.error("[v0] Error fetching transcriptions:", error)
    return NextResponse.json({ error: "Failed to fetch transcriptions" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { text, language, duration, confidence, words } = await request.json()

    if (!text || !language) {
      return NextResponse.json({ error: "Text and language are required" }, { status: 400 })
    }

    const newTranscription = await db.createTranscription({
      text,
      language,
      duration,
      confidence,
      words: words?.map((word: any) => ({
        word: word.text || word.word,
        confidence: word.confidence,
        startTime: word.timestamp || word.startTime || 0,
        endTime: word.endTime || (word.timestamp || 0) + 500,
      })),
    })

    console.log("[v0] Saved transcription:", newTranscription.id)

    return NextResponse.json({
      success: true,
      data: newTranscription,
    })
  } catch (error) {
    console.error("[v0] Error saving transcription:", error)
    return NextResponse.json({ error: "Failed to save transcription" }, { status: 500 })
  }
}

export async function DELETE() {
  try {
    await db.clearAllTranscriptions()

    return NextResponse.json({
      success: true,
      message: "All transcriptions cleared",
    })
  } catch (error) {
    console.error("[v0] Error clearing transcriptions:", error)
    return NextResponse.json({ error: "Failed to clear transcriptions" }, { status: 500 })
  }
}
