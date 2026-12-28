import { Link } from 'react-router-dom'
import { SHIPPING, SPEEDS, money } from '../../../shared/shop.js'
import { SizeGuide } from '../components/SizeGuide.jsx'
import { useTitle } from '../use-title.js'

export function Help() {
  useTitle('Help')
  return (
    <section className="page help">
      <div>
        <p className="kicker">Help</p>
        <h1>Good <em>to know.</em></h1>
        <h2>Delivery</h2>
        <p>{money(SHIPPING.price)} for every order, free from {money(SHIPPING.freeFrom)}. We pack on working days, and it takes 2 to 5 working days after that. Express costs {money(SPEEDS.express.price)} and takes 1 to 2.</p>
        <h2>Returns</h2>
        <p>Send it back within 30 days, unworn and with its label. The money goes back to the card you paid with.</p>
        <h2 id="sizes">Sizes</h2>
        <SizeGuide all />
        <h2>Discount codes</h2>
        <p>WELCOME10 takes 10% off any order. COAST15 takes 15% off from $300. One code for each order, and it works on the sale too.</p>
        <h2>Gift wrap</h2>
        <p>Tick it in your bag and write a note. We leave the prices out of the box.</p>
        <h2>Something else?</h2>
        <p><Link to="/contact">Write to us</Link> and we answer within two working days.</p>
      </div>
    </section>
  )
}
