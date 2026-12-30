'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Maximize2, Minus, Plus, RotateCcw, X } from 'lucide-react'
import { clamp } from '@/lib/format'

export interface ViewerDoc {
  src: string
  title: string
  subtitle?: string
}

interface DocumentViewerProps {
  doc: ViewerDoc
  onClose: () => void
}

interface Transform {
  scale: number
  x: number
  y: number
}

const MIN_SCALE = 1
const MAX_SCALE = 4.5

export function DocumentViewer({ doc, onClose }: DocumentViewerProps) {
  const [transform, setTransform] = useState<Transform>({ scale: 1, x: 0, y: 0 })
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map())
  const pinchRef = useRef<{ distance: number; scale: number } | null>(null)
  const panRef = useRef<{ originX: number; originY: number; startX: number; startY: number } | null>(null)
  const lastTapRef = useRef(0)

  const setScale = useCallback((next: number, recenterAtFit = true) => {
    setTransform((prev) => {
      const scale = clamp(next, MIN_SCALE, MAX_SCALE)
      if (scale === 1) return { scale: 1, x: 0, y: 0 }
      if (!recenterAtFit) return { ...prev, scale }
      return { ...prev, scale }
    })
  }, [])

  const reset = useCallback(() => setTransform({ scale: 1, x: 0, y: 0 }), [])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        setTransform((prev) => ({ ...prev, scale: clamp(prev.scale + 0.5, MIN_SCALE, MAX_SCALE) }))
      }
      if (event.key === '-') {
        event.preventDefault()
        setTransform((prev) => {
          const scale = clamp(prev.scale - 0.5, MIN_SCALE, MAX_SCALE)
          return scale === 1 ? { scale: 1, x: 0, y: 0 } : { ...prev, scale }
        })
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled])')
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values())
      pinchRef.current = {
        distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
        scale: transform.scale,
      }
      panRef.current = null
    } else if (pointers.current.size === 1) {
      panRef.current = {
        originX: transform.x,
        originY: transform.y,
        startX: event.clientX,
        startY: event.clientY,
      }
      // Double tap toggles between fit and 2.25x zoom.
      if (event.pointerType === 'touch') {
        const now = Date.now()
        if (now - lastTapRef.current < 280) {
          setTransform((prev) =>
            prev.scale === 1
              ? { scale: 2.25, x: 0, y: 0 }
              : { scale: 1, x: 0, y: 0 },
          )
          lastTapRef.current = 0
        } else {
          lastTapRef.current = now
        }
      }
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (pointers.current.size === 2 && pinchRef.current) {
      const [a, b] = Array.from(pointers.current.values())
      const distance = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
      const nextScale = clamp((pinchRef.current.scale * distance) / pinchRef.current.distance, MIN_SCALE, MAX_SCALE)
      setTransform((prev) => {
        const scale = nextScale
        return scale === 1 ? { scale: 1, x: 0, y: 0 } : { ...prev, scale }
      })
      return
    }

    if (pointers.current.size === 1 && panRef.current) {
      const pan = panRef.current
      if (transform.scale <= 1) return
      const nextX = pan.originX + (event.clientX - pan.startX)
      const nextY = pan.originY + (event.clientY - pan.startY)
      setTransform((prev) => ({ ...prev, x: nextX, y: nextY }))
    }
  }

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId)
    if (pointers.current.size < 2) pinchRef.current = null
    if (pointers.current.size === 1) {
      const [remaining] = Array.from(pointers.current.values())
      setTransform((prev) => {
        panRef.current = {
          originX: prev.x,
          originY: prev.y,
          startX: remaining.x,
          startY: remaining.y,
        }
        return prev
      })
    } else {
      panRef.current = null
    }
  }

  const zoomPercent = Math.round(transform.scale * 100)

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Original document: ${doc.title}`}
      className="fixed inset-0 z-[120] flex flex-col bg-primary text-primary-foreground"
    >
      <div className="flex items-center justify-between gap-3 border-b border-primary-foreground/15 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="text-[18px] font-bold text-primary-foreground">
            Original document
          </p>
          <h2 className="font-display text-[20px] leading-tight font-bold text-primary-foreground">{doc.title}</h2>
          {doc.subtitle ? (
            <p className="text-[18px] text-primary-foreground">{doc.subtitle}</p>
          ) : null}
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="grid size-12 flex-none place-items-center rounded-full bg-primary-foreground/10 text-primary-foreground transition hover:bg-primary-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground"
          aria-label="Close original document"
        >
          <X className="size-6" aria-hidden="true" />
        </button>
      </div>

      <div
        className="relative flex-1 overflow-hidden touch-none select-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onDoubleClick={() =>
          setTransform((prev) =>
            prev.scale === 1 ? { scale: 2.25, x: 0, y: 0 } : { scale: 1, x: 0, y: 0 },
          )
        }
      >
        <div className="flex h-full w-full items-center justify-center p-3 sm:p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={doc.src}
            alt={`${doc.title} — original document`}
            draggable={false}
            className="max-h-full max-w-full rounded-lg object-contain shadow-[0_24px_80px_rgba(0,0,0,0.45)] transition-transform duration-100 ease-out"
            style={{
              transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
              cursor: transform.scale > 1 ? 'grab' : 'default',
            }}
          />
        </div>
      </div>

      <div className="border-t border-primary-foreground/15 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-6">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <p className="hidden text-[18px] text-primary-foreground sm:block">
            Pinch, double-tap or use the buttons to zoom.
          </p>
          <div className="flex w-full items-center justify-between gap-2 sm:w-auto">
            <button
              type="button"
              onClick={() => setScale(transform.scale - 0.5)}
              disabled={transform.scale <= MIN_SCALE}
              className="grid size-12 place-items-center rounded-full bg-primary-foreground/10 transition hover:bg-primary-foreground/20 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground"
              aria-label="Zoom out"
            >
              <Minus className="size-6" aria-hidden="true" />
            </button>
            <output
              className="min-w-[4.5rem] text-center font-display text-[18px] font-bold tabular-nums"
              aria-live="polite"
              aria-label="Current zoom"
            >
              {zoomPercent}%
            </output>
            <button
              type="button"
              onClick={() => setScale(transform.scale + 0.5, false)}
              disabled={transform.scale >= MAX_SCALE}
              className="grid size-12 place-items-center rounded-full bg-primary-foreground/10 transition hover:bg-primary-foreground/20 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground"
              aria-label="Zoom in"
            >
              <Plus className="size-6" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={reset}
              disabled={transform.scale === 1}
              className="ml-1 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary-foreground/10 px-5 text-[18px] font-semibold transition hover:bg-primary-foreground/20 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground"
            >
              <RotateCcw className="size-5" aria-hidden="true" />
              Fit
            </button>
          </div>
        </div>
        <p className="mt-2 flex items-center justify-center gap-1.5 text-[18px] text-primary-foreground sm:hidden">
          <Maximize2 className="size-4" aria-hidden="true" />
          Pinch or use + / − to zoom
        </p>
      </div>
    </div>
  )
}
