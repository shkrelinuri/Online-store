import { Link } from 'react-router-dom'
import { Arrow } from '../components/Arrow.jsx'
import { useTitle } from '../use-title.js'
import { Catalogue } from './Shop.jsx'

const HERO = 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&q=80&w='
export const JOURNAL = 'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=1200&q=80'
const STRIP = [['New arrivals', '?part=New+arrivals'], ['Clothing', '?part=Clothing'], ['Accessories', '?part=Accessories'], ['The edit', '']]

export function Home() {
  useTitle('')
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="kicker">Made for every day</p>
          <h1>Things to<br /><em>live in.</em></h1>
          <p>Thoughtful clothes for your everyday. Made with good materials, considered details, and a little room to breathe.</p>
          <Link className="text-link" to="/shop">Explore the collection <Arrow /></Link>
        </div>
        <div className="hero-image">
          <img src={`${HERO}1400`} srcSet={`${HERO}800 800w, ${HERO}1400 1400w, ${HERO}2000 2000w`} sizes="(max-width: 760px) 100vw, 56vw" alt="A woman in a long checked blazer on a shopping street" fetchPriority="high" />
          <span>Quiet confidence</span>
        </div>
      </section>
      <nav className="strip" aria-label="Categories">{STRIP.map(([name, search]) => <Link key={name} to={`/shop${search}`}>{name} <Arrow /></Link>)}</nav>
      <Catalogue home />
      <section className="editorial">
        <div className="editorial-image"><img src={JOURNAL} alt="A woman in a red sweater in front of a pale wall" loading="lazy" /></div>
        <div className="editorial-copy">
          <p className="kicker">The journal</p>
          <h2>A slower<br /><em>way to dress.</em></h2>
          <p>Less, but better. How nine pieces can be a whole wardrobe.</p>
          <Link className="text-link" to="/journal">Read the story <Arrow /></Link>
        </div>
      </section>
    </>
  )
}
