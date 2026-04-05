import { takeLatest, call } from "redux-saga/effects"
import { clearAnnotations } from "./annotationSlice"

let clearCanvasFn: (() => void) | null = null

export function registerClearCanvas(fn: () => void) {
  clearCanvasFn = fn
}

export function unregisterClearCanvas() {
  clearCanvasFn = null
}

function* handleClearAnnotations(): Generator {
  yield call(() => clearCanvasFn?.())
}

export default function* annotationSaga(): Generator {
  yield takeLatest(clearAnnotations.type, handleClearAnnotations)
}
