import { useState } from 'react'
import { MOST_PER_LINE, leftOf, money } from '../../../shared/shop.js'
import { useShop } from '../shop-context.jsx'
import { Dialog } from './Dialog.jsx'
import { SizeGuide } from './SizeGuide.jsx'

/** Colour, size, number and the button. Used on the page of a piece and in the quick view. */
export function Buy({ product, color, onColor }) {
  const { addToBag, sizes: mine } = useShop()
  const usual = product.sizes.find((name) => Object.values(mine).includes(name))
  const [size, setSize] = useState(() => (usual && leftOf(product, color.name, usual) ? usual : ''))
  const [quantity, setQuantity] = useState(1)
  const [asked, setAsked] = useState(false)
  const [guide, setGuide] = useState(false)
  const [waiting, setWaiting] = useState('')
  const single = product.sizes.length === 1
  const chosen = single ? product.sizes[0] : product.sizes.includes(size) ? size : ''
  const left = chosen ? leftOf(product, color.name, chosen) : 0
  const gone = product.sizes.filter((name) => !leftOf(product, color.name, name))
  const none = gone.length === product.sizes.length
  const most = Math.min(left, MOST_PER_LINE)
  const pick = (next) => { onColor(next); setQuantity(1); setWaiting(''); if (size && !leftOf(product, next.name, size)) setSize('') }
  const add = () => {
    if (!chosen) { setAsked(true); return }
    addToBag({ slug: product.slug, color: color.name, size: chosen, quantity: Math.min(quantity, most), left })
  }
  return (
    <div className="choose">
      <div className="choice">
        <h2 id="colour">Colour</h2>
        <div className="sizes" role="group" aria-labelledby="colour">{product.colors.map((one) => <button key={one.name} type="button" aria-pressed={one === color} onClick={() => pick(one)}><i style={{ background: one.hex }} />{one.name}</button>)}</div>
      </div>
      {!single && (
        <div className="choice">
          <div className="choice-head"><h2 id="size">Size</h2><button type="button" className="link" onClick={() => setGuide(true)}>Size guide</button></div>
          <div className="sizes" role="group" aria-labelledby="size">
            {product.sizes.map((name) => { const there = leftOf(product, color.name, name); return <button key={name} type="button" aria-pressed={chosen === name} disabled={!there} aria-label={there ? name : `${name}, sold out`} onClick={() => { setSize(name); setAsked(false); setQuantity(1) }}>{name}</button> })}
          </div>
          {asked && <p className="wrong" role="alert">Choose a size first.</p>}
        </div>
      )}
      <p className="left" role="status">{none ? `${color.name} is sold out in every size.` : chosen ? `${left > 5 ? 'In stock.' : `Only ${left} left in ${color.name}${single ? '' : `, ${chosen}`}.`}${chosen === usual ? ' This is your usual size.' : ''}` : gone.length ? 'Crossed-out sizes are sold out.' : 'Every size is in stock.'}</p>
      <div className="buy">
        {chosen && most > 1 && <div className="stepper"><button type="button" aria-label="One less" disabled={quantity < 2} onClick={() => setQuantity(quantity - 1)}>&minus;</button><b aria-live="polite">{quantity}</b><button type="button" aria-label="One more" disabled={quantity >= most} onClick={() => setQuantity(quantity + 1)}>+</button></div>}
        <button type="button" className="main" disabled={none || !product.active} onClick={add}>{none ? 'Sold out' : `Add to bag, ${money(product.price * (chosen ? Math.min(quantity, most) : 1))}`}</button>
      </div>
      {gone.length > 0 && (waiting ? <p className="saved" role="status">Noted: {color.name}{single ? '' : `, ${waiting}`}. Emails about this come later, this is only the design.</p> : (
        <div className="back"><span>Tell me when it is back:</span> {gone.map((name) => <button key={name} type="button" className="link" onClick={() => setWaiting(name)}>{name}</button>)}</div>
      ))}
      <Dialog open={guide} onClose={() => setGuide(false)} label="Size guide" className="reading"><h2>Size <em>guide.</em></h2><SizeGuide shoes={product.category === 'Shoes'} /></Dialog>
    </div>
  )
}
