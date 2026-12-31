/** Everything the server needs from its environment, read once. */
export function readConfig(env = process.env) {
  const secret = env.JWT_SECRET ?? ''
  if (secret.length < 32) throw new Error('Set JWT_SECRET to at least 32 random characters.')
  if (!env.MONGO_URI) throw new Error('Set MONGO_URI to your MongoDB address.')
  return {
    port: Number(env.PORT) || 5000,
    mongoUri: env.MONGO_URI,
    secret,
    siteUrl: (env.SITE_URL || 'http://localhost:5173').replace(/\/$/, ''),
    secureCookies: env.NODE_ENV === 'production',
    /** How many proxies stand in front of the server, so visitors are told apart. */
    proxies: Number(env.TRUST_PROXY) || 0,
    stripeKey: env.STRIPE_SECRET_KEY || '',
    stripeWebhookSecret: env.STRIPE_WEBHOOK_SECRET || '',
    resendKey: env.RESEND_API_KEY || '',
    mailFrom: env.MAIL_FROM || 'Online Store <onboarding@resend.dev>',
    mailTo: env.MAIL_TO || '',
  }
}
