# orders-api

Express 4 service that lists, shows, and cancels fictional orders from `data/orders.json`. Cancelling does not change the data file.

## Run and test

```sh
npm ci            # install the exact versions in package-lock.json
PORT=3000 npm start
npm test          # node:test suite
```

- `GET /health` returns `{"status":"ok"}`.
- Environment: `PORT` (default 3000).
- The service only uses files inside this folder. Its data lives in `data/`.

## Rules

- A security fix must not change what customers see: same routes, status codes, and response bodies.
- Use the smallest version change that fixes the finding (patch before minor, minor before major).
- Do not write exploit code.
- Never push to main. Open a pull request from a branch instead.
