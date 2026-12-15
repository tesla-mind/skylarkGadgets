import { useRef, useState } from 'react'

export function useTilt() {
  const ref = useRef(null)
  const [style, setStyle] = useState({})
  const onMouseMove = (event) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    setStyle({ transform: `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)` })
  }
  const reset = () => setStyle({ transform: 'rotateY(0deg) rotateX(0deg)' })
  return { ref, style, onMouseMove, reset }
}
