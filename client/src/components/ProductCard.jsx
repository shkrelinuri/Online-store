import { useState } from 'react'
import { Link } from 'react-router-dom'
import { inStock, money } from '../../../shared/shop.js'
import { useShop } from '../shop-context.jsx'
import { Garment } from './Garment.jsx'

const PLATES = ['lilac', 'butter', 'sky', 'blush', 'sage']
/** Every piece keeps its own background, also when the list is sorted. */
export const plateOf = (slug) => `plate ${PLATES[[...slug].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % PLATES.length]}`

export function Heart({ slug, name }) {
  const { saved, toggleSaved } = useShop()
  const on = saved.includes(slug)
  return (
    <button type="button" className="heart" aria-pressed={on} aria-label={on ? `Remove ${name} from saved` : `Save ${name}`} onClick={() => toggleSaved(slug)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4S3.4 15.3 3.4 9.2A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.6 2.6c0 6.1-8.6 11.2-8.6 11.2Z" /></svg>
    </button>
  )
}

export function ProductCard({ product }) {
  const [color, setColor] = useState(product.colors[0])
  const left = inStock(product)
  const address = `/shop/${product.slug}?color=${encodeURIComponent(color.name)}`
  return (
    <li className="card">
      <Link to={address} className={plateOf(product.slug)} tabIndex={-1} aria-hidden="true"><Garment shape={product.garment} color={color.hex} /></Link>
      <Heart slug={product.slug} name={product.name} />
      <div className="card-text">
        <h3><Link to={address}>{product.name}</Link></h3>
        <p>{money(product.price)}</p>
      </div>
      <div className="card-foot">
        <Dots colors={product.colors} value={color.name} onChange={setColor} name={product.name} />
        {left === 0 ? <span>Sold out</span> : left < 10 && <span>Only {left} left</span>}
      </div>
    </li>
  )
}

export function Dots({ colors, value, onChange, name, large }) {
  return (
    <div className={large ? 'dots large' : 'dots'} role="group" aria-label={`Colour of ${name}`}>
      {colors.map((color) => <button key={color.name} type="button" aria-pressed={color.name === value} aria-label={color.name} title={color.name} style={{ '--dot': color.hex }} onClick={() => onChange(color)} />)}
    </div>
  )
}
