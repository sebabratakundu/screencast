import { all } from "redux-saga/effects"
import screenShareSaga from "./screenShareSaga"
import annotationSaga from "./annotationSaga"

export default function* rootSaga(): Generator {
  yield all([screenShareSaga(), annotationSaga()])
}
