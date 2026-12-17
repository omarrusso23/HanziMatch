import { useRef, useState } from 'react'

export default function WritingPractice({ onComplete }) {
  const canvasRef = useRef(null)
  const drawingRef = useRef(false)
  const pointerRef = useRef(null)
  const [hasDrawing, setHasDrawing] = useState(false)
  const [typed, setTyped] = useState('')
  const [message, setMessage] = useState('')

  function point(event) {
    const canvas = canvasRef.current
    const bounds = canvas.getBoundingClientRect()
    return {
      x: (event.clientX - bounds.left) * canvas.width / bounds.width,
      y: (event.clientY - bounds.top) * canvas.height / bounds.height,
    }
  }

  function startDrawing(event) {
    if (drawingRef.current || (event.pointerType === 'mouse' && event.button !== 0)) return
    event.preventDefault()
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) {
      setMessage('No se pudo abrir el área de escritura. Puedes escribir con el teclado.')
      return
    }
    canvas.setPointerCapture(event.pointerId)
    drawingRef.current = true
    pointerRef.current = event.pointerId
    const { x, y } = point(event)
    context.strokeStyle = '#f5f2eb'
    context.fillStyle = '#f5f2eb'
    context.lineWidth = 5
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.beginPath()
    context.arc(x, y, 2.5, 0, Math.PI * 2)
    context.fill()
    context.beginPath()
    context.moveTo(x, y)
    setHasDrawing(true)
    setMessage('')
  }

  function draw(event) {
    if (!drawingRef.current || pointerRef.current !== event.pointerId) return
    event.preventDefault()
    const context = canvasRef.current.getContext('2d')
    const { x, y } = point(event)
    context.lineTo(x, y)
    context.stroke()
  }

  function stopDrawing(event) {
    if (pointerRef.current !== event.pointerId) return
    drawingRef.current = false
    pointerRef.current = null
  }

  function clear() {
    const canvas = canvasRef.current
    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
    setHasDrawing(false)
    setTyped('')
    setMessage('')
  }

  function complete() {
    if (!onComplete()) return
    clear()
    setMessage('Práctica registrada. Compara tu escritura con el ejemplo.')
  }

  return (
    <div className="study-practice">
      <p>Escribe los caracteres con el dedo, un lápiz o el ratón, y compáralos con el ejemplo. La aplicación no califica los trazos.</p>
      <canvas
        ref={canvasRef}
        className="writing-canvas"
        width={400}
        height={400}
        aria-label="Área para practicar la escritura"
        onPointerDown={startDrawing}
        onPointerMove={draw}
        onPointerUp={stopDrawing}
        onPointerCancel={stopDrawing}
        onLostPointerCapture={stopDrawing}
      />
      <label className="study-input-label">
        O escribe con el teclado
        <input value={typed} onChange={(event) => { setTyped(event.target.value); setMessage('') }} placeholder="Escribe aquí" />
      </label>
      <div className="study-actions">
        <button className="secondary-button" type="button" onClick={clear}>Borrar</button>
        <button className="primary-button" type="button" disabled={!hasDrawing && !typed.trim()} onClick={complete}>Registrar práctica</button>
      </div>
      {message && <p role="status">{message}</p>}
    </div>
  )
}
