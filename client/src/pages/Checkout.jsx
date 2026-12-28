import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { COUNTRIES, HOLD_MINUTES, SHIPPING, SPEEDS, money } from '../../../shared/shop.js'
import { DEMO, api } from '../api/index.js'
import { BagLines, Extras, Totals } from '../components/Bag.jsx'
import { AddressFields, Field, useForm } from '../components/Form.jsx'
import { arrives } from '../components/OrderBits.jsx'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

export function Checkout() {
  const { user, bag, products, loadProducts, extras, setExtras } = useShop()
  const navigate = useNavigate()
  const [choice, setChoice] = useState('')
  useTitle('Checkout')
  const form = useForm({ email: '', recipient: '', line1: '', city: '', postalCode: '', country: '' }, async ({ email, ...typed }) => {
    const known = user?.addresses.find(({ id }) => id === choice)
    try {
      const { url, page } = await api.placeOrder({ email, address: known ?? typed, extras, items: bag.lines.map(({ slug, color, size, quantity }) => ({ slug, color, size, quantity })) })
      if (page) navigate(page)
      else window.location.assign(url)
    } catch (error) {
      // Someone may have bought the last one, so show the bag as it is now.
      void loadProducts()
      throw error
    }
  })
  const { setValues } = form
  useEffect(() => {
    if (!user) return
    setValues((now) => ({ ...now, email: now.email || user.email }))
    setChoice((now) => now || user.addresses[0]?.id || 'new')
  }, [user, setValues])

  if (!products) return <p className="page" role="status">Loading</p>
  if (!bag.lines.length) return <section className="page narrow"><h1>Your bag is empty</h1><p className="lead">Add a piece first, then come back here.</p><Link className="main" to="/shop">See all pieces</Link></section>
  const typing = !user?.addresses.length || choice === 'new'
  return (
    <section className="page checkout">
      <h1>Almost <em>yours.</em></h1>
      <ol className="way"><li>Bag</li><li aria-current="step">Details</li><li>Payment</li><li>Done</li></ol>
      <form onSubmit={form.submit} noValidate>
        <h2>Contact</h2>
        <Field label="Email" type="email" autoComplete="email" hint="So we can reach you about this order." {...form.bind('email')} />
        <h2>Deliver to</h2>
        {user?.addresses.length > 0 && (
          <div className="addresses">
            {user.addresses.map((address) => <label key={address.id}><input type="radio" name="address" checked={choice === address.id} onChange={() => setChoice(address.id)} /><span><b>{address.recipient}</b>{address.line1}, {address.postalCode} {address.city}, {address.country}</span></label>)}
            <label><input type="radio" name="address" checked={choice === 'new'} onChange={() => setChoice('new')} /><span><b>Another address</b></span></label>
          </div>
        )}
        {typing && <AddressFields form={form} countries={COUNTRIES} />}
        <h2>How fast?</h2>
        <div className="addresses">
          {Object.entries(SPEEDS).map(([id, { name, price }]) => <label key={id}><input type="radio" name="speed" checked={(extras.speed ?? 'standard') === id} onChange={() => setExtras((now) => ({ ...now, speed: id }))} /><span><b>{name}, {price ? money(price) : bag.subtotal >= SHIPPING.freeFrom ? 'free' : money(SHIPPING.price)}</b>Arrives {arrives(id)}</span></label>)}
        </div>
        {form.message && <p className="notice" role="alert">{form.message}</p>}
        <button type="submit" className="main" disabled={form.busy || !bag.ready}>{form.busy ? 'Keeping your pieces' : 'Go to payment'}</button>
        <p className="hint">{DEMO ? 'The next page is a pretend payment. Please use made-up details.' : 'You pay on Stripe\'s own page. We never see your card number.'} We keep your pieces for {HOLD_MINUTES} minutes.</p>
      </form>
      <aside><h2>Your bag</h2><BagLines lines={bag.lines} onChange={bag.change} /><Extras /><Totals {...bag} /></aside>
    </section>
  )
}
