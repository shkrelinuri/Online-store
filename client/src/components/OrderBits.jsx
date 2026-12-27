export const STATUS = { pending: 'Waiting for payment', paid: 'Paid', packed: 'Packed', shipped: 'On its way', delivered: 'Delivered', cancelled: 'Cancelled' }
export const day = (date) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
export const moment = (date) => new Date(date).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
export const Status = ({ value }) => <span className={`status ${value}`}>{STATUS[value]}</span>
