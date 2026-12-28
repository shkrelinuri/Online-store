import { money } from '../../../shared/shop.js'

export const Price = ({ product: { price, was } }) => (was ? <span className="price-now"><b>{money(price)}</b> <s aria-label={`Before ${money(was)}`}>{money(was)}</s></span> : <span className="price-now">{money(price)}</span>)
export const percent = ({ price, was }) => (was ? `-${Math.round((1 - price / was) * 100)}%` : '')
