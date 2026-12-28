import { Link } from 'react-router-dom'
import { NAME } from '../../../shared/brand.js'
import { Arrow } from '../components/Arrow.jsx'
import { DEMO } from '../api/index.js'
import { useTitle } from '../use-title.js'

export function About() {
  useTitle('About')
  return (
    <section className="page contact">
      <div>
        <p className="kicker">About</p>
        <h1>A made&#8209;up shop<br /><em>that works.</em></h1>
        <p className="lead">{NAME} doesn't sell anything. The name is Albanian for the coast. Nuri Shkreli built it to show how a small online shop works from both sides, for the customer and for the owner.</p>
        <a className="text-link" href="https://github.com/shkrelinuri/Online-store">See the code <Arrow /></a>
      </div>
      <div className="panel">
        <h2>Things to try</h2>
        <ul className="details">
          <li>Buy the relaxed blazer in Oat, XS. There are only 2.</li>
          <li>Order it{DEMO && ' with the pretend payment'} and follow the order.</li>
          <li>Go to the owner side, mark the order as packed, and look at it again as the customer.</li>
          <li>Type WELCOME10 in the bag and tick gift wrap.</li>
          <li>Tap the dots in the <Link to="/lookbook">lookbook</Link>.</li>
          <li>Cancel an order as the owner and see the pieces come back in stock.</li>
          <li>Add a piece of your own, with a photo, colours and sizes.</li>
        </ul>
        <Link className="main" to="/shop">Go to the shop</Link>
      </div>
    </section>
  )
}
