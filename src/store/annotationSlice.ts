import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export type DrawingTool = "pen" | "highlighter" | "eraser"

export interface AnnotationState {
  tool: DrawingTool
  color: string
  strokeWidth: number
  isAnnotating: boolean
}

const initialState: AnnotationState = {
  tool: "pen",
  color: "#ff0000",
  strokeWidth: 3,
  isAnnotating: false,
}

const annotationSlice = createSlice({
  name: "annotation",
  initialState,
  reducers: {
    setTool(state, action: PayloadAction<DrawingTool>) {
      state.tool = action.payload
    },
    setColor(state, action: PayloadAction<string>) {
      state.color = action.payload
    },
    setStrokeWidth(state, action: PayloadAction<number>) {
      state.strokeWidth = action.payload
    },
    toggleAnnotating(state) {
      state.isAnnotating = !state.isAnnotating
    },
    setAnnotating(state, action: PayloadAction<boolean>) {
      state.isAnnotating = action.payload
    },
  },
})

export const { setTool, setColor, setStrokeWidth, toggleAnnotating, setAnnotating } =
  annotationSlice.actions

export default annotationSlice.reducer
