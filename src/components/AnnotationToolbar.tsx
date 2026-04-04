import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "@/store"
import type { DrawingTool } from "@/store/annotationSlice"
import {
  setTool,
  setColor,
  setStrokeWidth,
  toggleAnnotating,
} from "@/store/annotationSlice"
import {
  startScreenShare,
  stopScreenShare,
} from "@/store/screenShareSlice"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Slider } from "@/components/ui/slider"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const PRESET_COLORS = [
  "#ff0000",
  "#ff6600",
  "#ffcc00",
  "#33cc33",
  "#0099ff",
  "#6633ff",
  "#ff33cc",
  "#ffffff",
  "#000000",
]

export function AnnotationToolbar() {
  const dispatch = useDispatch()
  const { isSharing, error } = useSelector(
    (state: RootState) => state.screenShare,
  )
  const { tool, color, strokeWidth, isAnnotating } = useSelector(
    (state: RootState) => state.annotation,
  )

  const handleToggleShare = () => {
    if (isSharing) {
      dispatch(stopScreenShare())
    } else {
      dispatch(startScreenShare())
    }
  }

  const handleToolChange = (value: string) => {
    if (value) dispatch(setTool(value as DrawingTool))
  }

  const handleClearAll = () => {
    const clearFn = (window as unknown as Record<string, (() => void) | undefined>)
      .__clearAnnotationCanvas
    clearFn?.()
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-card p-2 shadow-sm">
      {/* Screen Share Control */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={isSharing ? "destructive" : "default"}
            size="sm"
            onClick={handleToggleShare}
          >
            {isSharing ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="6" y="6" width="12" height="12" rx="1" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            )}
            {isSharing ? "Stop" : "Share Screen"}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isSharing ? "Stop screen sharing" : "Start screen sharing"}
        </TooltipContent>
      </Tooltip>

      {error && (
        <span className="text-xs text-destructive">{error}</span>
      )}

      {isSharing && (
        <>
          <Separator orientation="vertical" className="h-6" />

          {/* Annotation Mode Toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={isAnnotating ? "default" : "outline"}
                size="sm"
                onClick={() => dispatch(toggleAnnotating())}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  <path d="m15 5 4 4" />
                </svg>
                {isAnnotating ? "Drawing ON" : "Draw"}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Toggle annotation mode (A)</TooltipContent>
          </Tooltip>

          {isAnnotating && (
            <>
              <Separator orientation="vertical" className="h-6" />

              {/* Tool Selection */}
              <ToggleGroup
                type="single"
                value={tool}
                onValueChange={handleToolChange}
                variant="outline"
                size="sm"
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem value="pen" aria-label="Pen tool">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                      </svg>
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>Pen</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem value="highlighter" aria-label="Highlighter tool">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m9 11-6 6v3h9l3-3" />
                        <path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" />
                      </svg>
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>Highlighter</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem value="eraser" aria-label="Eraser tool">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
                        <path d="M22 21H7" />
                        <path d="m5 11 9 9" />
                      </svg>
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>Eraser</TooltipContent>
                </Tooltip>
              </ToggleGroup>

              <Separator orientation="vertical" className="h-6" />

              {/* Color Picker */}
              <Popover>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="icon-sm">
                        <div
                          className="size-3.5 rounded-sm border border-border"
                          style={{ backgroundColor: color }}
                        />
                      </Button>
                    </PopoverTrigger>
                  </TooltipTrigger>
                  <TooltipContent>Stroke color</TooltipContent>
                </Tooltip>
                <PopoverContent className="w-auto">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      Color
                    </span>
                    <div className="grid grid-cols-5 gap-1.5">
                      {PRESET_COLORS.map((c) => (
                        <button
                          key={c}
                          onClick={() => dispatch(setColor(c))}
                          className="size-6 rounded-md border border-border transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-ring"
                          style={{ backgroundColor: c }}
                          aria-label={`Color ${c}`}
                        >
                          {c === color && (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke={c === "#ffffff" || c === "#ffcc00" ? "#000" : "#fff"}
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="mx-auto"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="custom-color"
                        className="text-xs text-muted-foreground"
                      >
                        Custom
                      </label>
                      <input
                        id="custom-color"
                        type="color"
                        value={color}
                        onChange={(e) => dispatch(setColor(e.target.value))}
                        className="h-6 w-8 cursor-pointer rounded border border-border bg-transparent"
                      />
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              {/* Stroke Width */}
              <Popover>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                        </svg>
                        {strokeWidth}px
                      </Button>
                    </PopoverTrigger>
                  </TooltipTrigger>
                  <TooltipContent>Stroke width</TooltipContent>
                </Tooltip>
                <PopoverContent className="w-48">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">
                        Width
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {strokeWidth}px
                      </span>
                    </div>
                    <Slider
                      value={[strokeWidth]}
                      onValueChange={(v) => dispatch(setStrokeWidth(v[0]))}
                      min={1}
                      max={20}
                      step={1}
                    />
                  </div>
                </PopoverContent>
              </Popover>

              <Separator orientation="vertical" className="h-6" />

              {/* Clear All */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" onClick={handleClearAll}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    </svg>
                    Clear
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Clear all annotations</TooltipContent>
              </Tooltip>
            </>
          )}
        </>
      )}
    </div>
  )
}
