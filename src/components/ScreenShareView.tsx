import { useRef, useEffect } from "react"
import { useSelector } from "react-redux"
import type { RootState } from "@/store"
import { getStream } from "@/store/screenShareSaga"
import { AnnotationCanvas } from "./AnnotationCanvas"

export function ScreenShareView() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const isSharing = useSelector(
    (state: RootState) => state.screenShare.isSharing
  )

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (isSharing) {
      const stream = getStream()
      if (stream) {
        video.srcObject = stream
        video.play().catch(() => {})
      }
    } else {
      video.srcObject = null
    }
  }, [isSharing])

  if (!isSharing) {
    return (
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border bg-muted/30">
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium">No screen shared</p>
          <p className="text-sm">Click &quot;Start Sharing&quot; to begin</p>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="relative flex flex-1 items-center justify-center overflow-hidden rounded-lg bg-black"
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="h-full w-full object-contain"
      />
      <AnnotationCanvas videoRef={videoRef} containerRef={containerRef} />
    </div>
  )
}
