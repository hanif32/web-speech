import type { Transcription } from "./types"

// Local storage-based database implementation
// Can be easily replaced with real database integration later

const STORAGE_KEY = "speech_to_text_transcriptions"

export class LocalDatabase {
  private static instance: LocalDatabase

  static getInstance(): LocalDatabase {
    if (!LocalDatabase.instance) {
      LocalDatabase.instance = new LocalDatabase()
    }
    return LocalDatabase.instance
  }

  private getStoredData(): Transcription[] {
    if (typeof window === "undefined") return []

    try {
      const data = localStorage.getItem(STORAGE_KEY)
      return data ? JSON.parse(data) : []
    } catch (error) {
      console.error("Error reading from localStorage:", error)
      return []
    }
  }

  private saveData(transcriptions: Transcription[]): void {
    if (typeof window === "undefined") return

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transcriptions))
    } catch (error) {
      console.error("Error saving to localStorage:", error)
    }
  }

  async createTranscription(data: Omit<Transcription, "id" | "createdAt" | "updatedAt">): Promise<Transcription> {
    const transcriptions = this.getStoredData()

    const newTranscription: Transcription = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    transcriptions.unshift(newTranscription) // Add to beginning for recent-first order
    this.saveData(transcriptions)

    return newTranscription
  }

  async getTranscriptions(limit?: number): Promise<Transcription[]> {
    const transcriptions = this.getStoredData()
    return limit ? transcriptions.slice(0, limit) : transcriptions
  }

  async getTranscriptionById(id: string): Promise<Transcription | null> {
    const transcriptions = this.getStoredData()
    return transcriptions.find((t) => t.id === id) || null
  }

  async updateTranscription(
    id: string,
    updates: Partial<Omit<Transcription, "id" | "createdAt">>,
  ): Promise<Transcription | null> {
    const transcriptions = this.getStoredData()
    const index = transcriptions.findIndex((t) => t.id === id)

    if (index === -1) return null

    transcriptions[index] = {
      ...transcriptions[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }

    this.saveData(transcriptions)
    return transcriptions[index]
  }

  async deleteTranscription(id: string): Promise<boolean> {
    const transcriptions = this.getStoredData()
    const filteredTranscriptions = transcriptions.filter((t) => t.id !== id)

    if (filteredTranscriptions.length === transcriptions.length) {
      return false // No transcription found with that ID
    }

    this.saveData(filteredTranscriptions)
    return true
  }

  async clearAllTranscriptions(): Promise<void> {
    this.saveData([])
  }

  async searchTranscriptions(query: string): Promise<Transcription[]> {
    const transcriptions = this.getStoredData()
    const lowercaseQuery = query.toLowerCase()

    return transcriptions.filter(
      (t) => t.text.toLowerCase().includes(lowercaseQuery) || t.language.toLowerCase().includes(lowercaseQuery),
    )
  }

  async getTranscriptionStats(): Promise<{
    totalTranscriptions: number
    totalDuration: number
    averageConfidence: number
    languageBreakdown: Record<string, number>
  }> {
    const transcriptions = this.getStoredData()

    const totalTranscriptions = transcriptions.length
    const totalDuration = transcriptions.reduce((sum, t) => sum + (t.duration || 0), 0)
    const averageConfidence =
      transcriptions.length > 0
        ? transcriptions.reduce((sum, t) => sum + (t.confidence || 0), 0) / transcriptions.length
        : 0

    const languageBreakdown = transcriptions.reduce(
      (acc, t) => {
        acc[t.language] = (acc[t.language] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    return {
      totalTranscriptions,
      totalDuration,
      averageConfidence,
      languageBreakdown,
    }
  }
}

export const db = LocalDatabase.getInstance()
