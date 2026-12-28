import { SPEEDS } from '../../../shared/shop.js'

export const STATUS = { pending: 'Waiting for payment', paid: 'Paid', packed: 'Packed', shipped: 'On its way', delivered: 'Delivered', cancelled: 'Cancelled' }
export const day = (date) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
export const moment = (date) => new Date(date).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
export const Status = ({ value }) => <span className={`status ${value}`}>{STATUS[value]}</span>

/** Working days from now. Packing takes one. */
const later = (days) => { const date = new Date(); for (let left = days + 1; left > 0;) { date.setDate(date.getDate() + 1); if (date.getDay() % 6) left -= 1 } return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) }
export const arrives = (speed) => { const [first, last] = SPEEDS[speed].days; return `between ${later(first)} and ${later(last)}` }
