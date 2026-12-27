import jwt from 'jsonwebtoken'
import { ShopError } from '../../../shared/shop.js'
import { User } from '../models/User.js'

const COOKIE = 'session'
const WEEK = 7 * 24 * 60 * 60

/** The session sits in a cookie that scripts on the page can't read. */
export function sessions({ secret, secureCookies }) {
  const options = { httpOnly: true, sameSite: 'lax', secure: secureCookies, path: '/' }
  return {
    start: (response, user) => response.cookie(COOKIE, jwt.sign({ session: user.session }, secret, { subject: String(user._id), expiresIn: WEEK, algorithm: 'HS256' }), { ...options, maxAge: WEEK * 1000 }),
    end: (response) => response.clearCookie(COOKIE, options),
    /** Sets request.user when someone is signed in. */
    read: async (request, _response, next) => {
      const token = request.cookies[COOKIE]
      if (!token) return next()
      let content
      try { content = jwt.verify(token, secret, { algorithms: ['HS256'] }) } catch { return next() }
      const user = await User.findById(content.sub)
      if (user && user.session === content.session) request.user = user
      next()
    },
  }
}

export function signedIn(request, _response, next) {
  if (!request.user) throw new ShopError(401, 'Sign in first.')
  next()
}

export function owner(request, _response, next) {
  if (!request.user) throw new ShopError(401, 'Sign in first.')
  if (request.user.role !== 'owner') throw new ShopError(403, 'Only the owner of the shop can do this.')
  next()
}
