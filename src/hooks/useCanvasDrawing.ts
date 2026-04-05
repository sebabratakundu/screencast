import { useRef, useCallback, useEffect } from "react"
import { useSelector } from "react-redux"
import type { RootState } from "@/store"
import { TOOL, type DrawingTool } from "@/store/annotationSlice"

interface Point {
  x: number
  y: number
}

function getCompositeOp(tool: DrawingTool): GlobalCompositeOperation {
  return tool === TOOL.ERASER ? "destination-out" : "source-over"
}

function getAlpha(tool: DrawingTool, color: string): string {
  if (tool === TOOL.HIGHLIGHTER) {
    // Convert hex to rgba with 0.3 alpha
    const r = parseInt(color.slice(1, 3), 16)
    const g = parseInt(color.slice(3, 5), 16)
    const b = parseInt(color.slice(5, 7), 16)
    return `rgba(${r}, ${g}, ${b}, 0.3)`
  }
  if (tool === TOOL.ERASER) {
    return "rgba(0,0,0,1)"
  }
  return color
}

export function useCanvasDrawing(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  backingRef: React.RefObject<HTMLCanvasElement | null>
) {
  const isDrawing = useRef(false)
  const lastPoint = useRef<Point | null>(null)

  const { tool, color, strokeWidth, isAnnotating } = useSelector(
    (state: RootState) => state.annotation
  )

  // Convert a pointer event to a normalised point in backing-canvas coordinates
  const getBackingPoint = useCallback(
    (e: PointerEvent): Point | null => {
      const canvas = canvasRef.current
      const backing = backingRef.current
      if (!canvas || !backing) return null
      const rect = canvas.getBoundingClientRect()
      return {
        x: ((e.clientX - rect.left) / rect.width) * backing.width,
        y: ((e.clientY - rect.top) / rect.height) * backing.height,
      }
    },
    [canvasRef, backingRef]
  )

  // Helper: apply a stroke segment to a given context
  const applyStroke = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      from: Point,
      to: Point,
      lineWidth: number
    ) => {
      ctx.globalCompositeOperation = getCompositeOp(tool)
      ctx.strokeStyle = getAlpha(tool, color)
      ctx.lineWidth = lineWidth
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      ctx.beginPath()
      ctx.moveTo(from.x, from.y)
      ctx.lineTo(to.x, to.y)
      ctx.stroke()
    },
    [tool, color]
  )

  const startDrawing = useCallback(
    (e: PointerEvent) => {
      if (!isAnnotating) return
      const point = getBackingPoint(e)
      if (!point) return

      isDrawing.current = true
      lastPoint.current = point

      const canvas = canvasRef.current
      const backing = backingRef.current
      if (!canvas || !backing) return

      const lw = tool === "highlighter" ? strokeWidth * 3 : strokeWidth
      const dot = { x: point.x + 0.1, y: point.y + 0.1 }

      // Draw on the backing canvas (source of truth, fixed resolution)
      const bCtx = backing.getContext("2d")
      if (bCtx) applyStroke(bCtx, point, dot, lw)

      // Draw on the visible canvas (scaled to display size)
      const ctx = canvas.getContext("2d")
      if (ctx) {
        const sx = canvas.width / backing.width
        const sy = canvas.height / backing.height
        applyStroke(
          ctx,
          { x: point.x * sx, y: point.y * sy },
          { x: dot.x * sx, y: dot.y * sy },
          lw * sx
        )
      }

      ;(e.target as HTMLCanvasElement)?.setPointerCapture?.(e.pointerId)
    },
    [
      canvasRef,
      backingRef,
      tool,
      strokeWidth,
      isAnnotating,
      getBackingPoint,
      applyStroke,
    ]
  )

  const draw = useCallback(
    (e: PointerEvent) => {
      if (!isDrawing.current || !isAnnotating) return
      const point = getBackingPoint(e)
      if (!point || !lastPoint.current) return

      const canvas = canvasRef.current
      const backing = backingRef.current
      if (!canvas || !backing) return

      const lw = tool === "highlighter" ? strokeWidth * 3 : strokeWidth
      const prev = lastPoint.current

      // Draw on the backing canvas
      const bCtx = backing.getContext("2d")
      if (bCtx) applyStroke(bCtx, prev, point, lw)

      // Draw on the visible canvas
      const ctx = canvas.getContext("2d")
      if (ctx) {
        const sx = canvas.width / backing.width
        const sy = canvas.height / backing.height
        applyStroke(
          ctx,
          { x: prev.x * sx, y: prev.y * sy },
          { x: point.x * sx, y: point.y * sy },
          lw * sx
        )
      }

      lastPoint.current = point
    },
    [
      canvasRef,
      backingRef,
      tool,
      strokeWidth,
      isAnnotating,
      getBackingPoint,
      applyStroke,
    ]
  )

  const stopDrawing = useCallback(() => {
    isDrawing.current = false
    lastPoint.current = null
  }, [])

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)

    const backing = backingRef.current
    if (!backing) return
    const bCtx = backing.getContext("2d")
    if (bCtx) bCtx.clearRect(0, 0, backing.width, backing.height)
  }, [canvasRef, backingRef])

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
