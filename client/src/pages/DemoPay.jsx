import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { money } from '../../../shared/shop.js'
import { api } from '../api/index.js'
import { Nothing } from '../components/Nothing.jsx'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

/** Stands in for Stripe in the demo. It asks for nothing, so nobody types a real card here. */
export default function DemoPay() {
  const { number } = useParams()
  const { bag, loadProducts } = useShop()
  const navigate = useNavigate()
  const [order, setOrder] = useState(undefined)
  useTitle('Pretend payment')
  useEffect(() => { api.order(number).then(setOrder).catch(() => setOrder(null)) }, [number])
  if (order === undefined) return <p className="page" role="status">Loading</p>
  if (!order || order.status !== 'pending') return <Nothing title="This payment is closed">It was already paid, or it ran out of time.</Nothing>
  const pay = async () => { await api.pay(number); bag.clear(); await loadProducts(); navigate(`/order/${number}`, { replace: true }) }
  const leave = async () => { await api.leave(number); await loadProducts(); navigate('/checkout', { replace: true }) }
  return (
    <section className="page narrow pay">
      <p>Pretend payment for order {number}</p>
      <h1>{money(order.total)}</h1>
      <p className="lead">In the real shop this is Stripe's page, where you type your card. Here you only press the button.</p>
      <button type="button" className="main" onClick={pay}>Pay {money(order.total)}, pretend</button>
      <button type="button" className="link" onClick={leave}>Go back without paying</button>
    </section>
  )
}
