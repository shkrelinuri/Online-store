import { CATALOG } from '../../shared/catalog.js'

// Unsplash cuts and zooms a photo by its address, so one photo also gives the close-ups.
const UNSPLASH = 'https://images.unsplash.com/'

/** Copies of the shop's own photos, in `public/photos`. */
export const own = (name) => `${import.meta.env.BASE_URL}photos/${name}.webp`
const COPIES = new Map(CATALOG.map(({ image, slug }) => [image, own(slug)]))
export const copyOf = (image) => COPIES.get(image)

/** The photo itself and two details of it. A photo from another place has no close-ups. */
export function views(image) {
  if (!image?.startsWith(UNSPLASH)) return image ? [image] : []
  const address = new URL(image)
  const get = (name, other) => Number(address.searchParams.get(name) ?? other)
  const [x, y, zoom] = [get('fp-x', 0.5), get('fp-y', 0.56), get('fp-z', 1)]
  const near = (by, down) => {
    const next = new URL(image)
    for (const [name, value] of Object.entries({ crop: 'focalpoint', 'fp-x': x, 'fp-y': Math.min(0.95, y + down).toFixed(2), 'fp-z': (zoom * by).toFixed(2) })) next.searchParams.set(name, value)
    return next.href
  }
  return [image, near(1.6, 0), near(2.6, 0.06 / zoom)]
}
export const large = (image) => image.replace('w=900', 'w=1600')

const FAMILIES = { White: '#f4f3ee', Beige: '#cdb994', Brown: '#7a4a2b', Red: '#b3262e', Green: '#5a7350', Blue: '#4a6f9c', Grey: '#7b7f86', Black: '#23252b' }
export const TONES = Object.entries(FAMILIES)
/** The colour family of a hex value, so "Moss" and "Olive" are both found under Green. */
export function tone(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)]
  const light = (max + min) / 2
  const gap = max - min
  if (light < 0.2) return 'Black'
  if (light > 0.85) return 'White'
  if (gap < 0.07) return 'Grey'
  const hue = ((max === r ? (g - b) / gap + 6 : max === g ? (b - r) / gap + 2 : (r - g) / gap + 4) * 60) % 360
  if (hue < 14 || hue > 335) return 'Red'
  if (hue < 70) return light > 0.55 ? 'Beige' : 'Brown'
  return hue < 170 ? 'Green' : gap < 0.12 ? 'Grey' : 'Blue'
}
