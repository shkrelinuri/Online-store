# Bregu, an online store

A clothing shop for women and men: 26 products with stock for each colour and size, filters, a lookbook, checkout, order tracking, and an owner side to run it all. The name is Albanian for the coast.

**[Open the live demo](https://shkrelinuri.github.io/store/)**. You can order with a pretend payment and try the owner side. No sign-up needed.

[![Tests](https://github.com/shkrelinuri/Online-store/actions/workflows/test.yml/badge.svg)](https://github.com/shkrelinuri/Online-store/actions/workflows/test.yml)

![First page](docs/home.webp)

![Owner side with orders](docs/owner.webp)

## What it does

**For customers**
- Filter by person, category, colour family, size, price and sale. The filters are in the address, so a list can be shared.
- Search with results while typing, quick view, saved pieces and recently viewed pieces.
- A page for each piece with close-ups, a size guide, how it fits and when it arrives. People can save their usual sizes and get them picked.
- A lookbook where every piece in the photo can be tapped.
- Discount codes, gift wrap with a note, and standard or express delivery.
- Order with or without an account, pay on Stripe's own page, and follow the order from paid to delivered.

**For the owner**
- See sales, what has to be sent and which sizes are gone.
- Move orders forward, or cancel them with a refund.
- Add and edit products with a live preview: photo, colours, sizes, price, sale price and stock. A piece without a photo gets a drawing in its own colour.

## How it is built

| Part | Built with |
| --- | --- |
| `client/` | React, React Router, Vite |
| `server/` | Node.js, Express, Mongoose, Stripe, Resend |
| `shared/` | The rules of the shop: prices, stock and orders. No dependencies |

The rules in `shared/shop.js` don't know where the data is. The server runs them on MongoDB, and the live demo runs the same file on the browser's storage. So the demo behaves like the real shop, without a server.

### Problems worth a look

- **Two people buy the last blazer at the same time.** Stock is only taken if there is enough, in one database command. If one piece of an order is missing, the others go back. See `placeOrder` in `shared/shop.js` and `take` in `server/src/mongo-store.js`.
- **Someone leaves the payment page.** An unpaid order holds its pieces for 30 minutes, then gives them back once. A payment that still arrives after that is refunded.
- **Stripe sends the same message twice.** An order only becomes paid from "waiting for payment", so the second message changes nothing.
- **The owner edits stock while people buy.** The change is applied as a difference from what the owner saw, so sales in between are not lost.
- **The browser is never trusted.** It sends only product, colour, size and quantity. Prices, discounts and delivery costs are worked out on the server.

### Accounts

Passwords are hashed with bcrypt. The session is a signed cookie that scripts on the page can't read, and changing the password signs out other devices. Sign-in, sign-up and checkout have a limit on tries. The owner role can't be set through any request, only with a script on the server.

## Run it

You need Node.js 22 and MongoDB.

```sh
npm install
cp server/.env.example server/.env   # add MONGO_URI and JWT_SECRET
npm run dev
```

Open http://localhost:5173. The first start adds 26 products. To become the owner, sign up in the shop and then run:

```sh
npm run make-owner -w server -- you@example.com
```

**Payments:** add your Stripe test key, then run `stripe listen --forward-to localhost:5000/api/stripe` and put the secret it prints in `STRIPE_WEBHOOK_SECRET`. Without Stripe everything works except checkout.

**Only the demo, without a database:** `npm run dev:demo`

**In production:** `npm run build`, then `NODE_ENV=production npm start`. The server also hands out the built pages.

## Tests

```sh
npm test                                                          # the rules
MONGO_TEST_URI=mongodb://127.0.0.1:27017/online-store-test npm test  # and the server with a real database
```

## What is missing

- Sign-in with Google, Apple, Facebook, a code, a phone or a passkey. The sign-in page shows how it will look, but only email and password work, and in the live demo none of them do.
- Reviews and "tell me when it is back" stay in the visitor's browser for now.
- Order emails. Stripe can send a receipt, but the shop itself only sends messages from the contact page.
- Photo upload. The owner pastes a link to a photo, and there is one photo for all colours of a piece.
- Tax. Prices are the same everywhere.

## Author

Built by [Nuri Shkreli](https://shkrelinuri.github.io/portfolio/) ([shkrelinuri](https://github.com/shkrelinuri)), backend and web developer in Tirana, Albania. The shop is made up, and nothing is for sale. The photos are free ones from [Unsplash](https://unsplash.com).
