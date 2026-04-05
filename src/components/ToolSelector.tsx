import { memo } from "react"

import { HugeiconsIcon } from "@hugeicons/react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  EraserIcon,
  HighlighterIcon,
  PenTool01Icon,
} from "@hugeicons/core-free-icons"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "@/store"
import { setTool, TOOL } from "@/store/annotationSlice"
import type { DrawingTool } from "@/store/annotationSlice"

export const ToolSelector = memo(() => {
  const tool = useSelector((state: RootState) => state.annotation.tool)
  const dispatch = useDispatch()

  const handleToolChange = (value: DrawingTool) => {
    if (value) dispatch(setTool(value))
  }

  return (
    <ToggleGroup
      type="single"
      value={tool}
      onValueChange={handleToolChange}
      variant="outline"
      size="sm"
    >
      <ToggleGroupItem value={TOOL.PEN} aria-label="Pen tool">
        <HugeiconsIcon icon={PenTool01Icon} size={14} />
      </ToggleGroupItem>

      <ToggleGroupItem value={TOOL.HIGHLIGHTER} aria-label="Highlighter tool">
        <HugeiconsIcon icon={HighlighterIcon} size={14} />
      </ToggleGroupItem>

      <ToggleGroupItem value={TOOL.ERASER} aria-label="Eraser tool">
        <HugeiconsIcon icon={EraserIcon} size={14} />
      </ToggleGroupItem>
    </ToggleGroup>
  )
})
