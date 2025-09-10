"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Copy, Download, Edit3, Save, X, Languages } from "lucide-react"

interface TranscriptionWord {
  text: string
  confidence?: number
  timestamp?: number
  isNew?: boolean
}

interface TranscriptionDisplayProps {
  transcription: string
  words?: TranscriptionWord[]
  isRecording: boolean
  onTranscriptionChange?: (text: string) => void
  language?: string
  onLanguageChange?: (language: string) => void
}

const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "de", name: "Deutsch" },
  { code: "zh", name: "中文" },
  { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" },
]

export function TranscriptionDisplay({
  transcription,
  words = [],
  isRecording,
  onTranscriptionChange,
  language = "en",
  onLanguageChange,
}: TranscriptionDisplayProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedText, setEditedText] = useState(transcription)
  const [wordCount, setWordCount] = useState(0)
  const [charCount, setCharCount] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const displayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setEditedText(transcription)
    setWordCount(transcription.trim() ? transcription.trim().split(/\s+/).length : 0)
    setCharCount(transcription.length)
  }, [transcription])

  useEffect(() => {
    // Auto-scroll to bottom when new content is added during recording
    if (isRecording && displayRef.current) {
      displayRef.current.scrollTop = displayRef.current.scrollHeight
    }
  }, [transcription, isRecording])

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(transcription)
      console.log("[v0] Copied transcription to clipboard")
    } catch (err) {
      console.error("[v0] Failed to copy:", err)
    }
  }

  const downloadTranscription = () => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const blob = new Blob([transcription], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `transcription-${timestamp}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const downloadAsJSON = () => {
    const data = {
      transcription,
      words,
      language,
      timestamp: new Date().toISOString(),
      wordCount,
      charCount,
    }
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `transcription-data-${timestamp}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const startEditing = () => {
    setIsEditing(true)
    setTimeout(() => {
      textareaRef.current?.focus()
    }, 0)
  }

  const saveEdit = () => {
    onTranscriptionChange?.(editedText)
    setIsEditing(false)
  }

  const cancelEdit = () => {
    setEditedText(transcription)
    setIsEditing(false)
  }

  const renderTranscriptionWithHighlights = () => {
    if (words.length === 0) {
      return <span className="text-foreground leading-relaxed">{transcription}</span>
    }

    return (
      <span className="text-foreground leading-relaxed">
        {words.map((word, index) => (
          <span
            key={index}
            className={`${
              word.isNew
                ? "bg-accent/30 text-accent-foreground animate-pulse"
                : word.confidence && word.confidence < 0.7
                  ? "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400"
                  : ""
            } transition-colors duration-300`}
            title={word.confidence ? `Confidence: ${Math.round(word.confidence * 100)}%` : undefined}
          >
            {word.text}
            {index < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <CardTitle className="font-heading font-bold">Transcription</CardTitle>
            {onLanguageChange && (
              <Select value={language} onValueChange={onLanguageChange}>
                <SelectTrigger className="w-40">
                  <Languages className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!isEditing ? (
              <>
                <Button onClick={startEditing} size="sm" variant="outline" disabled={!transcription || isRecording}>
                  <Edit3 className="h-4 w-4" />
                </Button>
                <Button onClick={copyToClipboard} size="sm" variant="outline" disabled={!transcription}>
                  <Copy className="h-4 w-4" />
                </Button>
                <Button onClick={downloadTranscription} size="sm" variant="outline" disabled={!transcription}>
                  <Download className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Button onClick={saveEdit} size="sm" variant="default">
                  <Save className="h-4 w-4" />
                </Button>
                <Button onClick={cancelEdit} size="sm" variant="outline">
                  <X className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Statistics */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <Badge variant="secondary">{wordCount} words</Badge>
          <Badge variant="secondary">{charCount} characters</Badge>
          {isRecording && (
            <Badge variant="default" className="animate-pulse">
              Live
            </Badge>
          )}
        </div>

        {/* Transcription Content */}
        <div className="relative">
          {isEditing ? (
            <Textarea
              ref={textareaRef}
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              className="min-h-[300px] text-base leading-relaxed resize-none"
              placeholder="Edit your transcription here..."
            />
          ) : (
            <div
              ref={displayRef}
              className="min-h-[300px] max-h-[500px] p-4 border border-border rounded-md bg-muted/50 overflow-y-auto"
            >
              {transcription ? (
                <div className="text-base">{renderTranscriptionWithHighlights()}</div>
              ) : (
                <p className="text-muted-foreground italic">
                  {isRecording
                    ? "Listening... Your transcription will appear here in real-time"
                    : "Your transcription will appear here..."}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Additional Actions */}
        {transcription && !isEditing && (
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div className="text-xs text-muted-foreground">Last updated: {new Date().toLocaleTimeString()}</div>
            <Button onClick={downloadAsJSON} size="sm" variant="ghost" className="text-xs">
              Export as JSON
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
