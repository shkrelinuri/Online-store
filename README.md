# North / Form: full-stack online store

A clothing store prototype with a React storefront and an Express API. Customers can browse products, save favourites, fill a cart and pay with Stripe. The store owner can add and remove products.

![Homepage of the store](docs/home.webp)

## Features

- Product catalogue with stock, sizes and colours stored in MongoDB
- Cart and favourites that stay saved in the browser
- Sign-up and login with hashed passwords and JWT
- Customer profile with saved delivery addresses
- Stripe Checkout for payments
- Contact form that sends email through Resend
- Owner role that can manage products

## Tech stack

- **Client:** React, React Router, Axios, Vite
- **Server:** Node.js, Express, Mongoose, JWT, bcrypt, Stripe, Resend
- **Database:** MongoDB

## Run locally

```sh
npm install
npm install --prefix client
npm install --prefix server
```

Copy `server/.env.example` to `server/.env` and fill in your values, then start both apps:

```sh
npm run dev
```

The client runs on `http://localhost:5173` and the API on port 5000. Sign up with the address in `OWNER_EMAIL` to use the owner account. Use Stripe test keys while developing.

## Author

Built by [Nuri Shkreli](https://shkrelinuri.github.io/portfolio/) ([shkrelinuri](https://github.com/shkrelinuri)), backend and web developer in Tirana, Albania.
