import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { NEXT, inStock, money } from '../../../shared/shop.js'
import { api } from '../api/index.js'
import { Picture } from '../components/Picture.jsx'
import { Status, moment } from '../components/OrderBits.jsx'
import { Price } from '../components/Price.jsx'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

const DO = { packed: 'Mark as packed', shipped: 'Mark as sent', delivered: 'Mark as delivered' }

export default function Owner() {
  const { user, products, loadProducts } = useShop()
  const [params, setParams] = useSearchParams()
  const [data, setData] = useState(null)
  const [problem, setProblem] = useState('')
  useTitle('Owner')
  const isOwner = user?.role === 'owner'
  const load = useCallback(async () => { try { setData(await api.allOrders()); setProblem('') } catch (error) { setProblem(error.message) } }, [])
  useEffect(() => { if (isOwner) void load() }, [isOwner, load])
  if (user === undefined) return <p className="page" role="status">Loading</p>
  if (!isOwner) return <Navigate to={user ? '/account' : '/sign-in'} replace />

  const tab = params.get('tab') === 'pieces' ? 'pieces' : 'orders'
  const move = async (number, status) => {
    try { await api.setStatus(number, status); await Promise.all([load(), loadProducts()]) } catch (error) { await load(); setProblem(error.message) }
  }
  const { summary, orders } = data ?? {}
  return (
    <section className="page owner">
      <p className="kicker">The owner side</p>
      <h1>Your <em>shop.</em></h1>
      {summary && (
        <dl className="numbers">
          <div><dt>Sales</dt><dd>{money(summary.sales)}</dd></div>
          <div><dt>Orders</dt><dd>{summary.orders}</dd></div>
          <div className={summary.toSend ? 'now' : undefined}><dt>To send</dt><dd>{summary.toSend}</dd></div>
          <div><dt>Sold-out sizes</dt><dd>{summary.soldOut}</dd></div>
          {summary.best && <div className="wide"><dt>Sells best</dt><dd>{summary.best.name}</dd></div>}
        </dl>
      )}
      <div className="head">
        <div className="tabs" role="group" aria-label="Show">{[['orders', 'Orders'], ['pieces', 'Pieces']].map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setParams(id === 'orders' ? {} : { tab: id }, { replace: true })}>{label}</button>)}</div>
        {tab === 'pieces' && <Link className="main" to="/owner/new">Add a piece</Link>}
      </div>
      {problem && <p className="notice" role="alert">{problem}</p>}
      {tab === 'orders' ? (
        <ul className="work">
          {orders?.length === 0 && <li>No orders yet.</li>}
          {orders?.map((order) => <OrderRow key={order.number} order={order} onMove={move} />)}
        </ul>
      ) : (
        <ul className="stock">
          {products?.map((product) => {
            const out = Object.values(product.stock).filter((left) => !left).length
            return (
              <li key={product.slug} className={product.active ? undefined : 'hidden'}>
                <Link to={`/owner/${product.slug}`}>
                  <span className="frame"><Picture item={product} /></span>
                  <span><b>{product.name}</b><small>{product.active ? `${product.category}, ${(product.who ?? 'Unisex').toLowerCase()}` : 'Hidden from the shop'}</small></span>
                  <span><Price product={product} /></span>
                  <span>{inStock(product)} left{out > 0 && <small>{out} {out === 1 ? 'size' : 'sizes'} sold out</small>}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function OrderRow({ order, onMove }) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const go = async (status) => { setBusy(true); await onMove(order.number, status); setBusy(false); setAsking(false) }
  const next = NEXT[order.status].find((status) => status !== 'cancelled')
  return (
    <li>
      <div><b><Link to={`/order/${order.number}?key=${order.key}`}>{order.number}</Link></b><small>{moment(order.createdAt)}</small></div>
      <div><b>{order.address.recipient}</b><small>{order.address.city}, {order.address.country}</small></div>
      <ul>{order.lines.map((line) => <li key={line.slug + line.variant}>{line.quantity} &times; {line.name} <small>{line.color}, {line.size}</small></li>)}{(order.wrap || order.speed === 'express') && <li className="flags">{order.speed === 'express' && <b>Express</b>}{order.wrap && <b>Gift wrap</b>}{order.note && <small>&ldquo;{order.note}&rdquo;</small>}</li>}</ul>
      <strong>{money(order.total)}</strong>
      <Status value={order.status} />
      <div className="acts">
        {asking ? <><span>Cancel and refund?</span><button type="button" className="danger" disabled={busy} onClick={() => go('cancelled')}>Yes, cancel</button><button type="button" className="link" onClick={() => setAsking(false)}>No</button></> : (
          <>{next && <button type="button" className="other" disabled={busy} onClick={() => go(next)}>{DO[next]}</button>}{NEXT[order.status].includes('cancelled') && <button type="button" className="link" onClick={() => setAsking(true)}>Cancel</button>}</>
        )}
      </div>
    </li>
  )
}
