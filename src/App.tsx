import { useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState } from "@/store"
import { toggleAnnotating } from "@/store/annotationSlice"
import { ScreenShareView } from "@/components/ScreenShareView"
import { AnnotationToolbar } from "@/components/AnnotationToolbar"

export function App() {
  const dispatch = useDispatch()
  const isSharing = useSelector((state: RootState) => state.screenShare.isSharing)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "a" &&
        isSharing &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        dispatch(toggleAnnotating())
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [dispatch, isSharing])

  return (
    <div className="flex h-svh flex-col gap-3 bg-background p-3">
      <AnnotationToolbar />
      <ScreenShareView />
    </div>
  )
}

export default App
