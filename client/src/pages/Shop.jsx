import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CATEGORIES } from '../../../shared/catalog.js'
import { inStock, leftOf } from '../../../shared/shop.js'
import { Arrow } from '../components/Arrow.jsx'
import { Dialog } from '../components/Dialog.jsx'
import { ProductCard } from '../components/ProductCard.jsx'
import { wordsOf } from '../components/Search.jsx'
import { TONES, tone } from '../photos.js'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

const ORDERS = { newest: ['Newest first', () => 0], low: ['Lowest price', (a, b) => a.price - b.price], high: ['Highest price', (a, b) => b.price - a.price], name: ['Name', (a, b) => a.name.localeCompare(b.name)] }
const GROUPS = { 'New arrivals': ({ label }) => label === 'New arrival', Clothing: ({ category }) => !['Accessories', 'Shoes'].includes(category) }
const PEOPLE = ['Women', 'Men']
const PRICES = [['', 'Any price'], ['50', 'Under $50'], ['80', 'Under $80'], ['120', 'Under $120'], ['200', 'Under $200']]
const STEP = 12
const list = (value) => (value ? value.split(',') : [])
const count = (number) => `${number} ${number === 1 ? 'piece' : 'pieces'}`

/** The filters are part of the address, so a filtered list can be shared and the back button works. */
function useCatalogue() {
  const { products, saved } = useShop()
  const [params, setParams] = useSearchParams()
  const get = (name) => params.get(name) ?? ''
  const set = (name, value) => setParams((now) => { if (value) now.set(name, value); else now.delete(name); return now }, { replace: true, preventScrollReset: true })
  const toggle = (name, value) => { const now = list(get(name)); set(name, (now.includes(value) ? now.filter((other) => other !== value) : [...now, value]).join(',')) }
  const sold = (products ?? []).filter(({ active }) => active)
  const isIn = (name) => name === 'Saved' ? ({ slug }) => saved.includes(slug) : GROUPS[name] ?? (({ category }) => category === name)
  const [who, part, sizes, tones] = [PEOPLE.includes(get('who')) ? get('who') : '', get('part'), list(get('size')), list(get('colour'))]
  const text = get('find').trim().toLowerCase()
  const tests = {
    who: (product) => !who || [who, 'Unisex'].includes(product.who),
    part: (product) => !part || isIn(part)(product),
    find: (product) => !text || wordsOf(product).includes(text),
    size: (product) => !sizes.length || sizes.some((size) => product.colors.some(({ name }) => leftOf(product, name, size))),
    colour: (product) => !tones.length || product.colors.some(({ hex }) => tones.includes(tone(hex))),
    max: ({ price }) => !Number(get('max')) || price < Number(get('max')) * 100,
    sale: ({ was }) => !get('sale') || Boolean(was),
    stock: (product) => !get('stock') || inStock(product) > 0,
  }
  /** Everything that passes the other filters, so each choice can say how many pieces it gives. */
  const without = (name) => sold.filter((product) => Object.entries(tests).every(([id, test]) => id === name || test(product)))
  const order = ORDERS[get('sort')] ? get('sort') : 'newest'
  return { products, saved, sold, isIn, get, set, toggle, setParams, who, part, sizes, tones, order, without, shown: without('').sort(ORDERS[order][1]) }
}

/** The short list on the first page. */
export function JustIn() {
  const { saved, sold, isIn, part, set, shown, products } = useCatalogue()
  return (
    <section className="page products">
      <div className="head"><div><p className="kicker">{products ? `The latest / ${count(shown.length)}` : 'Loading'}</p><h2>Just in</h2></div><Link className="text-link" to={part ? `/shop?part=${encodeURIComponent(part)}` : '/shop'}>View all <Arrow /></Link></div>
      <div className="tabs" role="group" aria-label="Category">
        {['', ...Object.keys(GROUPS), ...CATEGORIES].filter((name) => !name || sold.some(isIn(name))).map((name) => <button key={name} type="button" aria-pressed={part === name} onClick={() => set('part', name)}>{name || 'All pieces'}</button>)}
        <button type="button" className="saved-tab" aria-pressed={part === 'Saved'} onClick={() => set('part', 'Saved')}>{saved.length} saved</button>
      </div>
      {products && !shown.length && <div className="empty"><h3>Nothing saved yet.</h3><p>Tap the heart on a piece to keep it here.</p><button type="button" className="text-link" onClick={() => set('part', '')}>Show all pieces <Arrow /></button></div>}
      <ul className="grid">{shown.slice(0, 9).map((product) => <ProductCard key={product.slug} product={product} />)}</ul>
      {shown.length > 9 && <p className="more"><Link className="other" to={part ? `/shop?part=${encodeURIComponent(part)}` : '/shop'}>See all {shown.length} pieces</Link></p>}
    </section>
  )
}

export function Shop() {
  const shop = useCatalogue()
  const { products, get, set, setParams, who, part, sizes, tones, order, shown } = shop
  const [open, setOpen] = useState(false)
  const [most, setMost] = useState(STEP)
  const [wide, setWide] = useState(false)
  const title = part === 'Saved' ? ['Saved', 'pieces.'] : part ? [who ? `${who}'s` : '', `${part.toLowerCase()}.`] : get('sale') ? [who ? `${who}'s` : 'On', 'sale.'] : who ? ['For', `${who.toLowerCase()}.`] : ['All', 'pieces.']
  useTitle(title.join(' ').trim().replace(/\.$/, '').replace(/^./, (letter) => letter.toUpperCase()))
  const chips = [
    ...(who ? [[who, () => set('who', '')]] : []), ...(part ? [[part, () => set('part', '')]] : []),
    ...sizes.map((size) => [`Size ${size}`, () => shop.toggle('size', size)]), ...tones.map((name) => [name, () => shop.toggle('colour', name)]),
    ...(Number(get('max')) ? [[`Under $${Number(get('max'))}`, () => set('max', '')]] : []), ...(get('sale') ? [['On sale', () => set('sale', '')]] : []),
    ...(get('stock') ? [['In stock', () => set('stock', '')]] : []), ...(get('find') ? [[`"${get('find')}"`, () => set('find', '')]] : []),
  ]
  return (
    <section className="page products">
      <div className="head">
        <div><p className="kicker count" role="status">{products ? count(shown.length) : 'Loading'}</p><h1>{title[0]} <em>{title[0] ? title[1] : title[1].replace(/^./, (letter) => letter.toUpperCase())}</em></h1></div>
      </div>
      <div className="bar">
        <button type="button" className="other filter-button" onClick={() => setOpen(true)}>Filters{chips.length > 0 && ` (${chips.length})`}</button>
        <Find value={get('find')} onChange={(value) => set('find', value)} />
        <div className="views" role="group" aria-label="Size of the pictures"><button type="button" aria-pressed={!wide} aria-label="Small pictures" onClick={() => setWide(false)}><i /><i /><i /></button><button type="button" aria-pressed={wide} aria-label="Large pictures" onClick={() => setWide(true)}><i /><i /></button></div>
        <select aria-label="Sort" value={order} onChange={(event) => set('sort', event.target.value === 'newest' ? '' : event.target.value)}>{Object.entries(ORDERS).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}</select>
      </div>
      {chips.length > 0 && <ul className="chips" aria-label="Active filters">{chips.map(([label, remove]) => <li key={label}><button type="button" aria-label={`Remove ${label}`} onClick={remove}>{label} <span aria-hidden="true">&times;</span></button></li>)}<li><button type="button" className="link" onClick={() => setParams({}, { replace: true })}>Clear all</button></li></ul>}
      <div className="catalogue">
        <aside className="filters" aria-label="Filters"><Filters shop={shop} /></aside>
        <div>
          {products && !shown.length && <div className="empty"><h3>No pieces found.</h3><p>{part === 'Saved' && !get('find') ? 'Tap the heart on a piece to keep it here.' : 'Try fewer filters or another word.'}</p><button type="button" className="text-link" onClick={() => setParams({}, { replace: true })}>Show all pieces <Arrow /></button></div>}
          <ul className={wide ? 'grid wide' : 'grid'}>{shown.slice(0, most).map((product) => <ProductCard key={product.slug} product={product} />)}</ul>
          {shown.length > most && <p className="more"><span>{most} of {shown.length}</span><button type="button" className="other" onClick={() => setMost(most + STEP)}>Show more</button></p>}
        </div>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} label="Filters" className="side"><h2>Filters</h2><div className="filters"><Filters shop={shop} /></div><button type="button" className="main" onClick={() => setOpen(false)}>Show {count(shown.length)}</button></Dialog>
    </section>
  )
}

/** Keeps its own text, because the address follows a moment later and fast typing would lose letters. */
function Find({ value, onChange }) {
  const box = useRef(null)
  const [text, setText] = useState(value)
  useEffect(() => { if (document.activeElement !== box.current) setText(value) }, [value])
  return <input ref={box} type="search" aria-label="Search by name or colour" placeholder="Name, colour or material" value={text} onChange={(event) => { setText(event.target.value); onChange(event.target.value) }} />
}

function Filters({ shop }) {
  const { sold, get, set, toggle, who, part, sizes, tones, without, isIn } = shop
  const every = [...new Set(sold.flatMap((product) => product.sizes))].filter((size) => size !== 'One size')
  const letters = ['XS', 'S', 'M', 'L', 'XL'].filter((size) => every.includes(size))
  const numbers = every.filter((size) => /^\d+$/.test(size)).sort((a, b) => a - b)
  const groups = [['Clothes', letters], ['Waist, inches', numbers.filter((size) => size < 39)], ['Shoes', numbers.filter((size) => size >= 39 && size < 60)], ['Belts, cm', numbers.filter((size) => size >= 60)]]
  const parts = without('part')
  return (
    <>
      <fieldset><legend>For</legend>{['', ...PEOPLE].map((name) => <button key={name} type="button" className="pick" aria-pressed={who === name} onClick={() => set('who', name)}>{name || 'Everyone'}<small>{without('who').filter((product) => !name || [name, 'Unisex'].includes(product.who)).length}</small></button>)}</fieldset>
      <fieldset><legend>Category</legend>{['', ...Object.keys(GROUPS), ...CATEGORIES].map((name) => <button key={name} type="button" className="pick" aria-pressed={part === name} onClick={() => set('part', name)}>{name || 'All pieces'}<small>{name ? parts.filter(isIn(name)).length : parts.length}</small></button>)}</fieldset>
      <fieldset><legend>Colour</legend><div className="tones">{TONES.map(([name, hex]) => <button key={name} type="button" aria-pressed={tones.includes(name)} onClick={() => toggle('colour', name)}><i style={{ background: hex }} />{name}</button>)}</div></fieldset>
      <details open={sizes.length > 0}><summary>Size</summary>{groups.map(([label, names]) => names.length > 0 && <div key={label}><p>{label}</p><div className="sizes small">{names.map((size) => <button key={size} type="button" aria-pressed={sizes.includes(size)} onClick={() => toggle('size', size)}>{size}</button>)}</div></div>)}</details>
      <fieldset><legend>Price</legend>{PRICES.map(([value, label]) => <button key={value} type="button" className="pick" aria-pressed={get('max') === value} onClick={() => set('max', value)}>{label}</button>)}</fieldset>
      <label className="check"><input type="checkbox" checked={Boolean(get('sale'))} onChange={(event) => set('sale', event.target.checked ? '1' : '')} />On sale</label>
      <label className="check"><input type="checkbox" checked={Boolean(get('stock'))} onChange={(event) => set('stock', event.target.checked ? '1' : '')} />In stock</label>
    </>
  )
}
