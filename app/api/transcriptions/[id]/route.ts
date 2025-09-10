import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const transcription = await db.getTranscriptionById(params.id)

    if (!transcription) {
      return NextResponse.json({ error: "Transcription not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: transcription,
    })
  } catch (error) {
    console.error("[v0] Error fetching transcription:", error)
    return NextResponse.json({ error: "Failed to fetch transcription" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { text, language } = await request.json()

    const updatedTranscription = await db.updateTranscription(params.id, {
      text,
      language,
    })

    if (!updatedTranscription) {
      return NextResponse.json({ error: "Transcription not found" }, { status: 404 })
    }

    console.log("[v0] Updated transcription:", params.id)

    return NextResponse.json({
      success: true,
      data: updatedTranscription,
    })
  } catch (error) {
    console.error("[v0] Error updating transcription:", error)
    return NextResponse.json({ error: "Failed to update transcription" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const deleted = await db.deleteTranscription(params.id)

    if (!deleted) {
      return NextResponse.json({ error: "Transcription not found" }, { status: 404 })
    }

    console.log("[v0] Deleted transcription:", params.id)

    return NextResponse.json({
      success: true,
      message: "Transcription deleted successfully",
    })
  } catch (error) {
    console.error("[v0] Error deleting transcription:", error)
    return NextResponse.json({ error: "Failed to delete transcription" }, { status: 500 })
  }
}
