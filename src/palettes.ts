export type PaletteId = 'full' | 'gameboy' | 'nes' | 'grayscale' | 'sepia'

export interface Palette {
  id: PaletteId
  name: string
  colors?: [number, number, number][]
  transform?: (r: number, g: number, b: number) => [number, number, number]
}

const GAMEBOY_COLORS: [number, number, number][] = [
  [15, 56, 15],
  [48, 98, 48],
  [139, 172, 15],
  [155, 188, 15],
]

// Classic NES palette (54 colors, simplified)
const NES_COLORS: [number, number, number][] = [
  [0,0,0],[124,124,124],[188,188,188],[252,252,252],
  [252,0,0],[188,0,0],[124,0,0],[168,0,32],
  [252,120,88],[228,92,16],[136,20,0],[248,56,0],
  [252,160,68],[252,152,56],[196,120,0],[172,124,0],
  [248,184,0],[252,188,60],[252,216,168],[248,216,120],
  [0,120,0],[0,168,0],[76,220,72],[184,248,24],
  [0,64,0],[0,88,0],[0,148,0],[0,168,68],
  [0,88,136],[0,120,188],[60,188,252],[104,136,252],
  [0,0,188],[0,0,252],[68,40,188],[148,120,248],
  [104,68,252],[152,120,248],[184,148,252],[216,184,248],
  [248,120,248],[248,88,152],[216,0,204],[152,0,136],
  [0,148,136],[0,184,148],[88,216,84],[0,252,252],
  [120,120,120],[168,168,168],[208,208,208],[252,224,168],
  [232,208,124],[160,160,160],
]

function nearestColor(r: number, g: number, b: number, palette: [number, number, number][]): [number, number, number] {
  let best = palette[0]
  let bestDist = Infinity
  for (const c of palette) {
    const dr = r - c[0], dg = g - c[1], db = b - c[2]
    const d = dr * dr + dg * dg + db * db
    if (d < bestDist) { bestDist = d; best = c }
  }
  return best
}

export const PALETTES: Palette[] = [
  { id: 'full', name: 'Full Color' },
  {
    id: 'gameboy',
    name: 'Game Boy',
    colors: GAMEBOY_COLORS,
  },
  {
    id: 'nes',
    name: 'NES',
    colors: NES_COLORS,
  },
  {
    id: 'grayscale',
    name: 'Grayscale',
    transform: (r, g, b) => {
      const v = Math.round(0.299 * r + 0.587 * g + 0.114 * b)
      return [v, v, v]
    },
  },
  {
    id: 'sepia',
    name: 'Sepia',
    transform: (r, g, b) => {
      const v = 0.299 * r + 0.587 * g + 0.114 * b
      return [
        Math.min(255, Math.round(v + 40)),
        Math.min(255, Math.round(v + 20)),
        Math.round(v),
      ]
    },
  },
]

export function applyPalette(r: number, g: number, b: number, palette: Palette): [number, number, number] {
  if (palette.transform) return palette.transform(r, g, b)
  if (palette.colors) return nearestColor(r, g, b, palette.colors)
  return [r, g, b]
}
