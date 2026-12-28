import { useState } from 'react'
import { Garment } from './Garment.jsx'

/** The photo of a piece. Without one, or when it does not load, the drawing in the chosen colour takes its place. */
export function Picture({ item, color, alt = '', eager }) {
  const [broken, setBroken] = useState('')
  if (item.image && broken !== item.image) return <img className="photo" src={item.image} alt={alt} loading={eager ? 'eager' : 'lazy'} onError={() => setBroken(item.image)} />
  return item.garment && item.garment !== 'none' ? <span className="photo drawing"><Garment shape={item.garment} color={color ?? item.hex ?? item.colors?.[0].hex ?? '#999999'} title={alt || undefined} /></span> : <span className="photo drawing" style={{ background: color ?? item.hex ?? item.colors?.[0].hex }} />
}
