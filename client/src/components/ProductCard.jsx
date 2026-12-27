import { Link } from 'react-router-dom'
import { inStock, money } from '../../../shared/shop.js'
import { useShop } from '../shop-context.jsx'
import { Picture } from './Picture.jsx'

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
  const left = inStock(product)
  const address = `/shop/${product.slug}`
  return (
    <li className={left ? 'card' : 'card gone'}>
      <Link to={address} className="frame" tabIndex={-1} aria-hidden="true"><Picture item={product} />{(product.label || !left) && <span className="label">{left ? product.label : 'Sold out'}</span>}</Link>
      <Heart slug={product.slug} name={product.name} />
      <div className="card-text">
        <div><h3><Link to={address}>{product.name}</Link></h3><p>{left === 0 ? 'Currently unavailable' : left < 10 ? `Only ${left} left` : `${left} available`}</p></div>
        <strong>{money(product.price)}</strong>
      </div>
    </li>
  )
}
