import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useShop } from '../shop-context.jsx'
import { Photo, Picture } from './Picture.jsx'
import { own } from '../photos.js'
import { Price } from './Price.jsx'

const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`
/** `x` and `y` say where a piece is in the whole photo, in percent. */
export const LOOKS = [
  { name: 'On the lake', copy: 'look-lake', text: 'One strong colour, and nothing to compete with it.', image: photo('1749603947065-4b3d3a336c97'), shape: '2 / 3', alt: 'A woman in a red cardigan and sunglasses on a boat', spots: [['crew-cardigan', 50, 67], ['browline-sunglasses', 52, 33]] },
  { name: 'Blue sky', copy: 'look-sky', text: 'Denim on top, tailoring below.', image: photo('1615943168243-5b2503679e47'), shape: '4 / 5', alt: 'A man in a lined denim jacket and sunglasses', spots: [['denim-jacket', 64, 52], ['browline-sunglasses', 35.5, 28], ['tailored-trouser', 50, 90]] },
  { name: 'White room', copy: 'look-room', text: 'Two soft pieces for a day without plans.', image: photo('1639818023520-ab4c21c5892b'), shape: '5 / 7', alt: 'A woman in a white top and a linen wrap skirt', spots: [['wrap-skirt', 46, 59], ['jersey-tank', 49, 37]] },
  { name: 'After lunch', copy: 'look-lunch', text: 'Linen that is allowed to crease.', image: photo('1627686011747-74adda3d2343'), shape: '2 / 3', alt: 'A man in a linen shirt and dark trousers', spots: [['linen-shirt', 58, 55], ['tailored-trouser', 53, 90]] },
]

export function Look({ look }) {
  const { products } = useShop()
  const [open, setOpen] = useState('')
  const pieces = look.spots.map(([slug, x, y]) => ({ x, y, product: products?.find((item) => item.slug === slug && item.active) })).filter(({ product }) => product)
  const shown = pieces.find(({ product }) => product.slug === open)?.product
  return (
    <div className="look" style={{ aspectRatio: look.shape }}>
      <Photo from={[look.image, own(look.copy)]} alt={look.alt} loading="lazy" />
      {pieces.map(({ product, x, y }) => <button key={product.slug} type="button" className="spot" style={{ left: `${x}%`, top: `${y}%` }} aria-expanded={open === product.slug} aria-label={`Show ${product.name}`} onClick={() => setOpen(open === product.slug ? '' : product.slug)} />)}
      {shown && <Link className="spot-card" to={`/shop/${shown.slug}`}><span className="frame"><Picture item={shown} /></span><span><b>{shown.name}</b><Price product={shown} /></span></Link>}
    </div>
  )
}
