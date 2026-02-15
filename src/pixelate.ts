import { type Palette, applyPalette } from './palettes'

export function pixelate(
  source: HTMLImageElement,
  resolution: number,
  palette: Palette,
  outputSize: number,
): HTMLCanvasElement {
  // Step 1: draw source scaled down to resolution×resolution
  const small = document.createElement('canvas')
  small.width = resolution
  small.height = resolution
  const sCtx = small.getContext('2d')!
  sCtx.imageSmoothingEnabled = true
  sCtx.drawImage(source, 0, 0, resolution, resolution)

  // Step 2: apply palette
  const imageData = sCtx.getImageData(0, 0, resolution, resolution)
  const d = imageData.data
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b] = applyPalette(d[i], d[i + 1], d[i + 2], palette)
    d[i] = r; d[i + 1] = g; d[i + 2] = b
  }
  sCtx.putImageData(imageData, 0, 0)

  // Step 3: scale back up with nearest-neighbor
  const out = document.createElement('canvas')
  out.width = outputSize
  out.height = outputSize
  const oCtx = out.getContext('2d')!
  oCtx.imageSmoothingEnabled = false
  oCtx.drawImage(small, 0, 0, outputSize, outputSize)

  return out
}
