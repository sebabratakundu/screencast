import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@/components/ui/button"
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
import { Tick01Icon } from "@hugeicons/core-free-icons"
import { useDispatch, useSelector } from "react-redux"
import type { RootState } from "@/store"
import { setColor } from "@/store/annotationSlice"
import { memo } from "react"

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

export const ColourPicker = memo(() => {
  const dispatch = useDispatch()

  const color = useSelector((state: RootState) => state.annotation.color)

  return (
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
                className="size-6 rounded-md border border-border transition-transform hover:scale-110 focus:ring-2 focus:ring-ring focus:outline-none"
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              >
                {c === color && (
                  <HugeiconsIcon
                    icon={Tick01Icon}
                    size={14}
                    color={c === "#ffffff" || c === "#ffcc00" ? "#000" : "#fff"}
                    strokeWidth={3}
                    className="mx-auto"
                  />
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
  )
})
