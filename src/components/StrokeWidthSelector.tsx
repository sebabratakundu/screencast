import { memo } from "react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import { PaintBrush01Icon } from "@hugeicons/core-free-icons"
import { Slider } from "@/components/ui/slider"
import { useDispatch, useSelector } from "react-redux"
import type { RootState } from "@/store"
import { setStrokeWidth } from "@/store/annotationSlice"

export const StrokeWidthSelector = memo(() => {
  const dispatch = useDispatch()

  const strokeWidth = useSelector(
    (state: RootState) => state.annotation.strokeWidth
  )

  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm">
              <HugeiconsIcon icon={PaintBrush01Icon} size={14} />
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
  )
})
