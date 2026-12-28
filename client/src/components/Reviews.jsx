import { useState } from 'react'
import { useKept } from '../use-kept.js'
import { Dialog } from './Dialog.jsx'
import { Field, useForm } from './Form.jsx'
import { day } from './OrderBits.jsx'

const Stars = ({ value }) => <span className="stars" role="img" aria-label={`${value} of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <svg key={star} viewBox="0 0 24 24" className={star <= Math.round(value) ? 'full' : undefined} aria-hidden="true"><path d="m12 2.8 2.8 6 6.5.8-4.8 4.5 1.2 6.5L12 17.4l-5.7 3.2 1.2-6.5L2.7 9.6l6.5-.8Z" /></svg>)}</span>

/** Reviews stay in the browser of the person who wrote them. There are none to start with, because invented ones would be a lie. */
export function Reviews({ product }) {
  const [all, setAll] = useKept('reviews', {})
  const [writing, setWriting] = useState(false)
  const list = all[product.slug] ?? []
  const average = list.reduce((sum, { stars }) => sum + stars, 0) / list.length
  const form = useForm({ stars: 0, name: '', text: '' }, async (values) => {
    const fields = {}
    if (!values.stars) fields.stars = 'Choose 1 to 5 stars.'
    if (!values.name.trim()) fields.name = 'Fill in your name.'
    if (!values.text.trim()) fields.text = 'Write a few words.'
    if (Object.keys(fields).length) throw Object.assign(new Error(''), { fields })
    setAll((now) => ({ ...now, [product.slug]: [{ stars: values.stars, name: values.name.trim().slice(0, 60), text: values.text.trim().slice(0, 800), at: new Date().toISOString() }, ...list] }))
    form.setValues({ stars: 0, name: '', text: '' })
    setWriting(false)
  })
  return (
    <section className="page reviews">
      <div className="head"><h2>What people <em>say.</em></h2><button type="button" className="other" onClick={() => setWriting(true)}>Write a review</button></div>
      {list.length ? (
        <>
          <p className="average"><Stars value={average} /> {average.toFixed(1)} from {list.length} {list.length === 1 ? 'review' : 'reviews'}, kept only in your browser</p>
          <ul>{list.map((review) => <li key={review.at}><Stars value={review.stars} /><p>{review.text}</p><small>{review.name}, {day(review.at)}</small></li>)}</ul>
        </>
      ) : <p className="lead">No reviews yet. Yours can be the first.</p>}
      <Dialog open={writing} onClose={() => setWriting(false)} label="Write a review" className="reading">
        <h2>Your <em>review.</em></h2>
        <form onSubmit={form.submit} noValidate>
          <fieldset className="rate"><legend>Stars for the {product.name}</legend><div>{[1, 2, 3, 4, 5].map((star) => <label key={star} className={star <= form.values.stars ? 'full' : undefined}><input type="radio" name="stars" checked={form.values.stars === star} onChange={() => form.set('stars', star)} aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`} /><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.8 6 6.5.8-4.8 4.5 1.2 6.5L12 17.4l-5.7 3.2 1.2-6.5L2.7 9.6l6.5-.8Z" /></svg></label>)}</div>{form.fields.stars && <p className="wrong">{form.fields.stars}</p>}</fieldset>
          <Field label="Name" {...form.bind('name')} />
          <Field label="How is it?" lines={4} hint="Fit, material, how you wear it." {...form.bind('text')} />
          <button type="submit" className="main">Add my review</button>
        </form>
      </Dialog>
    </section>
  )
}
