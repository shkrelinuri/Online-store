import { useSearchParams } from 'react-router-dom'
import { CATEGORIES } from '../../../shared/catalog.js'
import { ProductCard } from '../components/ProductCard.jsx'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

const ORDERS = { newest: ['Newest first', () => 0], low: ['Lowest price', (a, b) => a.price - b.price], high: ['Highest price', (a, b) => b.price - a.price], name: ['Name', (a, b) => a.name.localeCompare(b.name)] }

/** The filters are part of the address, so a filtered list can be shared and the back button works. */
export function Shop() {
  const { products, saved } = useShop()
  const [params, setParams] = useSearchParams()
  useTitle('All pieces')
  const [part, text, order] = [params.get('part') ?? '', params.get('find') ?? '', ORDERS[params.get('sort')] ? params.get('sort') : 'newest']
  const set = (name, value) => setParams((now) => { if (value) now.set(name, value); else now.delete(name); return now }, { replace: true })
  const sold = (products ?? []).filter(({ active }) => active)
  const shown = sold
    .filter(({ category, slug }) => !part || (part === 'Saved' ? saved.includes(slug) : category === part))
    .filter(({ name, category, colors }) => `${name} ${category} ${colors.map((color) => color.name).join(' ')}`.toLowerCase().includes(text.trim().toLowerCase()))
    .sort(ORDERS[order][1])
  return (
    <section className="page first">
      <h1>All pieces</h1>
      <div className="filters">
        <div className="tabs" role="group" aria-label="Category">
          {['', ...CATEGORIES.filter((category) => sold.some((product) => product.category === category)), 'Saved'].map((name) => <button key={name} type="button" aria-pressed={part === name} onClick={() => set('part', name)}>{name || 'All'}{name === 'Saved' && saved.length > 0 && ` (${saved.length})`}</button>)}
        </div>
        <div className="find">
          <input type="search" aria-label="Search by name or colour" placeholder="Name or colour" value={text} onChange={(event) => set('find', event.target.value)} />
          <select aria-label="Sort" value={order} onChange={(event) => set('sort', event.target.value === 'newest' ? '' : event.target.value)}>{Object.entries(ORDERS).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}</select>
        </div>
      </div>
      <p className="count" role="status">{products ? `${shown.length} ${shown.length === 1 ? 'piece' : 'pieces'}` : 'Loading'}</p>
      {products && !shown.length && <div className="empty"><p>{part === 'Saved' && !text ? 'Tap the heart on a piece to keep it here.' : 'Nothing matches. Try another word or category.'}</p><button type="button" className="main" onClick={() => setParams({}, { replace: true })}>Show all pieces</button></div>}
      <ul className="grid">{shown.map((product) => <ProductCard key={product.slug} product={product} />)}</ul>
    </section>
  )
}
