"use client"

// Real speech recognition implementation using Web Speech API
export class WebSpeechRecognition {
  private recognition: any | null = null
  private isSupported = false

  constructor() {
    // Check if Web Speech API is supported
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition()
        this.isSupported = true
        this.setupRecognition()
      }
    }
  }

  private setupRecognition() {
    if (!this.recognition) return

    this.recognition.continuous = true
    this.recognition.interimResults = true
    this.recognition.maxAlternatives = 1
  }

  isAvailable(): boolean {
    return this.isSupported
  }

  startRecognition(
    language = "en-US",
    onResult: (text: string, isFinal: boolean) => void,
    onError: (error: string) => void,
  ): void {
    if (!this.recognition) {
      onError("Speech recognition not supported")
      return
    }

    this.recognition.lang = language

    this.recognition.onresult = (event) => {
      let finalTranscript = ""
      let interimTranscript = ""

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript
        } else {
          interimTranscript += transcript
        }
      }

      if (finalTranscript) {
        onResult(finalTranscript, true)
      } else if (interimTranscript) {
        onResult(interimTranscript, false)
      }
    }

    this.recognition.onerror = (event) => {
      onError(`Speech recognition error: ${event.error}`)
    }

    this.recognition.onend = () => {
      console.log("[v0] Speech recognition ended")
    }

    try {
      this.recognition.start()
      console.log("[v0] Speech recognition started")
    } catch (error) {
      onError(`Failed to start speech recognition: ${error}`)
    }
  }

  stopRecognition(): void {
    if (this.recognition) {
      this.recognition.stop()
    }
  }

  abort(): void {
    if (this.recognition) {
      this.recognition.abort()
    }
  }
}

// Export singleton instance
export const webSpeechRecognition = new WebSpeechRecognition()
