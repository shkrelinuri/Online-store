import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CODES, MOST_PER_LINE, SHIPPING, WRAP, money } from '../../../shared/shop.js'
import { useShop } from '../shop-context.jsx'
import { Picture } from './Picture.jsx'

export function BagLines({ lines, onChange }) {
  return (
    <ul className="bag-lines">
      {lines.map((line) => (
        <li key={`${line.slug}/${line.color}/${line.size}`}>
          <div className="frame"><Picture item={line} /></div>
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

/** Discount code and gift wrap. Both are checked again when the order is placed. */
export function Extras() {
  const { bag, extras, setExtras } = useShop()
  const [code, setCode] = useState('')
  const [problem, setProblem] = useState('')
  const known = extras.code && CODES[extras.code]
  const use = (event) => {
    event.preventDefault()
    const typed = code.trim().toUpperCase()
    if (!Object.hasOwn(CODES, typed)) { setProblem('We don\'t know this code. Check the letters.'); return }
    setProblem(''); setCode(''); setExtras((now) => ({ ...now, code: typed }))
  }
  return (
    <div className="extras">
      <label className="check"><input type="checkbox" checked={Boolean(extras.wrap)} onChange={(event) => setExtras((now) => ({ ...now, wrap: event.target.checked }))} />Gift wrap, {money(WRAP)}</label>
      {extras.wrap && <textarea rows={2} maxLength={200} aria-label="Note for the gift" placeholder="Your note, up to 200 letters" value={extras.note ?? ''} onChange={(event) => setExtras((now) => ({ ...now, note: event.target.value }))} />}
      {known ? (
        <p className="code-used"><span><b>{extras.code}</b> {bag.discount ? `takes ${money(bag.discount)} off.` : `works from ${money(known.from)}.`}</span><button type="button" className="link" onClick={() => setExtras((now) => ({ ...now, code: '' }))}>Remove</button></p>
      ) : <form className="code" onSubmit={use}><input type="text" aria-label="Discount code" placeholder="Discount code" autoComplete="off" value={code} onChange={(event) => { setCode(event.target.value); setProblem('') }} /><button type="submit" className="other">Use</button></form>}
      {problem && <p className="wrong" role="alert">{problem}</p>}
    </div>
  )
}

export function Totals({ subtotal, discount, wrapping, shipping, total }) {
  return (
    <dl className="totals">
      <div><dt>Pieces</dt><dd>{money(subtotal)}</dd></div>
      {discount > 0 && <div><dt>Discount</dt><dd>&minus;{money(discount)}</dd></div>}
      {wrapping > 0 && <div><dt>Gift wrap</dt><dd>{money(wrapping)}</dd></div>}
      <div><dt>Delivery</dt><dd>{shipping ? money(shipping) : 'Free'}</dd></div>
      <div className="sum"><dt>Total</dt><dd>{money(total)}</dd></div>
    </dl>
  )
}

export function Bag() {
  const { bag, bagOpen, setBagOpen, products, setQuick } = useShop()
  const inBag = bag.lines.map(({ slug }) => slug)
  const add = (products ?? []).filter((product) => product.active && product.category === 'Accessories' && !inBag.includes(product.slug)).slice(0, 2)
  const dialog = useRef(null)
  const navigate = useNavigate()
  useEffect(() => { if (bagOpen && !dialog.current.open) dialog.current.showModal(); if (!bagOpen) dialog.current.close() }, [bagOpen])
  const go = (address) => { setBagOpen(false); navigate(address) }
  const missing = SHIPPING.freeFrom - bag.subtotal
  return (
    <dialog ref={dialog} className="bag" aria-labelledby="bag-title" onClose={() => setBagOpen(false)} onClick={(event) => { if (event.target === dialog.current) setBagOpen(false) }}>
      <div>
        <header><div><p className="kicker">Your selection</p><h2 id="bag-title">Bag <small>({bag.count})</small></h2></div><button type="button" className="link" onClick={() => setBagOpen(false)}>Close</button></header>
        {bag.lines.length ? (
          <>
            <div className="bag-scroll">
              <BagLines lines={bag.lines} onChange={bag.change} />
              {add.length > 0 && <div className="bag-more"><h3>Small things that go with it</h3><ul>{add.map((product) => <li key={product.slug}><button type="button" onClick={() => { setBagOpen(false); setQuick(product) }}><span className="frame"><Picture item={product} /></span><span><b>{product.name}</b>{money(product.price)}</span></button></li>)}</ul></div>}
              <Extras />
            </div>
            <footer>
              <div className="progress" aria-hidden="true"><i style={{ width: `${Math.min(100, (bag.subtotal / SHIPPING.freeFrom) * 100)}%` }} /></div>
              <p className="hint">{missing > 0 ? `${money(missing)} more and delivery is free.` : 'Delivery is free for this order.'}</p>
              <Totals {...bag} />
              <button type="button" className="main" disabled={!bag.ready} onClick={() => go('/checkout')}>Go to checkout</button>
            </footer>
          </>
        ) : <div className="empty"><p>Your bag is waiting for something good.</p><button type="button" className="main" onClick={() => go('/shop')}>See all pieces</button></div>}
      </div>
    </dialog>
  )
}
