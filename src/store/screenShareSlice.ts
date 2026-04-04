import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface ScreenShareState {
  isSharing: boolean
  error: string | null
}

const initialState: ScreenShareState = {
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
    startScreenShareSuccess(state) {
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
