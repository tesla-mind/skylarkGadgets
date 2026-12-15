import { useRef, useState } from 'react'

export function useDragTilt() {
  const ref = useRef(null)
  const start = useRef({ x: 0, y: 0 })
  const dragging = useRef(false)
  const [rotation, setRotation] = useState({ x: 0, y: 0 })
  const onPointerDown = (event) => {
    dragging.current = true
    start.current = { x: event.clientX, y: event.clientY }
    ref.current?.setPointerCapture?.(event.pointerId)
  }
  const onPointerMove = (event) => {
    if (!dragging.current) return
    const dx = event.clientX - start.current.x
    const dy = event.clientY - start.current.y
    setRotation({
      x: Math.max(-25, Math.min(25, -dy * 0.35)),
      y: Math.max(-35, Math.min(35, dx * 0.35)),
    })
  }
  const onPointerUp = () => { dragging.current = false }
  const reset = () => setRotation({ x: 0, y: 0 })
  return { ref, rotation, onPointerDown, onPointerMove, onPointerUp, reset }
}
