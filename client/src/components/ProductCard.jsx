import { Link } from 'react-router-dom'
import { inStock } from '../../../shared/shop.js'
import { views } from '../photos.js'
import { useShop } from '../shop-context.jsx'
import { Photo, Picture } from './Picture.jsx'
import { Price, percent } from './Price.jsx'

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
  const { setQuick } = useShop()
  const left = inStock(product)
  const address = `/shop/${product.slug}`
  const detail = views(product.image)[1]
  return (
    <li className={left ? 'card' : 'card gone'}>
      <div className="card-picture">
        <Link to={address} className="frame" tabIndex={-1} aria-hidden="true">
          <Picture item={product} />
          {detail && <Photo className="photo detail" from={[detail]} alt="" loading="lazy" />}
          {(product.was || product.label || !left) && <span className={product.was && left ? 'label sale' : 'label'}>{!left ? 'Sold out' : percent(product) || product.label}</span>}
        </Link>
        <Heart slug={product.slug} name={product.name} />
        <button type="button" className="quick-button" aria-label={`Quick view of ${product.name}`} onClick={() => setQuick(product)}>Quick view</button>
      </div>
      <div className="card-text">
        <div><h3><Link to={address}>{product.name}</Link></h3><p>{left === 0 ? 'Currently unavailable' : left < 10 ? `Only ${left} left` : <span className="swatches" aria-label={product.colors.map(({ name }) => name).join(', ')} role="img">{product.colors.map(({ name, hex }) => <i key={name} style={{ background: hex }} />)}</span>}</p></div>
        <Price product={product} />
      </div>
    </li>
  )
}
