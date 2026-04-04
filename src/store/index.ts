import { configureStore } from "@reduxjs/toolkit"
import createSagaMiddleware from "redux-saga"
import screenShareReducer from "./screenShareSlice"
import annotationReducer from "./annotationSlice"
import rootSaga from "./rootSaga"

const sagaMiddleware = createSagaMiddleware()

export const store = configureStore({
  reducer: {
    screenShare: screenShareReducer,
    annotation: annotationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ thunk: false, serializableCheck: false }).concat(
      sagaMiddleware,
    ),
})

sagaMiddleware.run(rootSaga)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
