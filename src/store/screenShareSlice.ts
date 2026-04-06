import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface ScreenShareState {
  stream: MediaStream | null
  isSharing: boolean
  error: string | null
}

const initialState: ScreenShareState = {
  stream: null,
  isSharing: false,
  error: null,
}

const screenShareSlice = createSlice({
  name: "screenShare",
  initialState,
  reducers: {
    startScreenShare(state) {
      state.error = null
    },
    startScreenShareSuccess(state, action: PayloadAction<MediaStream>) {
      state.stream = action.payload
      state.isSharing = true
      state.error = null
    },
    startScreenShareFailure(state, action: PayloadAction<string>) {
      state.isSharing = false
      state.error = action.payload
    },
    stopScreenShare(state) {
      state.isSharing = false
      state.error = null
    },
    streamEnded(state) {
      state.stream = null
      state.isSharing = false
    },
  },
})

export const {
  startScreenShare,
  startScreenShareSuccess,
  startScreenShareFailure,
  stopScreenShare,
  streamEnded,
} = screenShareSlice.actions

export default screenShareSlice.reducer
