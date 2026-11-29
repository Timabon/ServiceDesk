# ServiceDesk

An IT support workspace built with React, TypeScript, Vite, and CSS Modules. Search the queue, create tickets, select or type an assignee, update ticket status, and add comments. Changes are stored in the current browser.

## Run locally

Requires Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

`npm run lint` runs Oxlint. `npm run build` checks types and produces the static site in `dist/`.

## Data layer

`src/tickets/model.ts` defines an asynchronous ticket repository contract. `src/tickets/repository.ts` implements it with browser storage, and `src/tickets/useTickets.ts` connects it to the interface. A future NestJS API can implement list, create, update, and comment endpoints behind a fetch-based repository.
