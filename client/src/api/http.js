async function call(method, path, body) {
  let response
  try {
    response = await fetch(`/api${path}`, { method, headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
  } catch {
    throw new Error('The shop can\'t be reached. Check your connection and try again.')
  }
  const answer = await response.json().catch(() => null)
  if (!response.ok) throw Object.assign(new Error(answer?.message ?? 'Something went wrong. Try again in a minute.'), { status: response.status, fields: answer?.fields })
  return answer
}
const user = async (work) => (await work)?.user ?? null

export const api = {
  me: () => user(call('GET', '/account')),
  signUp: (input) => user(call('POST', '/account/signup', input)),
  signIn: (input) => user(call('POST', '/account/login', input)),
  signOut: () => call('POST', '/account/logout'),
  saveProfile: (input) => user(call('PATCH', '/account', input)),
  changePassword: (input) => call('PUT', '/account/password', input),
  addAddress: (input) => user(call('POST', '/account/addresses', input)),
  removeAddress: (id) => user(call('DELETE', `/account/addresses/${id}`)),
  deleteAccount: (input) => call('DELETE', '/account', input),

  products: () => call('GET', '/products'),
  addProduct: (input) => call('POST', '/products', input),
  changeProduct: (slug, input) => call('PATCH', `/products/${slug}`, input),

  /** Gives the address of the payment page. */
  placeOrder: (input) => call('POST', '/orders', input),
  order: (number, key = '') => call('GET', `/orders/${encodeURIComponent(number)}?key=${encodeURIComponent(key)}`),
  orders: () => call('GET', '/orders'),
  allOrders: () => call('GET', '/orders/all'),
  setStatus: (number, status) => call('PATCH', `/orders/${encodeURIComponent(number)}`, { status }),

  contact: (input) => call('POST', '/contact', input),
}
