import { Link } from 'react-router-dom'
import { Arrow } from '../components/Arrow.jsx'
import { NAME } from '../../../shared/brand.js'
import { useTitle } from '../use-title.js'
import { Photo } from '../components/Picture.jsx'
import { own } from '../photos.js'
import { JOURNAL } from './Home.jsx'

export function Journal() {
  useTitle('A slower way to dress')
  return (
    <article className="page story">
      <div className="frame"><Photo className="photo" from={[JOURNAL, own('journal')]} alt="A woman in a red sweater in front of a pale wall" /></div>
      <div>
        <p className="kicker">The journal</p>
        <h1>A slower<br /><em>way to dress.</em></h1>
        <p>Most wardrobes are full, and most mornings start with nothing to wear. The problem is rarely the number of clothes. It is that they were bought one by one, for one evening, without the rest in mind.</p>
        <p>At {NAME} the pieces are made to meet each other. The blazer goes over the slip dress and over the tank. The overshirt goes with the wide-leg trouser. The scarf goes with everything. Pick any three and you are dressed.</p>
        <p>So buy one, wear it for a month, and see what you still miss. It is often less than you think.</p>
        <Link className="text-link" to="/shop">See all pieces <Arrow /></Link>
      </div>
    </article>
  )
}
