import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { COUNTRIES, money } from '../../../shared/shop.js'
import { DEMO, api } from '../api/index.js'
import { Arrow } from '../components/Arrow.jsx'
import { AddressFields, Field, useForm } from '../components/Form.jsx'
import { Status, day } from '../components/OrderBits.jsx'
import { Picture } from '../components/Picture.jsx'
import { ProductCard } from '../components/ProductCard.jsx'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

const TABS = { overview: ['Overview', <>Welcome <em>back.</em></>], orders: ['Order history', <>Order <em>history.</em></>], saved: ['Favourites', <>Saved <em>pieces.</em></>], details: ['Personal details', <>Personal <em>details.</em></>], sizes: ['Your sizes', <>Your <em>sizes.</em></>], addresses: ['Addresses', <>Your <em>addresses.</em></>], ...(!DEMO && { security: ['Security', <>Your <em>security.</em></>] }) }

export function Account() {
  const { user, setUser, saved, products } = useShop()
  const [params] = useSearchParams()
  const [orders, setOrders] = useState(null)
  const [problem, setProblem] = useState('')
  const navigate = useNavigate()
  const tab = TABS[params.get('tab')] ? params.get('tab') : 'overview'
  useTitle(TABS[tab][0])
  useEffect(() => { if (user) api.orders().then(setOrders).catch((error) => setProblem(error.message)) }, [Boolean(user)])
  if (user === undefined) return <p className="page" role="status">Loading</p>
  if (!user) return <Navigate to="/sign-in" replace />
  const leave = async () => { await api.signOut(); setUser(null); navigate('/') }
  const counts = { orders: orders?.length, saved: saved.length, addresses: user.addresses.length }
  const kept = (products ?? []).filter(({ slug, active }) => active && saved.includes(slug))
  return (
    <section className="account">
      <aside>
        <div className="who"><span className="avatar" aria-hidden="true">{user.name[0]}</span><b>{user.name}</b><small>{user.email}</small></div>
        <nav aria-label="Your account">{Object.entries(TABS).map(([id, [label]]) => <Link key={id} to={id === 'overview' ? '/account' : `/account?tab=${id}`} aria-current={tab === id ? 'page' : undefined}>{label} <small>{counts[id]}</small></Link>)}</nav>
        <button type="button" className="link" onClick={leave}>Log out</button>
      </aside>
      <div className="account-page">
        <p className="kicker">Your account</p>
        <h1>{TABS[tab][1]}</h1>
        {problem && <p className="notice" role="alert">{problem}</p>}
        {tab === 'overview' && (
          <div className="stats">
            {[['Orders', counts.orders, 'orders', 'See your orders'], ['Saved pieces', counts.saved, 'saved', 'View favourites'], ['Addresses', counts.addresses, 'addresses', 'Manage addresses']].map(([label, count, id, action]) => <div key={id}><span>{label}</span><strong>{count ?? 0}</strong><Link className="text-link" to={`/account?tab=${id}`}>{action} <Arrow /></Link></div>)}
            {orders?.length > 0 && <div className="wide"><h2>Your latest <em>order.</em></h2><OrderList orders={orders.slice(0, 1)} /></div>}
          </div>
        )}
        {tab === 'orders' && (orders?.length === 0 ? <div className="empty"><h3>No orders yet.</h3><p>Your orders show up here after checkout.</p><Link className="main" to="/shop">Start shopping</Link></div> : <OrderList orders={orders ?? []} />)}
        {tab === 'saved' && (kept.length ? <ul className="grid">{kept.map((product) => <ProductCard key={product.slug} product={product} />)}</ul> : <div className="empty"><h3>Nothing saved yet.</h3><p>Tap the heart on a piece to keep it here.</p><Link className="main" to="/shop">See all pieces</Link></div>)}
        {tab === 'details' && <Details />}
        {tab === 'sizes' && <Sizes />}
        {tab === 'addresses' && <Addresses />}
        {tab === 'security' && <div className="two"><Password /><Leave /></div>}
      </div>
    </section>
  )
}

const OrderList = ({ orders }) => (
  <ul className="orders">
    {orders.map((order) => (
      <li key={order.number}>
        <Link to={`/order/${order.number}`}>
          <span className="thumbs">{order.lines.slice(0, 3).map((line) => <span key={line.variant + line.slug} className="frame"><Picture item={line} /></span>)}</span>
          <span><b>{order.number}</b><small>{day(order.createdAt)}</small></span>
          <Status value={order.status} />
          <strong>{money(order.total)}</strong>
        </Link>
      </li>
    ))}
  </ul>
)

function Details() {
  const { user, setUser } = useShop()
  const form = useForm({ name: user.name, email: user.email }, async (values) => setUser(await api.saveProfile(values)))
  return (
    <form className="slim" onSubmit={form.submit} noValidate>
      <Field label="Name" autoComplete="name" {...form.bind('name')} />
      <Field label="Email" type="email" autoComplete="email" {...form.bind('email')} />
      <Result form={form} done="Saved" />
      <button type="submit" className="other" disabled={form.busy}>Save details</button>
    </form>
  )
}

const KINDS = { clothes: ['Clothes', ['XS', 'S', 'M', 'L', 'XL']], waist: ['Trousers, waist in inches', ['26', '28', '30', '32', '34', '36', '38']], shoes: ['Shoes, EU', ['39', '40', '41', '42', '43', '44', '45']] }
function Sizes() {
  const { sizes, setSizes } = useShop()
  return (
    <div className="my-sizes">
      <p className="lead">Pick them once, and we choose them for you on every piece. They stay in this browser.</p>
      {Object.entries(KINDS).map(([kind, [label, names]]) => <div key={kind} className="choice"><h2 id={kind}>{label}</h2><div className="sizes" role="group" aria-labelledby={kind}>{names.map((name) => <button key={name} type="button" aria-pressed={sizes[kind] === name} onClick={() => setSizes((now) => ({ ...now, [kind]: now[kind] === name ? undefined : name }))}>{name}</button>)}</div></div>)}
    </div>
  )
}

const BLANK = { recipient: '', line1: '', city: '', postalCode: '', country: '' }
function Addresses() {
  const { user, setUser } = useShop()
  const [adding, setAdding] = useState(false)
  const form = useForm(BLANK, async (values) => { setUser(await api.addAddress(values)); form.setValues(BLANK); setAdding(false) })
  return (
    <div>
      <ul className="places">{user.addresses.map((address) => <li key={address.id}><span><b>{address.recipient}</b>{address.line1}, {address.postalCode} {address.city}, {address.country}</span><button type="button" className="link" aria-label={`Remove ${address.line1}`} onClick={async () => setUser(await api.removeAddress(address.id))}>Remove</button></li>)}</ul>
      {!user.addresses.length && !adding && <p>None saved yet.</p>}
      {adding ? (
        <form onSubmit={form.submit} noValidate>
          <AddressFields form={form} countries={COUNTRIES} />
          <Result form={form} />
          <div className="row"><button type="submit" className="other" disabled={form.busy}>Save address</button><button type="button" className="link" onClick={() => setAdding(false)}>Cancel</button></div>
        </form>
      ) : <button type="button" className="other" onClick={() => setAdding(true)}>Add an address</button>}
    </div>
  )
}

function Password() {
  const form = useForm({ current: '', password: '' }, async (values) => { await api.changePassword(values); form.setValues({ current: '', password: '' }) })
  return (
    <form onSubmit={form.submit} noValidate>
      <h2>Change password</h2>
      <Field label="Current password" type="password" autoComplete="current-password" {...form.bind('current')} />
      <Field label="New password" type="password" autoComplete="new-password" hint="At least 10 characters. Other devices are signed out." {...form.bind('password')} />
      <Result form={form} done="Password changed" />
      <button type="submit" className="other" disabled={form.busy}>Change password</button>
    </form>
  )
}

function Leave() {
  const { setUser } = useShop()
  const [asking, setAsking] = useState(false)
  const form = useForm({ password: '' }, async (values) => { await api.deleteAccount(values); setUser(null) })
  return (
    <form onSubmit={form.submit} noValidate>
      <h2>Delete account</h2>
      <p>Your details and addresses are deleted. Orders stay with the shop, without your account.</p>
      {asking ? <><Field label="Your password" type="password" autoComplete="current-password" {...form.bind('password')} /><Result form={form} /><div className="row"><button type="submit" className="danger" disabled={form.busy}>Delete my account</button><button type="button" className="link" onClick={() => setAsking(false)}>Keep it</button></div></> : <button type="button" className="other" onClick={() => setAsking(true)}>Delete account</button>}
    </form>
  )
}

const Result = ({ form, done }) => (form.message ? <p className="notice" role="alert">{form.message}</p> : done && form.done ? <p className="saved" role="status">{done}</p> : null)
