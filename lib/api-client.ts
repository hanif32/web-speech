"use client"

export interface TranscriptionWord {
  text: string
  confidence: number
  timestamp: number
  isPartial?: boolean
}

export interface TranscriptionResult {
  transcription: string
  words: TranscriptionWord[]
  language: string
  duration: number
  confidence: number
}

export interface SavedTranscription {
  id: string
  text: string
  language: string
  createdAt: string
  duration?: number
  confidence?: number
  words?: TranscriptionWord[]
}

export class ApiClient {
  private baseUrl: string

  constructor(baseUrl = "") {
    this.baseUrl = baseUrl
  }

  async transcribeAudio(audioFile: File, language = "en"): Promise<TranscriptionResult> {
    const formData = new FormData()
    formData.append("audio", audioFile)
    formData.append("language", language)

    const response = await fetch(`${this.baseUrl}/api/transcribe`, {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to transcribe audio")
    }

    const result = await response.json()
    return result.data
  }

  async streamTranscription(
    audioChunk: ArrayBuffer,
    language = "en",
    sessionId: string,
  ): Promise<{
    word: TranscriptionWord
    sessionId: string
    isComplete: boolean
  }> {
    const response = await fetch(`${this.baseUrl}/api/transcribe/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        audioChunk: Array.from(new Uint8Array(audioChunk)),
        language,
        sessionId,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to stream transcription")
    }

    const result = await response.json()
    return result.data
  }

  async saveTranscription(
    text: string,
    language: string,
    duration?: number,
    confidence?: number,
    words?: TranscriptionWord[],
  ): Promise<SavedTranscription> {
    const response = await fetch(`${this.baseUrl}/api/transcriptions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        language,
        duration,
        confidence,
        words,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to save transcription")
    }

    const result = await response.json()
    return result.data
  }

  async getTranscriptions(
    limit = 10,
    offset = 0,
  ): Promise<{
    transcriptions: SavedTranscription[]
    total: number
    hasMore: boolean
  }> {
    const response = await fetch(`${this.baseUrl}/api/transcriptions?limit=${limit}&offset=${offset}`)

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to fetch transcriptions")
    }

    const result = await response.json()
    return result.data
  }

  async getTranscription(id: string): Promise<SavedTranscription> {
    const response = await fetch(`${this.baseUrl}/api/transcriptions/${id}`)

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to fetch transcription")
    }

    const result = await response.json()
    return result.data
  }

  async updateTranscription(id: string, text: string, language?: string): Promise<SavedTranscription> {
    const response = await fetch(`${this.baseUrl}/api/transcriptions/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text, language }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to update transcription")
    }

    const result = await response.json()
    return result.data
  }

  async deleteTranscription(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/transcriptions/${id}`, {
      method: "DELETE",
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to delete transcription")
    }
  }

  async searchTranscriptions(query: string): Promise<{
    transcriptions: SavedTranscription[]
    total: number
    hasMore: boolean
  }> {
    const response = await fetch(`${this.baseUrl}/api/transcriptions?search=${encodeURIComponent(query)}`)

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to search transcriptions")
    }

    const result = await response.json()
    return result.data
  }

  async clearAllTranscriptions(): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/transcriptions`, {
      method: "DELETE",
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to clear transcriptions")
    }
  }

  async getStats(): Promise<{
    totalTranscriptions: number
    totalDuration: number
    averageConfidence: number
    languageBreakdown: Record<string, number>
  }> {
    const response = await fetch(`${this.baseUrl}/api/stats`)

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to fetch stats")
    }

    const result = await response.json()
    return result.data
  }
}

// Export singleton instance
export const apiClient = new ApiClient()
