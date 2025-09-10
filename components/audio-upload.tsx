"use client"

import type React from "react"

import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { Upload } from "lucide-react"

interface AudioUploadProps {
  onFileSelect: (file: File) => void
  disabled?: boolean
}

export function AudioUpload({ onFileSelect, disabled }: AudioUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      const validTypes = ["audio/mp3", "audio/wav", "audio/webm", "audio/mp4", "audio/mpeg"]
      if (validTypes.includes(file.type) || file.name.match(/\.(mp3|wav|webm|mp4|m4a)$/i)) {
        onFileSelect(file)
        console.log("[v0] Audio file selected:", file.name)
      } else {
        alert("Please select a valid audio file (MP3, WAV, WebM, MP4)")
      }
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.webm,.mp4,.m4a"
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
      />
      <Button
        onClick={handleClick}
        variant="outline"
        size="sm"
        disabled={disabled}
        className="flex items-center gap-2 bg-transparent"
      >
        <Upload className="h-4 w-4" />
        Choose Audio File
      </Button>
    </>
  )
}
