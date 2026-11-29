# ServiceDesk

An interactive IT support portfolio demo built with React, TypeScript, Vite, and CSS Modules. The workspace opens on a sample VPN ticket. You can search the queue, assign and resolve tickets, add comments, and create your own ticket. Changes persist in this browser. **Reset demo** restores the sample data.

## Run locally

Requires Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

`npm run lint` runs Oxlint. `npm run build` checks types and produces the static site in `dist/`.

## Data layer

`src/tickets/model.ts` defines an asynchronous ticket repository contract. `src/tickets/repository.ts` implements it with browser storage, and `src/tickets/useTickets.ts` connects it to the interface. A future NestJS API can implement list, create, update, and comment endpoints behind a fetch-based repository. Reset stays a demo-only operation or can be removed when connecting real data.
