import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { MOST_PER_LINE, SHIPPING, money } from '../../../shared/shop.js'
import { useShop } from '../shop-context.jsx'
import { Garment } from './Garment.jsx'
import { plateOf } from './ProductCard.jsx'

export function BagLines({ lines, onChange }) {
  return (
    <ul className="bag-lines">
      {lines.map((line) => (
        <li key={`${line.slug}/${line.color}/${line.size}`}>
          <div className={plateOf(line.slug)}>{line.garment && <Garment shape={line.garment} color={line.hex ?? '#999999'} />}</div>
          <div>
            <h3>{line.name}</h3>
            <p>{line.color}, {line.size}</p>
            {onChange ? (
              <div className="stepper">
                <button type="button" aria-label={`One ${line.name} less`} onClick={() => onChange(line, line.quantity - 1)}>&minus;</button>
                <b aria-live="polite">{line.quantity}</b>
                <button type="button" aria-label={`One ${line.name} more`} disabled={line.quantity >= Math.min(line.left, MOST_PER_LINE)} onClick={() => onChange(line, line.quantity + 1)}>+</button>
                <button type="button" className="link" onClick={() => onChange(line, 0)}>Remove</button>
              </div>
            ) : <p>{line.quantity} &times; {money(line.price)}</p>}
            {onChange && line.quantity > line.left && <p className="wrong">{line.left ? `Only ${line.left} left. Lower the number.` : 'Not available any more. Remove it to go on.'}</p>}
          </div>
          <strong>{money(line.price * line.quantity)}</strong>
        </li>
      ))}
    </ul>
  )
}

export function Totals({ subtotal, shipping, total }) {
  return (
    <dl className="totals">
      <div><dt>Pieces</dt><dd>{money(subtotal)}</dd></div>
      <div><dt>Delivery</dt><dd>{shipping ? money(shipping) : 'Free'}</dd></div>
      <div className="sum"><dt>Total</dt><dd>{money(total)}</dd></div>
    </dl>
  )
}

export function Bag() {
  const { bag, bagOpen, setBagOpen } = useShop()
  const dialog = useRef(null)
  const navigate = useNavigate()
  useEffect(() => { if (bagOpen && !dialog.current.open) dialog.current.showModal(); if (!bagOpen) dialog.current.close() }, [bagOpen])
  const go = (address) => { setBagOpen(false); navigate(address) }
  const missing = SHIPPING.freeFrom - bag.subtotal
  return (
    <dialog ref={dialog} className="bag" aria-labelledby="bag-title" onClose={() => setBagOpen(false)} onClick={(event) => { if (event.target === dialog.current) setBagOpen(false) }}>
      <div>
        <header><h2 id="bag-title">Your bag</h2><button type="button" className="link" onClick={() => setBagOpen(false)}>Close</button></header>
        {bag.lines.length ? (
          <>
            <BagLines lines={bag.lines} onChange={bag.change} />
            <footer>
              <p className="hint">{missing > 0 ? `${money(missing)} more and delivery is free.` : 'Delivery is free for this order.'}</p>
              <Totals {...bag} />
              <button type="button" className="main" disabled={!bag.ready} onClick={() => go('/checkout')}>Go to checkout</button>
            </footer>
          </>
        ) : <div className="empty"><p>There is nothing in your bag yet.</p><button type="button" className="main" onClick={() => go('/shop')}>See all pieces</button></div>}
      </div>
    </dialog>
  )
}
