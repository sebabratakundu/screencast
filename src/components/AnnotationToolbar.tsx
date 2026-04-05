import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "@/store"
import { toggleAnnotating } from "@/store/annotationSlice"
import { startScreenShare, stopScreenShare } from "@/store/screenShareSlice"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  StopIcon,
  ComputerScreenShareIcon,
  PencilEdit01Icon,
  Delete01Icon,
} from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ToolSelector } from "./ToolSelector"
import { ColourPicker } from "./ColourPicker"
import { StrokeWidthSelector } from "./StrokeWidthSelector"

export function AnnotationToolbar() {
  const dispatch = useDispatch()
  const { isSharing, error } = useSelector(
    (state: RootState) => state.screenShare
  )
  const isAnnotating = useSelector(
    (state: RootState) => state.annotation.isAnnotating
  )

  const handleToggleShare = () => {
    if (isSharing) {
      dispatch(stopScreenShare())
    } else {
      dispatch(startScreenShare())
    }
  }

  const handleClearAll = () => {
    const clearFn = (
      window as unknown as Record<string, (() => void) | undefined>
    ).__clearAnnotationCanvas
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
            <HugeiconsIcon
              icon={isSharing ? StopIcon : ComputerScreenShareIcon}
              size={14}
            />
            {isSharing ? "Stop" : "Share Screen"}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isSharing ? "Stop screen sharing" : "Start screen sharing"}
        </TooltipContent>
      </Tooltip>

      {error && <span className="text-xs text-destructive">{error}</span>}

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
                <HugeiconsIcon icon={PencilEdit01Icon} size={14} />
                {isAnnotating ? "Drawing ON" : "Draw"}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Toggle annotation mode (A)</TooltipContent>
          </Tooltip>

          {isAnnotating && (
            <>
              <Separator orientation="vertical" className="h-6" />

              {/* Tool Selection */}
              <ToolSelector />

              <Separator orientation="vertical" className="h-6" />

              {/* Color Picker */}
              <ColourPicker />

              {/* Stroke Width */}
              <StrokeWidthSelector />

              <Separator orientation="vertical" className="h-6" />

              {/* Clear All */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" onClick={handleClearAll}>
                    <HugeiconsIcon icon={Delete01Icon} size={14} />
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
