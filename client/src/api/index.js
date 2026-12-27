/** The demo runs the shop inside the browser. The real one talks to the server. Both have the same functions. */
export const DEMO = import.meta.env.VITE_DEMO === 'true'

const { api } = DEMO ? await import('./demo.js') : await import('./http.js')
export { api }
