import { useRef, useCallback, useEffect } from "react"
import { useSelector } from "react-redux"
import type { RootState } from "@/store"
import type { DrawingTool } from "@/store/annotationSlice"

interface Point {
  x: number
  y: number
}

function getCompositeOp(tool: DrawingTool): GlobalCompositeOperation {
  return tool === "eraser" ? "destination-out" : "source-over"
}

function getAlpha(tool: DrawingTool, color: string): string {
  if (tool === "highlighter") {
    // Convert hex to rgba with 0.3 alpha
    const r = parseInt(color.slice(1, 3), 16)
    const g = parseInt(color.slice(3, 5), 16)
    const b = parseInt(color.slice(5, 7), 16)
    return `rgba(${r}, ${g}, ${b}, 0.3)`
  }
  if (tool === "eraser") {
    return "rgba(0,0,0,1)"
  }
  return color
}

export function useCanvasDrawing(
  canvasRef: React.RefObject<HTMLCanvasElement | null>
) {
  const isDrawing = useRef(false)
  const lastPoint = useRef<Point | null>(null)

  const { tool, color, strokeWidth, isAnnotating } = useSelector(
    (state: RootState) => state.annotation
  )

  const getCanvasPoint = useCallback(
    (e: PointerEvent): Point | null => {
      const canvas = canvasRef.current
      if (!canvas) return null
      const rect = canvas.getBoundingClientRect()
      return {
        x: ((e.clientX - rect.left) / rect.width) * canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * canvas.height,
      }
    },
    [canvasRef]
  )

  const startDrawing = useCallback(
    (e: PointerEvent) => {
      if (!isAnnotating) return
      const point = getCanvasPoint(e)
      if (!point) return

      isDrawing.current = true
      lastPoint.current = point

      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      ctx.globalCompositeOperation = getCompositeOp(tool)
      ctx.strokeStyle = getAlpha(tool, color)
      ctx.lineWidth = tool === "highlighter" ? strokeWidth * 3 : strokeWidth
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      ctx.beginPath()
      ctx.moveTo(point.x, point.y)

      // Draw a dot for single clicks
      ctx.lineTo(point.x + 0.1, point.y + 0.1)
      ctx.stroke()

      ;(e.target as HTMLCanvasElement)?.setPointerCapture?.(e.pointerId)
    },
    [canvasRef, tool, color, strokeWidth, isAnnotating, getCanvasPoint]
  )

  const draw = useCallback(
    (e: PointerEvent) => {
      if (!isDrawing.current || !isAnnotating) return
      const point = getCanvasPoint(e)
      if (!point || !lastPoint.current) return

      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      ctx.globalCompositeOperation = getCompositeOp(tool)
      ctx.strokeStyle = getAlpha(tool, color)
      ctx.lineWidth = tool === "highlighter" ? strokeWidth * 3 : strokeWidth
      ctx.lineCap = "round"
      ctx.lineJoin = "round"

      ctx.beginPath()
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y)
      ctx.lineTo(point.x, point.y)
      ctx.stroke()

      lastPoint.current = point
    },
    [canvasRef, tool, color, strokeWidth, isAnnotating, getCanvasPoint]
  )

  const stopDrawing = useCallback(() => {
    isDrawing.current = false
    lastPoint.current = null
  }, [])

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }, [canvasRef])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.addEventListener("pointerdown", startDrawing)
    canvas.addEventListener("pointermove", draw)
    canvas.addEventListener("pointerup", stopDrawing)
    canvas.addEventListener("pointerleave", stopDrawing)
    canvas.addEventListener("pointercancel", stopDrawing)

    return () => {
      canvas.removeEventListener("pointerdown", startDrawing)
      canvas.removeEventListener("pointermove", draw)
      canvas.removeEventListener("pointerup", stopDrawing)
      canvas.removeEventListener("pointerleave", stopDrawing)
      canvas.removeEventListener("pointercancel", stopDrawing)
    }
  }, [canvasRef, startDrawing, draw, stopDrawing])

  return { clearCanvas }
}
