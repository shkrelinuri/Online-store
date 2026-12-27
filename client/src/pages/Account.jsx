import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { COUNTRIES, money } from '../../../shared/shop.js'
import { DEMO, api } from '../api/index.js'
import { AddressFields, Field, useForm } from '../components/Form.jsx'
import { Garment } from '../components/Garment.jsx'
import { Status, day } from '../components/OrderBits.jsx'
import { plateOf } from '../components/ProductCard.jsx'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

export function Account() {
  const { user, setUser } = useShop()
  const [orders, setOrders] = useState(null)
  const [problem, setProblem] = useState('')
  const navigate = useNavigate()
  useTitle('Your account')
  useEffect(() => { if (user) api.orders().then(setOrders).catch((error) => setProblem(error.message)) }, [Boolean(user)])
  if (user === undefined) return <p className="page" role="status">Loading</p>
  if (!user) return <Navigate to="/sign-in" replace />
  const leave = async () => { await api.signOut(); setUser(null); navigate('/') }
  return (
    <section className="page first">
      <div className="head"><h1>Hello, {user.name.split(' ')[0]}</h1><button type="button" className="link" onClick={leave}>Sign out</button></div>
      <h2>Your orders</h2>
      {problem && <p className="notice" role="alert">{problem}</p>}
      {orders?.length === 0 && <p>Nothing yet. Your orders will show up here.</p>}
      <ul className="orders">
        {orders?.map((order) => (
          <li key={order.number}>
            <Link to={`/order/${order.number}`}>
              <span className="thumbs">{order.lines.slice(0, 3).map((line) => <span key={line.variant + line.slug} className={plateOf(line.slug)}><Garment shape={line.garment} color={line.hex} /></span>)}</span>
              <span><b>{order.number}</b><small>{day(order.createdAt)}</small></span>
              <Status value={order.status} />
              <strong>{money(order.total)}</strong>
            </Link>
          </li>
        ))}
      </ul>
      <div className="settings"><Details /><Addresses />{!DEMO && <><Password /><Leave /></>}</div>
    </section>
  )
}

function Details() {
  const { user, setUser } = useShop()
  const form = useForm({ name: user.name, email: user.email }, async (values) => setUser(await api.saveProfile(values)))
  return (
    <form onSubmit={form.submit} noValidate>
      <h2>Your details</h2>
      <Field label="Name" autoComplete="name" {...form.bind('name')} />
      <Field label="Email" type="email" autoComplete="email" {...form.bind('email')} />
      <Result form={form} done="Saved" />
      <button type="submit" className="other" disabled={form.busy}>Save details</button>
    </form>
  )
}

const BLANK = { recipient: '', line1: '', city: '', postalCode: '', country: '' }
function Addresses() {
  const { user, setUser } = useShop()
  const [adding, setAdding] = useState(false)
  const form = useForm(BLANK, async (values) => { setUser(await api.addAddress(values)); form.setValues(BLANK); setAdding(false) })
  return (
    <div>
      <h2>Your addresses</h2>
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
