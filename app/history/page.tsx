"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search, Trash2, Download, Copy, ArrowLeft, Calendar, Clock, Languages, BarChart3 } from "lucide-react"
import { apiClient, type SavedTranscription } from "@/lib/api-client"
import Link from "next/link"

export default function HistoryPage() {
  const [transcriptions, setTranscriptions] = useState<SavedTranscription[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState<{
    totalTranscriptions: number
    totalDuration: number
    averageConfidence: number
    languageBreakdown: Record<string, number>
  } | null>(null)

  useEffect(() => {
    loadTranscriptions()
    loadStats()
  }, [])

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (searchQuery.trim()) {
        searchTranscriptions()
      } else {
        loadTranscriptions()
      }
    }, 300)

    return () => clearTimeout(delayedSearch)
  }, [searchQuery])

  const loadTranscriptions = async () => {
    setIsLoading(true)
    try {
      const result = await apiClient.getTranscriptions(50)
      setTranscriptions(result.transcriptions)
    } catch (error) {
      console.error("[v0] Failed to load transcriptions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const searchTranscriptions = async () => {
    setIsLoading(true)
    try {
      const result = await apiClient.searchTranscriptions(searchQuery)
      setTranscriptions(result.transcriptions)
    } catch (error) {
      console.error("[v0] Failed to search transcriptions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const statsData = await apiClient.getStats()
      setStats(statsData)
    } catch (error) {
      console.error("[v0] Failed to load stats:", error)
    }
  }

  const deleteTranscription = async (id: string) => {
    try {
      await apiClient.deleteTranscription(id)
      setTranscriptions((prev) => prev.filter((t) => t.id !== id))
      loadStats() // Refresh stats
    } catch (error) {
      console.error("[v0] Failed to delete transcription:", error)
    }
  }

  const clearAllTranscriptions = async () => {
    try {
      await apiClient.clearAllTranscriptions()
      setTranscriptions([])
      setStats(null)
    } catch (error) {
      console.error("[v0] Failed to clear transcriptions:", error)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch (error) {
      console.error("[v0] Failed to copy to clipboard:", error)
    }
  }

  const downloadTranscription = (transcription: SavedTranscription) => {
    const content = `Transcription
Date: ${new Date(transcription.createdAt).toLocaleString()}
Language: ${transcription.language}
Duration: ${transcription.duration ? Math.round(transcription.duration / 1000) : "N/A"}s
Confidence: ${transcription.confidence ? Math.round(transcription.confidence * 100) : "N/A"}%

${transcription.text}`

    const blob = new Blob([content], { type: "text/plain" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `transcription-${transcription.id}.txt`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Recorder
                </Button>
              </Link>
              <h1 className="text-2xl font-heading font-black text-foreground">Transcription History</h1>
            </div>
            {transcriptions.length > 0 && (
              <Button onClick={clearAllTranscriptions} variant="destructive" size="sm">
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total Transcriptions</p>
                    <p className="text-2xl font-bold">{stats.totalTranscriptions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total Duration</p>
                    <p className="text-2xl font-bold">{formatDuration(stats.totalDuration)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Confidence</p>
                    <p className="text-2xl font-bold">{Math.round(stats.averageConfidence * 100)}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Languages className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Languages</p>
                    <p className="text-2xl font-bold">{Object.keys(stats.languageBreakdown).length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transcriptions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Transcriptions List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
              <p className="text-muted-foreground mt-4">Loading transcriptions...</p>
            </div>
          ) : transcriptions.length > 0 ? (
            transcriptions.map((transcription) => (
              <Card key={transcription.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground mb-2 line-clamp-3">{transcription.text}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(transcription.createdAt).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Languages className="h-3 w-3" />
                          {transcription.language.toUpperCase()}
                        </div>
                        {transcription.duration && (
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDuration(transcription.duration)}
                          </div>
                        )}
                      </div>
                      {transcription.confidence && (
                        <div className="mt-2">
                          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                            <span>Confidence</span>
                            <span>{Math.round(transcription.confidence * 100)}%</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-1.5">
                            <div
                              className="bg-primary h-1.5 rounded-full transition-all"
                              style={{ width: `${transcription.confidence * 100}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button onClick={() => copyToClipboard(transcription.text)} size="sm" variant="ghost">
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button onClick={() => downloadTranscription(transcription)} size="sm" variant="ghost">
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        onClick={() => deleteTranscription(transcription.id)}
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">
                  {searchQuery
                    ? "No transcriptions found matching your search."
                    : "No transcriptions yet. Start recording to see your history here."}
                </p>
                {searchQuery && (
                  <Button onClick={() => setSearchQuery("")} variant="outline" size="sm" className="mt-4">
                    Clear Search
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
