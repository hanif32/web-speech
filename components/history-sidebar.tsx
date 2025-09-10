"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search, Trash2, ExternalLink } from "lucide-react"
import { apiClient, type SavedTranscription } from "@/lib/api-client"
import Link from "next/link"

interface HistorySidebarProps {
  onTranscriptionSelect?: (text: string) => void
}

export function HistorySidebar({ onTranscriptionSelect }: HistorySidebarProps) {
  const [transcriptions, setTranscriptions] = useState<SavedTranscription[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadTranscriptions()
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
      const result = await apiClient.getTranscriptions(10)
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
      setTranscriptions(result.transcriptions.slice(0, 10))
    } catch (error) {
      console.error("[v0] Failed to search transcriptions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleClearHistory = async () => {
    try {
      await apiClient.clearAllTranscriptions()
      setTranscriptions([])
    } catch (error) {
      console.error("[v0] Failed to clear transcriptions:", error)
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="font-heading font-bold">Recent Transcriptions</CardTitle>
        <div className="flex items-center gap-2">
          <Link href="/history">
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
              <ExternalLink className="h-4 w-4" />
            </Button>
          </Link>
          {transcriptions.length > 0 && (
            <Button onClick={handleClearHistory} size="sm" variant="ghost" className="h-8 w-8 p-0">
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
          <Input
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-7 h-8 text-sm"
          />
        </div>

        <div className="space-y-3">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
              <p className="text-sm text-muted-foreground mt-2">Loading...</p>
            </div>
          ) : transcriptions.length > 0 ? (
            transcriptions.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => onTranscriptionSelect?.(item.text)}
              >
                <p className="text-sm font-medium line-clamp-2">{item.text}</p>
                <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                  <span>{item.language.toUpperCase()}</span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
                {item.confidence && (
                  <div className="mt-1">
                    <div className="w-full bg-muted rounded-full h-1">
                      <div className="bg-primary h-1 rounded-full" style={{ width: `${item.confidence * 100}%` }} />
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              {searchQuery ? "No matches found." : "No transcriptions yet."}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
