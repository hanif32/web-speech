"use client"

import { useState, useCallback } from "react"

export interface TranscriptionWord {
  text: string
  confidence?: number
  timestamp?: number
  isNew?: boolean
}

export interface TranscriptionState {
  text: string
  words: TranscriptionWord[]
  language: string
  isProcessing: boolean
}

export interface TranscriptionControls {
  updateTranscription: (text: string, words?: TranscriptionWord[]) => void
  addWord: (word: TranscriptionWord) => void
  setLanguage: (language: string) => void
  clearTranscription: () => void
  setProcessing: (processing: boolean) => void
}

export function useTranscription(initialLanguage = "en"): TranscriptionState & TranscriptionControls {
  const [text, setText] = useState("")
  const [words, setWords] = useState<TranscriptionWord[]>([])
  const [language, setLanguageState] = useState(initialLanguage)
  const [isProcessing, setIsProcessing] = useState(false)

  const updateTranscription = useCallback((newText: string, newWords?: TranscriptionWord[]) => {
    setText(newText)
    if (newWords) {
      setWords(newWords)
    }
    console.log("[v0] Transcription updated:", newText.slice(0, 50) + "...")
  }, [])

  const addWord = useCallback((word: TranscriptionWord) => {
    setWords((prev) => {
      // Mark previous words as not new
      const updatedPrev = prev.map((w) => ({ ...w, isNew: false }))
      return [...updatedPrev, { ...word, isNew: true }]
    })

    setText((prev) => {
      const newText = prev + (prev ? " " : "") + word.text
      return newText
    })

    // Remove the "new" flag after a short delay
    setTimeout(() => {
      setWords((prev) => prev.map((w) => ({ ...w, isNew: false })))
    }, 2000)

    console.log("[v0] Added word:", word.text)
  }, [])

  const setLanguage = useCallback((newLanguage: string) => {
    setLanguageState(newLanguage)
    console.log("[v0] Language changed to:", newLanguage)
  }, [])

  const clearTranscription = useCallback(() => {
    setText("")
    setWords([])
    setIsProcessing(false)
    console.log("[v0] Transcription cleared")
  }, [])

  const setProcessing = useCallback((processing: boolean) => {
    setIsProcessing(processing)
  }, [])

  return {
    text,
    words,
    language,
    isProcessing,
    updateTranscription,
    addWord,
    setLanguage,
    clearTranscription,
    setProcessing,
  }
}
