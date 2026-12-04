# Kalendarius

Kalendarius is a simple web-based appointments and organizer application.

## Kalendarius uses Vue --- here are the Vue setup tips
### Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

### Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd) 
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

### Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

### Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

### Project Setup

```sh
bun install
```

### Compile and Hot-Reload for Development

```sh
bun dev
```

### Type-Check, Compile and Minify for Production

```sh
bun run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
bun lint
```

## Kalendarius Backup Setup

### Prerequisites

- [Bun](https://bun.sh/) installed.
- A MongoDB server reachable from this machine, with permission to read and write the configured database.
- SMTP connection details and a sender email address for registration messages.

### Configure the service

From the repository root, copy the service environment template:

```sh
cd Kalendarius-Service
cp .env.example .env
```

Edit `.env` and set these values:

| Variable | Description |
| --- | --- |
| `PORT` | Port for the API, for example `3000`. |
| `DB_URI` | MongoDB connection URI. For a local unauthenticated MongoDB instance, this may be `mongodb://127.0.0.1:27017`. |
| `DB_NAME` | Database name, for example `kalendarius`. |
| `MAIL_HOST` | SMTP server hostname. |
| `MAIL_PORT` | SMTP server port. |
| `MAIL_USER` | SMTP username. |
| `MAIL_PW` | SMTP password. |
| `APP_MAIL` | Sender email address used for registration messages. |
| `FRONTEND_URL` | Frontend origin used in registration links; for local development, use `http://localhost:5173`. |
| `JWT_SECRET` | Secret used to sign login tokens. Generate a strong value with `openssl rand -hex 32`. |

Keep `.env` private; it is ignored by Git. Do not commit credentials or the generated JWT secret.

### Install dependencies and start

Run these commands from `Kalendarius-Service` so the service can load `texts.json`:

```sh
bun install
bun run Server.ts
```

The service checks the required environment variables and MongoDB connection during startup. If MongoDB cannot be reached, fix `DB_URI` or start the database before retrying.

