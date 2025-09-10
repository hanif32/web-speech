import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

// Mock speech-to-text function - replace with actual implementation
async function transcribeAudio(audioBuffer: ArrayBuffer, language = "en") {
  // Simulate processing time
  await new Promise((resolve) => setTimeout(resolve, 2000))

  // Mock transcription result - replace with actual speech recognition
  const mockTranscriptions = {
    en: "Hello, this is a sample transcription of your audio file. The speech recognition system has processed your audio and converted it to text.",
    id: "Halo, ini adalah contoh transkripsi dari file audio Anda. Sistem pengenalan suara telah memproses audio Anda dan mengubahnya menjadi teks.",
    es: "Hola, esta es una transcripción de muestra de su archivo de audio. El sistema de reconocimiento de voz ha procesado su audio y lo ha convertido a texto.",
  }

  const transcription = mockTranscriptions[language as keyof typeof mockTranscriptions] || mockTranscriptions.en

  // Mock word-level data
  const words = transcription.split(" ").map((word, index) => ({
    text: word,
    confidence: 0.8 + Math.random() * 0.2,
    timestamp: index * 500, // Mock timestamp
  }))

  return {
    transcription,
    words,
    language,
    duration: words.length * 500,
    confidence: words.reduce((acc, word) => acc + word.confidence, 0) / words.length,
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const audioFile = formData.get("audio") as File
    const language = (formData.get("language") as string) || "en"

    if (!audioFile) {
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 })
    }

    // Validate file type
    const validTypes = ["audio/wav", "audio/mp3", "audio/webm", "audio/mp4", "audio/mpeg"]
    if (!validTypes.includes(audioFile.type) && !audioFile.name.match(/\.(wav|mp3|webm|mp4|m4a)$/i)) {
      return NextResponse.json({ error: "Invalid audio file type" }, { status: 400 })
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024 // 50MB
    if (audioFile.size > maxSize) {
      return NextResponse.json({ error: "File too large. Maximum size is 50MB" }, { status: 400 })
    }

    console.log("[v0] Processing audio file:", audioFile.name, "Size:", audioFile.size, "Type:", audioFile.type)

    // Convert file to buffer
    const arrayBuffer = await audioFile.arrayBuffer()

    // Process transcription
    const result = await transcribeAudio(arrayBuffer, language)

    const transcriptionRecord = await db.createTranscription({
      text: result.transcription,
      language: result.language,
      confidence: result.confidence,
      duration: result.duration,
      words: result.words.map((word) => ({
        word: word.text,
        confidence: word.confidence,
        startTime: word.timestamp,
        endTime: word.timestamp + 500, // Mock end time
      })),
      metadata: {
        audioFormat: audioFile.type,
        fileSize: audioFile.size,
        channels: 1, // Mock data
        sampleRate: 44100, // Mock data
      },
    })

    console.log("[v0] Transcription completed and saved:", transcriptionRecord.id)

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        id: transcriptionRecord.id,
        createdAt: transcriptionRecord.createdAt,
      },
    })
  } catch (error) {
    console.error("[v0] Transcription error:", error)
    return NextResponse.json({ error: "Failed to process audio file" }, { status: 500 })
  }
}
