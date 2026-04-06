import {
  call,
  put,
  take,
  takeLatest,
  fork,
  cancel,
  select,
} from "redux-saga/effects"
import type { Task } from "redux-saga"
import {
  startScreenShare,
  startScreenShareSuccess,
  startScreenShareFailure,
  stopScreenShare,
  streamEnded,
} from "./screenShareSlice"
import { setAnnotating } from "./annotationSlice"

function* watchStreamEnd(): Generator {
  const currentStream = yield select((state) => state.screenShare.stream)
  if (!currentStream) return

  const track = currentStream.getVideoTracks()[0]
  if (!track) return

  yield new Promise<void>((resolve) => {
    track.addEventListener("ended", () => resolve(), { once: true })
  })

  yield put(streamEnded())
  yield put(setAnnotating(false))
}

function* handleStartScreenShare(): Generator {
  try {
    const stream: MediaStream = (yield call(() =>
      navigator.mediaDevices.getDisplayMedia({ video: true, audio: false })
    )) as MediaStream

    yield put(startScreenShareSuccess(stream))

    const watchTask: Task = (yield fork(watchStreamEnd)) as Task

    yield take(stopScreenShare.type)

    yield cancel(watchTask)

    stream.getTracks().forEach((t) => t.stop())
    yield put(streamEnded())
    yield put(setAnnotating(false))
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to start screen sharing"
    yield put(startScreenShareFailure(message))
  }
}

export default function* screenShareSaga(): Generator {
  yield takeLatest(startScreenShare.type, handleStartScreenShare)
}
