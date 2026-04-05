# Screen Share Annotation Tool

A single-user, frontend-only screen sharing application with real-time canvas annotation overlay. Share your screen and draw over it using pen, highlighter, and eraser tools.

## Setup Instructions

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Type check
pnpm typecheck

# Build for production
pnpm build
```

## Tech Stack

- **React 19** + **TypeScript** — UI framework
- **Redux Toolkit** + **Redux-Saga** — State management and async flows
- **Vite** — Build tool and dev server
- **Tailwind CSS 4** + **shadcn/ui** — Styling and UI components
- **Canvas API** — Annotation rendering
- **MediaDevices API** — Screen capture via `getDisplayMedia()`

## Canvas Layering & Scaling Approach

The annotation system uses a **two-layer architecture**:

1. **Video layer** — A `<video>` element displays the screen share stream with `object-fit: contain`, ensuring the video maintains its aspect ratio within the container.

2. **Canvas overlay** — A `<canvas>` is absolutely positioned on top of the video. Its dimensions are calculated to exactly match the _displayed_ video area (not the container), accounting for letterboxing/pillarboxing from aspect ratio differences.

### Scaling on Resize

- A `ResizeObserver` watches the container element for size changes.
- A **backing canvas** (offscreen, fixed at video resolution) is the source of truth for all drawn strokes. Every stroke is rendered to both the backing canvas and the visible canvas simultaneously.
- On resize, the visible canvas is resized to match the new displayed video dimensions, then repainted from the backing canvas (scaled to fit).
- Drawing coordinates are transformed from screen space to backing-canvas space using `(clientPos - canvasRect) / displaySize * backingResolution`, ensuring annotations remain aligned regardless of CSS scaling.

### Drawing Modes

| Tool        | Composite Operation | Appearance                   |
| ----------- | ------------------- | ---------------------------- |
| Pen         | `source-over`       | Solid stroke                 |
| Highlighter | `source-over`       | Semi-transparent (0.3 alpha) |
| Eraser      | `destination-out`   | Removes drawn content        |

## Key Architectural Decisions

1. **Redux for all UI state** — Screen sharing status, selected tool, color, stroke width, and annotation mode are all managed in Redux slices. This provides a single source of truth and makes the toolbar and canvas always in sync.

2. **Redux-Saga for async media flows** — Screen share start/stop and permission handling are managed by sagas. The saga forks a watcher for the stream's `ended` event (when user clicks "Stop sharing" in the browser UI), ensuring cleanup happens automatically.

3. **Stream stored outside Redux** — The `MediaStream` object is kept in a module-level variable (`screenShareSaga.ts`) rather than in the Redux store, since it's non-serializable. Components access it via an exported `getStream()` function.

4. **Pointer events for cross-device input** — All drawing uses `PointerEvent` listeners with `setPointerCapture`, which unifies mouse, touch, and pen input into a single code path.

5. **Keyboard shortcut** — Press `A` to toggle annotation mode (only active during screen sharing). Press `D` to toggle dark/light mode.

## Project Structure

```
src/
├── store/
│   ├── index.ts              — Redux store with saga middleware
│   ├── rootSaga.ts           — Root saga
│   ├── screenShareSlice.ts   — Screen share state (isSharing, error)
│   ├── screenShareSaga.ts    — Async screen share logic + stream holder
│   ├── annotationSlice.ts    — Tool, color, width, annotation mode
│   └── annotationSaga.ts     — Bridges Redux actions to canvas (clear)
├── components/
│   ├── ScreenShareView.tsx   — Video + canvas container
│   ├── AnnotationCanvas.tsx  — Canvas overlay with resize handling
│   ├── AnnotationToolbar.tsx — Tool controls (shadcn/ui)
│   ├── theme-provider.tsx    — Dark/light mode
│   └── ui/                   — shadcn/ui primitives
├── hooks/
│   └── useCanvasDrawing.ts   — Dual-canvas drawing logic (pen, highlighter, eraser)
├── App.tsx                   — Main layout + keyboard shortcuts
└── main.tsx                  — Entry point with providers
```
