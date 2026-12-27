import { SHIPPING, money } from '../../../shared/shop.js'
import { DEMO, api } from '../api/index.js'
import { Field, useForm } from '../components/Form.jsx'
import { useTitle } from '../use-title.js'

const SIZES = [['XS', '34', '80 to 84', '62 to 66'], ['S', '36', '85 to 89', '67 to 71'], ['M', '38 to 40', '90 to 96', '72 to 78'], ['L', '42', '97 to 103', '79 to 85'], ['XL', '44', '104 to 111', '86 to 94']]

export function Help() {
  useTitle('Help')
  const form = useForm({ name: '', email: '', message: '' }, api.contact)
  return (
    <section className="page first help">
      <div>
        <h1>Help</h1>
        <h2>Delivery</h2>
        <p>{money(SHIPPING.price)} for every order, free from {money(SHIPPING.freeFrom)}. We pack on working days, and it takes 2 to 5 working days after that.</p>
        <h2>Returns</h2>
        <p>Send it back within 30 days, unworn and with its label. The money goes back to the card you paid with.</p>
        <h2>Sizes</h2>
        <div className="table"><table>
          <caption>Measure over your underwear, in centimeters. Between two sizes, take the larger one.</caption>
          <thead><tr><th scope="col">Size</th><th scope="col">EU</th><th scope="col">Chest</th><th scope="col">Waist</th></tr></thead>
          <tbody>{SIZES.map(([size, ...rest]) => <tr key={size}><th scope="row">{size}</th>{rest.map((value, index) => <td key={index}>{value}</td>)}</tr>)}</tbody>
        </table></div>
        <p>Trousers use the waist in inches: 26 is 66 cm, 30 is 76 cm, 34 is 86 cm.</p>
      </div>
      <form className="panel" onSubmit={form.submit} noValidate>
        <h2>Write to us</h2>
        {form.done ? <p role="status">{DEMO ? 'In the real shop this would now be in the owner\'s inbox. The demo sends nothing.' : 'Thank you. We answer within two working days.'}</p> : (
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
