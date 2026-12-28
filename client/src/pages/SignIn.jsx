import { siApple, siFacebook, siGoogle } from 'simple-icons'
import { useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { DEMO, api } from '../api/index.js'
import { Field, useForm } from '../components/Form.jsx'
import { Photo } from '../components/Picture.jsx'
import { own } from '../photos.js'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

const PHOTO = 'https://images.unsplash.com/photo-1773955130654-88b0f92118d2?auto=format&fit=crop&w=1200&q=80'
const PROVIDERS = [['Google', siGoogle], ['Apple', siApple], ['Facebook', siFacebook]]
const CODES = ['+355 Albania', '+383 Kosovo', '+389 North Macedonia', '+382 Montenegro', '+39 Italy', '+30 Greece', '+49 Germany', '+41 Switzerland', '+44 United Kingdom', '+1 United States']
const HEADS = {
  in: ['Welcome back', <>Sign <em>in.</em></>, 'See your orders and the pieces you saved.'],
  up: ['Make an account', <>Join <em>us.</em></>, 'Save your favourites, your sizes and your addresses.'],
  code: ['No password needed', <>Get a <em>code.</em></>, 'We send six numbers to your email. They work once.'],
  phone: ['No password needed', <>Use your <em>phone.</em></>, 'We send six numbers in a text message.'],
  digits: ['Almost there', <>Type the <em>code.</em></>, 'Six numbers. Look in your spam folder too.'],
  forgot: ['It happens', <>New <em>password.</em></>, 'Type your email and we send a link to choose a new one.'],
}
/** 0 to 4. Length counts most. */
const strength = (word) => Math.min(4, Math.floor(word.length / 5) + (/[^a-z]/i.test(word) && word.length > 5 ? 1 : 0))
const WORDS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']

/**
 * The look of every way to sign in. Only email and password work, and only with the server.
 * The other ways, and all of them in the demo, show a note instead. Nothing that is typed is sent or kept.
 */
export function SignIn() {
  const { user, setUser } = useShop()
  const navigate = useNavigate()
  const [view, setView] = useState('in')
  const [note, setNote] = useState('')
  useTitle(view === 'up' ? 'Create an account' : 'Sign in')
  const go = (next) => { setNote(''); setView(next) }
  const later = (way) => setNote(`Signing in with ${way} is only design for now, so nothing happened and nothing was kept.`)
  const enter = async (role) => { setUser(await api.become(role)); navigate(role === 'owner' ? '/owner' : '/account') }
  if (user && !DEMO) return <Navigate to="/account" replace />
  const [kicker, title, text] = HEADS[view]
  return (
    <section className="sign">
      <div className="sign-photo" aria-hidden="true"><Photo from={[PHOTO, own('cotton-trench')]} alt="" /></div>
      <div className="sign-panel">
        {!['in', 'up'].includes(view) && <button type="button" className="link" onClick={() => go('in')}>Back to all ways to sign in</button>}
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
        <p className="lead">{text}</p>
        {note && <div className="notice" role="alert"><p>{note}</p>{DEMO && <div className="row"><button type="button" className="link" onClick={() => enter('customer')}>Go in as a customer</button><button type="button" className="link" onClick={() => enter('owner')}>Go in as the owner</button></div>}</div>}
        {['in', 'up'].includes(view) && (
          <>
            <div className="tabs" role="group" aria-label="Sign in or create an account"><button type="button" aria-pressed={view === 'in'} onClick={() => go('in')}>Sign in</button><button type="button" aria-pressed={view === 'up'} onClick={() => go('up')}>Create account</button></div>
            <div className="providers">{PROVIDERS.map(([name, { path }]) => <button key={name} type="button" onClick={() => later(name)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>Continue with {name}</button>)}</div>
            <div className="ways">
              <button type="button" onClick={() => go('code')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 7 9-7" /></svg>Email code</button>
              <button type="button" onClick={() => go('phone')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2.5h10v19H7zM11 18.5h2" /></svg>Phone</button>
              <button type="button" onClick={() => later('a passkey')}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="9" r="4.5" /><path d="M11.500 12 20 20.500M16 16.500l2.500-2.500" /></svg>Passkey</button>
            </div>
            <p className="or"><span>or with email and password</span></p>
            <WithPassword key={view} isNew={view === 'up'} onLater={() => later('email')} onForgot={() => go('forgot')} />
            <button type="button" className="link" onClick={() => navigate('/shop')}>Go on without an account</button>
          </>
        )}
        {view === 'code' && <Simple label="Email" type="email" button="Send me a code" onSend={() => go('digits')} />}
        {view === 'forgot' && <Simple label="Email" type="email" button="Send the link" onSend={() => later('a new password')} />}
        {view === 'phone' && <Simple label="Phone number" type="tel" button="Send me a code" onSend={() => go('digits')} before={<div className="field"><label htmlFor="land">Country</label><select id="land">{CODES.map((code) => <option key={code}>{code}</option>)}</select></div>} />}
        {view === 'digits' && <Digits onDone={() => later('a code')} />}
      </div>
    </section>
  )
}

function Simple({ label, type, button, onSend, before }) {
  const form = useForm({ value: '' }, async ({ value }) => {
    if (value.trim().length < 5) throw Object.assign(new Error(''), { fields: { value: `Fill in your ${label.toLowerCase()}.` } })
    onSend()
  })
  return <form onSubmit={form.submit} noValidate>{before}<Field label={label} type={type} {...form.bind('value')} /><button type="submit" className="main">{button}</button></form>
}

function Digits({ onDone }) {
  const boxes = useRef([])
  const [digits, setDigits] = useState(Array(6).fill(''))
  const put = (at, value) => {
    const numbers = value.replace(/\D/g, '')
    if (value && !numbers) return
    const next = [...digits]
    if (!numbers) next[at] = ''
    // A pasted code fills all boxes.
    else [...numbers].slice(0, 6 - at).forEach((number, index) => { next[at + index] = number })
    setDigits(next)
    if (numbers) boxes.current[Math.min(5, at + numbers.length)]?.focus()
  }
  return (
    <form onSubmit={(event) => { event.preventDefault(); onDone() }}>
      <div className="digits" role="group" aria-label="Six numbers">{digits.map((digit, at) => <input key={at} ref={(box) => { boxes.current[at] = box }} type="text" inputMode="numeric" autoComplete="off" aria-label={`Number ${at + 1}`} value={digit} onFocus={(event) => event.target.select()} onChange={(event) => put(at, event.target.value.length === 2 && digit ? event.target.value.replace(digit, '') || digit : event.target.value)} onKeyDown={(event) => { if (event.key === 'Backspace' && !digit) boxes.current[at - 1]?.focus() }} />)}</div>
      <button type="submit" className="main" disabled={digits.some((digit) => !digit)}>Sign in</button>
    </form>
  )
}

function WithPassword({ isNew, onLater, onForgot }) {
  const { setUser } = useShop()
  const [seen, setSeen] = useState(false)
  const form = useForm({ name: '', email: '', password: '' }, async (values) => {
    if (DEMO) { form.setValues({ name: '', email: '', password: '' }); onLater(); return }
    setUser(await (isNew ? api.signUp(values) : api.signIn(values)))
  })
  const { password } = form.values
  const level = strength(password)
  return (
    <form onSubmit={form.submit} noValidate>
      {isNew && <Field label="Name" autoComplete="name" {...form.bind('name')} />}
      <Field label="Email" type="email" autoComplete="email" {...form.bind('email')} />
      <div className="password"><Field label="Password" type={seen ? 'text' : 'password'} autoComplete={DEMO ? 'off' : isNew ? 'new-password' : 'current-password'} hint={DEMO ? 'This is a demo. Please don\'t type a real password.' : isNew ? 'At least 10 characters.' : undefined} {...form.bind('password')} /><button type="button" className="link" aria-pressed={seen} onClick={() => setSeen(!seen)}>{seen ? 'Hide' : 'Show'}</button></div>
      {isNew && password && <div className="strength"><div data-level={level}><i /><i /><i /><i /></div><span role="status">{WORDS[level]}</span></div>}
      {!isNew && <div className="row between"><label className="check"><input type="checkbox" defaultChecked />Keep me signed in</label><button type="button" className="link" onClick={onForgot}>Forgot your password?</button></div>}
      {form.message && <p className="notice" role="alert">{form.message}</p>}
      <button type="submit" className="main" disabled={form.busy}>{isNew ? 'Create account' : 'Sign in'}</button>
    </form>
  )
}
