import { Link } from 'react-router-dom'
import { NAME } from '../../../shared/brand.js'
import { DEMO, api } from '../api/index.js'
import { Arrow } from '../components/Arrow.jsx'
import { Field, useForm } from '../components/Form.jsx'
import { useTitle } from '../use-title.js'

export function Contact() {
  useTitle('Contact')
  const form = useForm({ name: '', email: '', message: '' }, api.contact)
  return (
    <section className="page contact">
      <div>
        <p className="kicker">We would love to hear from you</p>
        <h1>Let's talk<br /><em>good things.</em></h1>
        <p className="lead">Questions about a piece, an order, or the world behind {NAME}? Send us a note and we get back to you within two working days.</p>
        <Link className="text-link" to="/help">Delivery, returns and sizes <Arrow /></Link>
      </div>
      <form className="panel" onSubmit={form.submit} noValidate>
        {form.done ? <div role="status"><h2>Thank you.</h2><p>{DEMO ? 'In the real shop your note would now be in the owner\'s inbox. The demo sends nothing.' : 'We have your note and will be in touch soon.'}</p></div> : (
          <>
            <Field label="Name" autoComplete="name" {...form.bind('name')} />
            <Field label="Email" type="email" autoComplete="email" {...form.bind('email')} />
            <Field label="Message" lines={6} {...form.bind('message')} />
            {form.message && <p className="notice" role="alert">{form.message}</p>}
            <button type="submit" className="main" disabled={form.busy}>Send message</button>
          </>
        )}
      </form>
    </section>
  )
}
