import { ShopError } from '../../../shared/shop.js'

export const notFound = () => { throw new ShopError(404, 'There is nothing at this address.') }

// Express knows an error handler by its four parameters.
// eslint-disable-next-line no-unused-vars
export function errors(error, _request, response, _next) {
  if (error instanceof ShopError) return response.status(error.status).json({ message: error.message, fields: error.fields })
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') return response.status(400).json({ message: 'The request could not be read.' })
  // Details stay in the log. Visitors get no clues about the inside.
  console.error(error)
  return response.status(500).json({ message: 'Something went wrong on our side. Try again in a minute.' })
}
