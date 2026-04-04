import { all } from "redux-saga/effects"
import screenShareSaga from "./screenShareSaga"

export default function* rootSaga(): Generator {
  yield all([screenShareSaga()])
}
