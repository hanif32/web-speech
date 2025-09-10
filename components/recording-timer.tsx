"use client"

interface RecordingTimerProps {
  duration: number
}

export function RecordingTimer({ duration }: RecordingTimerProps) {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  return <div className="text-sm font-mono text-muted-foreground">{formatTime(duration)}</div>
}
