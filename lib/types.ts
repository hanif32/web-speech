export interface TranscriptionWord {
  word: string
  confidence: number
  startTime: number
  endTime: number
}

export interface Transcription {
  id: string
  text: string
  language: string
  confidence: number
  duration?: number
  audioUrl?: string
  words?: TranscriptionWord[]
  createdAt: string
  updatedAt: string
  metadata?: {
    audioFormat?: string
    sampleRate?: number
    channels?: number
    fileSize?: number
  }
}

export interface TranscriptionRequest {
  audio: File | Blob
  language?: string
  options?: {
    includeWordTimestamps?: boolean
    includeConfidenceScores?: boolean
  }
}

export interface TranscriptionResponse {
  success: boolean
  transcription?: Transcription
  error?: string
}

export interface StreamTranscriptionChunk {
  text: string
  confidence: number
  isFinal: boolean
  words?: TranscriptionWord[]
}
