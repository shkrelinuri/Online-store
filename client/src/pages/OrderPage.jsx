import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { leftOf } from '../../../shared/shop.js'
import { api } from '../api/index.js'
import { BagLines, Totals } from '../components/Bag.jsx'
import { Nothing } from '../components/Nothing.jsx'
import { STATUS, day, moment } from '../components/OrderBits.jsx'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

const STEPS = ['paid', 'packed', 'shipped', 'delivered']
const TITLES = { pending: 'Waiting for your payment', paid: 'Thank you. It\'s yours.', packed: 'Packed and ready', shipped: 'On its way to you', delivered: 'Delivered', cancelled: 'This order was cancelled' }
const NOTES = { pending: 'This page updates by itself once the payment arrives.', paid: 'We pack it on the next working day.', packed: 'The courier picks it up today.', shipped: 'It usually takes 2 to 5 working days.', delivered: 'If something doesn\'t fit, you have 30 days to send it back.', cancelled: 'If you had paid, the money goes back to your card within a few days.' }

export function OrderPage() {
  const { number } = useParams()
  const [params] = useSearchParams()
  const { bag, products, addToBag } = useShop()
  const [order, setOrder] = useState(undefined)
  const [problem, setProblem] = useState('')
  const [missed, setMissed] = useState('')
  const key = params.get('key') ?? ''
  useTitle(`Order ${number}`)
  useEffect(() => {
    let timer
    let gone = false
    const look = async () => {
      try {
        const found = await api.order(number, key)
        if (gone) return
        setOrder(found)
        // The browser is often back before Stripe's message has reached the server.
        if (found.status === 'pending') timer = window.setTimeout(look, 2500)
      } catch (error) { if (!gone) { setOrder(null); if (error.status !== 404) setProblem(error.message) } }
    }
    void look()
    return () => { gone = true; window.clearTimeout(timer) }
  }, [number, key])
  // Coming back from the payment page with a paid order means the bag is done.
  const { clear } = bag
  const paid = key && order?.status === 'paid'
  useEffect(() => { if (paid) clear() }, [paid])

  if (order === undefined) return <p className="page" role="status">Loading</p>
  if (!order) return <Nothing title="This order can't be opened">{problem || 'Sign in with the account you ordered with, or use the link you got.'}</Nothing>
  const again = () => {
    let gone = 0
    for (const line of order.lines) {
      const product = products?.find(({ slug, active }) => slug === line.slug && active)
      const left = product ? leftOf(product, line.color, line.size) : 0
      if (left) addToBag({ slug: line.slug, color: line.color, size: line.size, quantity: line.quantity, left })
      else gone += 1
    }
    setMissed(gone ? `${gone} of ${order.lines.length} sold out, so we could not add ${gone === 1 ? 'it' : 'them'}.` : '')
  }
  const reached = (step) => order.history.find(({ status }) => status === step)
  return (
    <section className="page order">
      <div>
        <p className="kicker">Order {order.number}</p>
        <h1>{TITLES[order.status]}</h1>
        <p className="lead">{NOTES[order.status]}</p>
        <p>Ordered on {day(order.createdAt)}</p>
        {order.status !== 'cancelled' && <ol className="steps">{STEPS.map((step) => { const done = reached(step); return <li key={step} className={done ? 'done' : undefined} aria-current={order.status === step ? 'step' : undefined}><b>{STATUS[step]}</b><span>{done ? moment(done.at) : ''}</span></li> })}</ol>}
        <h2>{order.status === 'delivered' ? 'Delivered to' : 'Goes to'}</h2>
        <address>{order.address.recipient}<br />{order.address.line1}<br />{order.address.postalCode} {order.address.city}<br />{order.address.country}</address>
        {order.wrap && <><h2>Gift wrap</h2><p>{order.note ? `With your note: "${order.note}"` : 'Without a note.'}</p></>}
        <div className="row after"><Link className="main" to="/shop">Back to the shop</Link><button type="button" className="other" onClick={again}>Buy it again</button><button type="button" className="link" onClick={() => window.print()}>Print the receipt</button></div>
        {missed && <p className="hint" role="status">{missed}</p>}
      </div>
      <aside><BagLines lines={order.lines} /><Totals {...order} /></aside>
    </section>
  )
}
