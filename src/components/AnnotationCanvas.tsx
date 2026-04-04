import { useRef, useEffect, useCallback } from "react"
import { useSelector } from "react-redux"
import type { RootState } from "@/store"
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
  const offscreenRef = useRef<HTMLCanvasElement | null>(null)
  const isAnnotating = useSelector(
    (state: RootState) => state.annotation.isAnnotating
  )
  const { clearCanvas } = useCanvasDrawing(canvasRef)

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
      // Container is wider: video is constrained by height
      displayHeight = containerRect.height
      displayWidth = displayHeight * videoAspect
    } else {
      // Container is taller: video is constrained by width
      displayWidth = containerRect.width
      displayHeight = displayWidth / videoAspect
    }

    // Save existing drawing content
    const oldWidth = canvas.width
    const oldHeight = canvas.height
    let imageData: ImageData | null = null

    if (oldWidth > 0 && oldHeight > 0) {
      if (!offscreenRef.current) {
        offscreenRef.current = document.createElement("canvas")
      }
      const offscreen = offscreenRef.current
      offscreen.width = oldWidth
      offscreen.height = oldHeight
      const offCtx = offscreen.getContext("2d")
      if (offCtx) {
        offCtx.drawImage(canvas, 0, 0)
        imageData = offCtx.getImageData(0, 0, oldWidth, oldHeight)
      }
    }

    // Resize canvas to match displayed video size
    canvas.width = displayWidth
    canvas.height = displayHeight
    canvas.style.width = `${displayWidth}px`
    canvas.style.height = `${displayHeight}px`

    // Center canvas within container
    const offsetX = (containerRect.width - displayWidth) / 2
    const offsetY = (containerRect.height - displayHeight) / 2
    canvas.style.left = `${offsetX}px`
    canvas.style.top = `${offsetY}px`

    // Restore drawing content scaled to new size
    if (imageData && oldWidth > 0 && oldHeight > 0) {
      const offscreen = offscreenRef.current!
      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.drawImage(
          offscreen,
          0,
          0,
          oldWidth,
          oldHeight,
          0,
          0,
          displayWidth,
          displayHeight
        )
      }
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

  // Expose clearCanvas via a global ref for the toolbar
  useEffect(() => {
    ;(window as unknown as Record<string, () => void>).__clearAnnotationCanvas =
      clearCanvas
    return () => {
      delete (window as unknown as Record<string, () => void>)
        .__clearAnnotationCanvas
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
