import { call, put, take, takeLatest, fork, cancel } from "redux-saga/effects"
import type { Task } from "redux-saga"
import {
  startScreenShare,
  startScreenShareSuccess,
  startScreenShareFailure,
  stopScreenShare,
  streamEnded,
} from "./screenShareSlice"
import { setAnnotating } from "./annotationSlice"

let currentStream: MediaStream | null = null

export function getStream(): MediaStream | null {
  return currentStream
}

function* watchStreamEnd(): Generator {
  if (!currentStream) return

  const track = currentStream.getVideoTracks()[0]
  if (!track) return

  yield new Promise<void>((resolve) => {
    track.addEventListener("ended", () => resolve(), { once: true })
  })

  currentStream = null
  yield put(streamEnded())
  yield put(setAnnotating(false))
}

function* handleStartScreenShare(): Generator {
  try {
    const stream: MediaStream = (yield call(() =>
      navigator.mediaDevices.getDisplayMedia({ video: true, audio: false }),
    )) as MediaStream

    currentStream = stream
    yield put(startScreenShareSuccess())

    const watchTask: Task = (yield fork(watchStreamEnd)) as Task

    yield take(stopScreenShare.type)

    yield cancel(watchTask)

    stream.getTracks().forEach((t) => t.stop())
    currentStream = null
    yield put(setAnnotating(false))
  } catch (err) {
    currentStream = null
    const message =
      err instanceof Error ? err.message : "Failed to start screen sharing"
    yield put(startScreenShareFailure(message))
  }
}

export default function* screenShareSaga(): Generator {
  yield takeLatest(startScreenShare.type, handleStartScreenShare)
}
