import { useState } from 'react'
import { copyOf } from '../photos.js'

/** A photo that tries the next address when one does not load. */
export function Photo({ from, srcSet, empty = null, ...rest }) {
  const [failed, setFailed] = useState([])
  const src = from.find((address) => address && !failed.includes(address))
  if (!src) return empty
  return <img {...rest} src={src} srcSet={failed.length ? undefined : srcSet} onError={() => setFailed([...failed, src])} />
}

/** The photo of a piece. The first products have a copy in the shop itself, so they don't depend on another site. */
export function Picture({ item, spare, alt = '', eager }) {
  return <Photo className="photo" from={[copyOf(item.image), item.image, copyOf(spare)]} alt={alt} loading={eager ? 'eager' : 'lazy'} empty={<span className="photo empty-photo">No photo</span>} />
}
