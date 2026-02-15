import { useState, useRef, useEffect, useCallback } from 'react'
import { PALETTES } from './palettes'
import { pixelate } from './pixelate'
import './App.css'

const RESOLUTIONS = [8, 16, 32, 64]
const OUTPUT_SIZE = 512

export default function App() {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [resolution, setResolution] = useState(32)
  const [paletteId, setPaletteId] = useState<string>('full')
  const [dragging, setDragging] = useState(false)
  const [showOriginal, setShowOriginal] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const palette = PALETTES.find(p => p.id === paletteId) || PALETTES[0]

  const processImage = useCallback(() => {
    if (!image || !canvasRef.current) return
    const result = pixelate(image, resolution, palette, OUTPUT_SIZE)
    const ctx = canvasRef.current.getContext('2d')!
    canvasRef.current.width = OUTPUT_SIZE
    canvasRef.current.height = OUTPUT_SIZE
    ctx.clearRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE)
    ctx.drawImage(result, 0, 0)
  }, [image, resolution, palette])

  useEffect(() => { processImage() }, [processImage])

  function loadFile(file: File) {
    if (!file.type.startsWith('image/')) return
    const img = new Image()
    img.onload = () => setImage(img)
    img.src = URL.createObjectURL(file)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setDragging(false)
    if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0])
  }

  function download() {
    if (!canvasRef.current) return
    const a = document.createElement('a')
    a.download = `pixel-art-${resolution}x${resolution}.png`
    a.href = canvasRef.current.toDataURL('image/png')
    a.click()
  }

  async function share() {
    if (!canvasRef.current) return
    try {
      const blob = await new Promise<Blob>((res) =>
        canvasRef.current!.toBlob(b => res(b!), 'image/png')
      )
      if (navigator.share) {
        await navigator.share({
          title: 'Pixel Art Yourself',
          text: 'Check out my pixel art!',
          files: [new File([blob], 'pixel-art.png', { type: 'image/png' })],
        })
      } else {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ])
        alert('Copied to clipboard!')
      }
    } catch { /* user cancelled */ }
  }

  return (
    <div className="app">
      <header>
        <h1>
          <span className="accent-green">PIXEL</span>{' '}
          <span className="accent-pink">ART</span>{' '}
          <span className="accent-cyan">YOURSELF</span>
        </h1>
        <p className="subtitle">Upload a photo → get pixel art</p>
      </header>

      {!image ? (
        <div
          className={`dropzone ${dragging ? 'dragging' : ''}`}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
        >
          <div className="dropzone-icon">📸</div>
          <p>Drop a photo here</p>
          <p className="small">or click to browse</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={e => e.target.files?.[0] && loadFile(e.target.files[0])}
          />
        </div>
      ) : (
        <div className="workspace">
          <div className="preview-area">
            <div
              className="canvas-wrapper"
              onMouseDown={() => setShowOriginal(true)}
              onMouseUp={() => setShowOriginal(false)}
              onMouseLeave={() => setShowOriginal(false)}
              onTouchStart={() => setShowOriginal(true)}
              onTouchEnd={() => setShowOriginal(false)}
            >
              <canvas
                ref={canvasRef}
                className="pixel-canvas"
                style={{ display: showOriginal ? 'none' : 'block' }}
              />
              {showOriginal && (
                <img
                  src={image.src}
                  alt="Original"
                  className="original-preview"
                />
              )}
              <div className="hold-hint">Hold to see original</div>
            </div>
          </div>

          <div className="controls">
            <div className="control-group">
              <label>Resolution: {resolution}×{resolution}</label>
              <div className="res-buttons">
                {RESOLUTIONS.map(r => (
                  <button
                    key={r}
                    className={`res-btn ${r === resolution ? 'active' : ''}`}
                    onClick={() => setResolution(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label>Palette</label>
              <div className="palette-buttons">
                {PALETTES.map(p => (
                  <button
                    key={p.id}
                    className={`palette-btn ${p.id === paletteId ? 'active' : ''}`}
                    onClick={() => setPaletteId(p.id)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="actions">
              <button className="action-btn download" onClick={download}>
                ⬇ Download
              </button>
              <button className="action-btn share" onClick={share}>
                📤 Share
              </button>
              <button
                className="action-btn new"
                onClick={() => setImage(null)}
              >
                🔄 New Photo
              </button>
            </div>
          </div>
        </div>
      )}

      <footer>
        <p>All processing happens in your browser. No uploads. No servers.</p>
      </footer>
    </div>
  )
}
