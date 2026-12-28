import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useShop } from '../shop-context.jsx'
import { Picture } from './Picture.jsx'
import { Price } from './Price.jsx'

const IDEAS = ['Linen', 'Blue', 'Knitwear', 'Shoes', 'Leather']
/** What the search looks through. */
export const wordsOf = ({ name, category, who, colors, details = [] }) => `${name} ${category} ${who} ${colors.map((color) => color.name).join(' ')} ${details.join(' ')}`.toLowerCase()

export function Search({ onDone }) {
  const { products } = useShop()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const words = text.trim().toLowerCase()
  const found = words ? (products ?? []).filter((product) => product.active && wordsOf(product).includes(words)) : []
  const go = (value) => { onDone(); navigate(value ? `/shop?find=${encodeURIComponent(value)}` : '/shop') }
  return (
    <div className="search-bar">
      <form role="search" onSubmit={(event) => { event.preventDefault(); go(text.trim()) }}><input autoFocus type="search" aria-label="Search the shop" placeholder="Search clothing, shoes, colours" value={text} onChange={(event) => setText(event.target.value)} /><button type="submit" className="link">Search</button></form>
      <p className="hint" role="status">{!words ? <>Try {IDEAS.map((idea) => <button key={idea} type="button" className="link" onClick={() => setText(idea)}>{idea}</button>)}</> : found.length ? `${found.length} ${found.length === 1 ? 'piece' : 'pieces'} found` : 'Nothing matches. Try another word.'}</p>
      {found.length > 0 && <ul>{found.slice(0, 5).map((product) => <li key={product.slug}><Link to={`/shop/${product.slug}`} onClick={onDone}><span className="frame"><Picture item={product} /></span><b>{product.name}</b><Price product={product} /></Link></li>)}</ul>}
    </div>
  )
}
