"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Mic, MicOff, Square, Play, History, Trash2, Download } from "lucide-react"
import { useAudioRecorder } from "@/hooks/use-audio-recorder"
import { useTranscription } from "@/hooks/use-transcription"
import { AudioUpload } from "@/components/audio-upload"
import { RecordingTimer } from "@/components/recording-timer"
import { TranscriptionDisplay } from "@/components/transcription-display"
import { HistorySidebar } from "@/components/history-sidebar"
import { apiClient } from "@/lib/api-client"

export default function SpeechToTextApp() {
  const [showHistory, setShowHistory] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)

  const {
    isRecording,
    isPaused,
    duration,
    audioBlob,
    error,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    clearRecording,
  } = useAudioRecorder()

  const {
    text: transcription,
    words,
    language,
    isProcessing,
    updateTranscription,
    addWord,
    setLanguage,
    clearTranscription,
    setProcessing,
  } = useTranscription()

  const handleFileSelect = async (file: File) => {
    setUploadedFile(file)
    setProcessing(true)

    try {
      console.log("[v0] Processing uploaded file:", file.name)
      const result = await apiClient.transcribeAudio(file, language)
      updateTranscription(result.transcription)
    } catch (error) {
      console.error("[v0] Failed to transcribe uploaded file:", error)
    } finally {
      setProcessing(false)
    }
  }

  const handleStopRecording = async () => {
    stopRecording() // hanya stop, jangan dipakai return value

    if (audioBlob && audioBlob.size > 0) {
      setProcessing(true)
      try {
        const audioFile = new File([audioBlob], "recording.wav", { type: "audio/wav" })
        console.log("[v0] Processing recorded audio")
        const result = await apiClient.transcribeAudio(audioFile, language)
        updateTranscription(result.transcription)
      } catch (error) {
        console.error("[v0] Failed to transcribe recorded audio:", error)
      } finally {
        setProcessing(false)
      }
    }
  }

  const handleClearAll = () => {
    clearRecording()
    clearTranscription()
    setUploadedFile(null)
  }

  const downloadAudio = () => {
    if (audioBlob) {
      const url = window.URL.createObjectURL(audioBlob)
      const a = document.createElement("a")
      a.style.display = "none"
      a.href = url
      a.download = "recording.wav"
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
    }
  }

  const simulateTranscription = () => {
    if (isRecording && !isPaused) {
      const sampleWords = ["Hello", "world", "this", "is", "a", "test", "transcription"]
      const randomWord = sampleWords[Math.floor(Math.random() * sampleWords.length)]
      addWord({
        text: randomWord,
        confidence: 0.8 + Math.random() * 0.2,
        timestamp: Date.now(),
      })
    }
  }

  useEffect(() => {
    if (isRecording && !isPaused) {
      const interval = setInterval(simulateTranscription, 3000)
      return () => clearInterval(interval)
    }
  }, [isRecording, isPaused])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-heading font-black text-foreground">Speech to Text</h1>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2"
            >
              <History className="h-4 w-4" />
              History
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Recording Interface */}
          <div className="lg:col-span-3 space-y-6">
            {/* Error Display */}
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Recording Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading font-bold text-center">Voice Recording</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center space-y-6">
                {/* Recording Status */}
                <div className="text-center space-y-2">
                  <div
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                      isRecording
                        ? isPaused
                          ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
                          : "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
                        : isProcessing
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isRecording ? (
                      isPaused ? (
                        <>
                          <MicOff className="h-4 w-4" />
                          Recording Paused
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4 animate-pulse" />
                          Recording...
                        </>
                      )
                    ) : isProcessing ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <MicOff className="h-4 w-4" />
                        Ready to Record
                      </>
                    )}
                  </div>
                  {(isRecording || duration > 0) && <RecordingTimer duration={duration} />}
                </div>

                {/* Recording Buttons */}
                <div className="flex items-center gap-4">
                  {!isRecording ? (
                    <Button
                      onClick={startRecording}
                      size="lg"
                      className="h-16 w-16 rounded-full bg-primary hover:bg-primary/90"
                      disabled={isProcessing}
                    >
                      <Mic className="h-6 w-6" />
                    </Button>
                  ) : (
                    <div className="flex items-center gap-4">
                      <Button
                        onClick={isPaused ? resumeRecording : pauseRecording}
                        size="lg"
                        variant="secondary"
                        className="h-12 w-12 rounded-full"
                      >
                        {isPaused ? <Play className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                      </Button>
                      <Button
                        onClick={handleStopRecording}
                        size="lg"
                        variant="destructive"
                        className="h-12 w-12 rounded-full"
                      >
                        <Square className="h-5 w-5" />
                      </Button>
                    </div>
                  )}
                </div>

                {(audioBlob || duration > 0 || transcription) && (
                  <div className="flex items-center gap-2">
                    <Button onClick={handleClearAll} size="sm" variant="outline">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Clear All
                    </Button>
                    {audioBlob && (
                      <Button onClick={downloadAudio} size="sm" variant="outline">
                        <Download className="h-4 w-4 mr-2" />
                        Save Audio
                      </Button>
                    )}
                  </div>
                )}

                {/* File Upload Option */}
                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">Or upload an audio file</p>
                  <AudioUpload onFileSelect={handleFileSelect} disabled={isRecording || isProcessing} />
                  {uploadedFile && <p className="text-xs text-muted-foreground">Selected: {uploadedFile.name}</p>}
                </div>
              </CardContent>
            </Card>

            <TranscriptionDisplay
              transcription={transcription}
              words={words}
              isRecording={isRecording}
              onTranscriptionChange={updateTranscription}
              language={language}
              onLanguageChange={setLanguage}
            />
          </div>

          {/* History Sidebar */}
          {showHistory && (
            <div className="lg:col-span-1">
              <HistorySidebar onTranscriptionSelect={updateTranscription} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
