import { useRef, useEffect, useCallback } from "react"
import { useSelector } from "react-redux"
import type { RootState } from "@/store"
import {
  registerClearCanvas,
  unregisterClearCanvas,
} from "@/store/annotationSaga"
import { useCanvasDrawing } from "@/hooks/useCanvasDrawing"
import { cn } from "@/lib/utils"

interface AnnotationCanvasProps {
  videoRef: React.RefObject<HTMLVideoElement | null>
  containerRef: React.RefObject<HTMLDivElement | null>
}

export function AnnotationCanvas({
  videoRef,
  containerRef,
}: AnnotationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const backingRef = useRef<HTMLCanvasElement | null>(null)
  const backingSize = useRef({ width: 0, height: 0 })
  const isAnnotating = useSelector(
    (state: RootState) => state.annotation.isAnnotating
  )
  const { clearCanvas } = useCanvasDrawing(canvasRef, backingRef)

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    const video = videoRef.current
    if (!canvas || !container || !video) return

    const containerRect = container.getBoundingClientRect()

    // Calculate displayed video size (respecting aspect ratio within container)
    const videoWidth = video.videoWidth || containerRect.width
    const videoHeight = video.videoHeight || containerRect.height
    const containerAspect = containerRect.width / containerRect.height
    const videoAspect = videoWidth / videoHeight

    let displayWidth: number
    let displayHeight: number

    if (containerAspect > videoAspect) {
      displayHeight = containerRect.height
      displayWidth = displayHeight * videoAspect
    } else {
      displayWidth = containerRect.width
      displayHeight = displayWidth / videoAspect
    }

    // Initialise the fixed-resolution backing canvas on first call
    if (!backingRef.current) {
      backingRef.current = document.createElement("canvas")
      backingRef.current.width = videoWidth
      backingRef.current.height = videoHeight
      backingSize.current = { width: videoWidth, height: videoHeight }
    }

    // Resize the visible canvas to match the displayed video area
    canvas.width = displayWidth
    canvas.height = displayHeight
    canvas.style.width = `${displayWidth}px`
    canvas.style.height = `${displayHeight}px`

    // Center canvas within container
    const offsetX = (containerRect.width - displayWidth) / 2
    const offsetY = (containerRect.height - displayHeight) / 2
    canvas.style.left = `${offsetX}px`
    canvas.style.top = `${offsetY}px`

    // Repaint from the backing canvas (always the source of truth)
    const backing = backingRef.current
    const ctx = canvas.getContext("2d")
    if (ctx && backing.width > 0 && backing.height > 0) {
      ctx.drawImage(
        backing,
        0,
        0,
        backing.width,
        backing.height,
        0,
        0,
        displayWidth,
        displayHeight
      )
    }
  }, [containerRef, videoRef])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const observer = new ResizeObserver(() => {
      syncCanvasSize()
    })
    observer.observe(container)

    // Also sync when video metadata loads
    const video = videoRef.current
    const handleMetadata = () => syncCanvasSize()
    video?.addEventListener("loadedmetadata", handleMetadata)

    return () => {
      observer.disconnect()
      video?.removeEventListener("loadedmetadata", handleMetadata)
    }
  }, [containerRef, videoRef, syncCanvasSize])

  // Register clearCanvas with the annotation saga
  useEffect(() => {
    registerClearCanvas(clearCanvas)
    return () => {
      unregisterClearCanvas()
    }
  }, [clearCanvas])

  return (
    <canvas
      ref={canvasRef}
      className={cn(
        "absolute",
        "touch-none",
        isAnnotating
          ? "pointer-events-auto cursor-crosshair"
          : "pointer-events-none cursor-default"
      )}
    />
  )
}
