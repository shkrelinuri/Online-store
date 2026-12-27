import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { ShopError, check, checkAddress } from '../../../shared/shop.js'
import { signedIn } from '../middleware/session.js'
import { Order } from '../models/Order.js'
import { User } from '../models/User.js'

const shown = ({ name, email, role, addresses }) => ({ name, email, role, addresses })
const PERSON = { name: { label: 'your name', max: 80 }, email: { label: 'your email', email: true } }
const TAKEN = 'There is already an account with this email.'
// Compared when the email is unknown, so both cases take equally long.
const NOBODY = bcrypt.hashSync(crypto.randomUUID(), 12)

function checkPassword(value) {
  // bcrypt reads at most 72 bytes, so a longer one would be cut off without a word.
  if (typeof value !== 'string' || value.length < 10 || Buffer.byteLength(value) > 72) throw new ShopError(400, 'Some fields need another look.', { password: 'Use 10 to 72 characters.' })
  return value
}
const matches = async (user, password) => {
  const hash = user ? (await User.findById(user._id).select('+password')).password : NOBODY
  return (await bcrypt.compare(typeof password === 'string' ? password : '', hash)) && Boolean(user)
}
const unique = async (work) => { try { return await work() } catch (error) { if (error.code === 11000) throw new ShopError(409, TAKEN, { email: TAKEN }); throw error } }

export function accountRoutes({ session, slow }) {
  const routes = Router()

  routes.post('/signup', slow, async (request, response) => {
    const person = check(request.body, PERSON)
    const password = await bcrypt.hash(checkPassword(request.body.password), 12)
    const user = await unique(() => User.create({ ...person, password }))
    session.start(response, user)
    response.status(201).json({ user: shown(user) })
  })
  routes.post('/login', slow, async (request, response) => {
    const { email } = check(request.body, { email: PERSON.email })
    const user = await User.findOne({ email })
    if (!(await matches(user, request.body.password))) throw new ShopError(401, 'The email or password is not right.')
    session.start(response, user)
    response.json({ user: shown(user) })
  })
  routes.post('/logout', (_request, response) => { session.end(response); response.status(204).end() })
  routes.get('/', (request, response) => response.json({ user: request.user ? shown(request.user) : null }))

  routes.use(signedIn)
  routes.patch('/', async (request, response) => {
    Object.assign(request.user, check(request.body, PERSON))
    await unique(() => request.user.save())
    response.json({ user: shown(request.user) })
  })
  routes.put('/password', slow, async (request, response) => {
    if (!(await matches(request.user, request.body.current))) throw new ShopError(400, 'Some fields need another look.', { current: 'This is not your current password.' })
    request.user.password = await bcrypt.hash(checkPassword(request.body.password), 12)
    request.user.session += 1
    await request.user.save()
    session.start(response, request.user)
    response.status(204).end()
  })
  routes.post('/addresses', async (request, response) => {
    if (request.user.addresses.length >= 10) throw new ShopError(400, 'You can save up to 10 addresses.')
    request.user.addresses.push({ ...checkAddress(request.body), id: crypto.randomUUID() })
    await request.user.save()
    response.status(201).json({ user: shown(request.user) })
  })
  routes.delete('/addresses/:id', async (request, response) => {
    request.user.addresses = request.user.addresses.filter(({ id }) => id !== request.params.id)
    await request.user.save()
    response.json({ user: shown(request.user) })
  })
  routes.delete('/', slow, async (request, response) => {
    if (!(await matches(request.user, request.body?.password))) throw new ShopError(400, 'Some fields need another look.', { password: 'This is not your password.' })
    // A shop has to keep its orders, but they no longer point to a person's account.
    await Order.updateMany({ userId: String(request.user._id) }, { $set: { userId: null } })
    await request.user.deleteOne()
    session.end(response)
    response.status(204).end()
  })
  return routes
}
