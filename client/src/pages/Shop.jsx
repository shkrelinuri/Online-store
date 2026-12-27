import { Link, useSearchParams } from 'react-router-dom'
import { CATEGORIES } from '../../../shared/catalog.js'
import { Arrow } from '../components/Arrow.jsx'
import { ProductCard } from '../components/ProductCard.jsx'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

const ORDERS = { newest: ['Newest first', () => 0], low: ['Lowest price', (a, b) => a.price - b.price], high: ['Highest price', (a, b) => b.price - a.price], name: ['Name', (a, b) => a.name.localeCompare(b.name)] }
const GROUPS = { 'New arrivals': ({ label }) => label === 'New arrival', Clothing: ({ category }) => category !== 'Accessories' }

/** The list with its filters. They are part of the address, so a filtered list can be shared and the back button works. */
export function Catalogue({ home }) {
  const { products, saved } = useShop()
  const [params, setParams] = useSearchParams()
  const [part, text, order] = [params.get('part') ?? '', params.get('find') ?? '', ORDERS[params.get('sort')] ? params.get('sort') : 'newest']
  const set = (name, value) => setParams((now) => { if (value) now.set(name, value); else now.delete(name); return now }, { replace: true, preventScrollReset: true })
  const sold = (products ?? []).filter(({ active }) => active)
  const isIn = (name) => name === 'Saved' ? ({ slug }) => saved.includes(slug) : GROUPS[name] ?? (({ category }) => category === name)
  const shown = sold
    .filter((product) => !part || isIn(part)(product))
    .filter(({ name, category, colors }) => `${name} ${category} ${colors.map((color) => color.name).join(' ')}`.toLowerCase().includes(text.trim().toLowerCase()))
    .sort(ORDERS[order][1])
  const Title = home ? 'h2' : 'h1'
  return (
    <section className="page products">
      <div className="head">
        <div><p className="kicker count" role="status">{products ? `${home ? 'The latest / ' : ''}${shown.length} ${shown.length === 1 ? 'piece' : 'pieces'}` : 'Loading'}</p><Title>{home ? 'Just in' : <>All <em>pieces.</em></>}</Title></div>
        {home ? <Link className="text-link" to="/shop">View all <Arrow /></Link> : (
          <div className="find">
            <input type="search" aria-label="Search by name or colour" placeholder="Name or colour" value={text} onChange={(event) => set('find', event.target.value)} />
            <select aria-label="Sort" value={order} onChange={(event) => set('sort', event.target.value === 'newest' ? '' : event.target.value)}>{Object.entries(ORDERS).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}</select>
          </div>
        )}
      </div>
      <div className="tabs" role="group" aria-label="Category">
        {['', ...Object.keys(GROUPS), ...CATEGORIES].filter((name) => !name || sold.some(isIn(name))).map((name) => <button key={name} type="button" aria-pressed={part === name} onClick={() => set('part', name)}>{name || 'All pieces'}</button>)}
        <button type="button" className="saved-tab" aria-pressed={part === 'Saved'} onClick={() => set('part', 'Saved')}>{saved.length} saved</button>
      </div>
      {products && !shown.length && <div className="empty"><h3>No pieces found.</h3><p>{part === 'Saved' && !text ? 'Tap the heart on a piece to keep it here.' : 'Try another word or category.'}</p><button type="button" className="text-link" onClick={() => setParams({}, { replace: true })}>Show all pieces <Arrow /></button></div>}
      <ul className="grid">{shown.map((product) => <ProductCard key={product.slug} product={product} />)}</ul>
    </section>
  )
}

export function Shop() {
  useTitle('All pieces')
  return <Catalogue />
}
