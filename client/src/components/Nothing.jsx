import { Link } from 'react-router-dom'

export function Nothing({ title = 'This page does not exist', children }) {
  return <section className="page narrow"><h1>{title}</h1><p className="lead">{children ?? 'The address may be old or mistyped.'}</p><Link className="main" to="/shop">See all pieces</Link></section>
}
