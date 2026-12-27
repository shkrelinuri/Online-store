import { Router } from 'express'
import { owner } from '../middleware/session.js'

export function productRoutes({ shop }) {
  const routes = Router()
  const isOwner = (request) => request.user?.role === 'owner'
  routes.get('/', async (request, response) => response.json(await shop.products({ all: isOwner(request) })))
  routes.get('/:slug', async (request, response) => response.json(await shop.product(request.params.slug, { all: isOwner(request) })))
  routes.post('/', owner, async (request, response) => response.status(201).json(await shop.addProduct(request.body ?? {})))
  routes.patch('/:slug', owner, async (request, response) => response.json(await shop.changeProduct(request.params.slug, request.body ?? {})))
  return routes
}
