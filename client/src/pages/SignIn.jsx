import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { DEMO, api } from '../api/index.js'
import { Field, useForm } from '../components/Form.jsx'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

export function SignIn() {
  const { user, setUser } = useShop()
  const [isNew, setIsNew] = useState(false)
  const navigate = useNavigate()
  useTitle('Sign in')
  const form = useForm({ name: '', email: '', password: '' }, async (values) => setUser(await (isNew ? api.signUp(values) : api.signIn(values))))
  if (DEMO) {
    const enter = async (role) => { setUser(await api.become(role)); navigate(role === 'owner' ? '/owner' : '/account') }
    return (
      <section className="page narrow">
        <p className="kicker">Welcome</p>
        <h1>Come <em>on in.</em></h1>
        <p className="lead">The demo has no passwords, so just pick a side. The real shop has sign-up and sign-in with email.</p>
        <div className="row"><button type="button" className="main" onClick={() => enter('customer')}>A customer</button><button type="button" className="other" onClick={() => enter('owner')}>The owner</button></div>
      </section>
    )
  }
  if (user) return <Navigate to="/account" replace />
  return (
    <section className="page narrow">
      <p className="kicker">{isNew ? 'Make an account' : 'Welcome back'}</p>
      <h1>{isNew ? <>Join <em>us.</em></> : <>Sign <em>in.</em></>}</h1>
      <p className="lead">{isNew ? 'See your orders and save your addresses.' : 'You can also order without an account.'}</p>
      <form onSubmit={form.submit} noValidate>
        {isNew && <Field label="Name" autoComplete="name" {...form.bind('name')} />}
        <Field label="Email" type="email" autoComplete="email" {...form.bind('email')} />
        <Field label="Password" type="password" autoComplete={isNew ? 'new-password' : 'current-password'} hint={isNew ? 'At least 10 characters.' : undefined} {...form.bind('password')} />
        {form.message && <p className="notice" role="alert">{form.message}</p>}
        <button type="submit" className="main" disabled={form.busy}>{isNew ? 'Create account' : 'Sign in'}</button>
      </form>
      <button type="button" className="link" onClick={() => setIsNew(!isNew)}>{isNew ? 'I already have an account' : 'I am new here'}</button>
    </section>
  )
}
