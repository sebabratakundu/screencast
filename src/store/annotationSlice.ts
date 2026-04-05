import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export const TOOL = {
  PEN: "pen",
  HIGHLIGHTER: "highlighter",
  ERASER: "eraser",
} as const

export type DrawingTool = (typeof TOOL)[keyof typeof TOOL]

export interface AnnotationState {
  tool: DrawingTool
  color: string
  strokeWidth: number
  isAnnotating: boolean
}

const initialState: AnnotationState = {
  tool: TOOL.PEN,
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
    clearAnnotations() {
      // Handled by annotationSaga — no state change needed
    },
  },
})

export const {
  setTool,
  setColor,
  setStrokeWidth,
  toggleAnnotating,
  setAnnotating,
  clearAnnotations,
} = annotationSlice.actions

export default annotationSlice.reducer
