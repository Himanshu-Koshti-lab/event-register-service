# ERS · Event Register Service

Applications ask ERS for access to Kafka events, and an admin decides. Each request says:

- **which event and version** (`card-swipe` v2),
- **produce or consume**,
- **which fields** the application needs (for example only `cardNumber` and `holderName`),
- **why** it needs them.

Once an admin approves, the requester issues an **access key**. With that key the application:

- **consumes** through ERS and gets each event cut down to exactly the fields it registered for, or
- **produces** through ERS, and every event is checked against its registration and stamped with the event version.

**Watch the video** (70 seconds, with sound):

https://github.com/user-attachments/assets/fac88042-9d21-4823-8573-7f1e76433e9d

![Requests](docs/screenshots/requests.png)

| New request | Admin decision |
|---|---|
| ![New request](docs/screenshots/new-request.png) | ![Approve](docs/screenshots/approve.png) |
| **Preview, as the application gets it** | **Request report** |
| ![Preview](docs/screenshots/preview.png) | ![Report](docs/screenshots/report.png) |

**ⓘ About** (top right, or `#about`) shows how an app gets and uses event access: a moving diagram of who talks to whom, the steps with copyable snippets, code examples and how each call is secured.

| The About page | Who talks to whom, in order |
|---|---|
| ![About: what ERS is and how to connect your app](docs/screenshots/about.png) | ![The moving diagram of the messages between your app and ERS](docs/screenshots/about-flow.gif) |

See all 12 screenshots on one page: [docs/screenshots.md](docs/screenshots.md).

## Run it

```bash
make kafka                 # the shared 3-broker Kafka from ../hawkeye (localhost:19092)
make backend DB=local      # API on :8098, PostgreSQL in Docker (before ERS has its PGaas database)
make frontend              # UI on http://localhost:5176
```

Sign in as `admin` / `admin-dev-password` (approves, edits the catalogue) or `user` / `user-dev-password` (raises requests).
Once PGaas has given ERS its database, drop `DB=local`. To run ERS in kind (`product-dev`), use `make deploy`.

## Docs

| | |
|---|---|
| [docs/concepts.md](docs/concepts.md) | Events, versions, fields, registrations, keys: how they fit |
| [docs/api.md](docs/api.md) | The application API (`/api/v1`) and the UI API |
| [docs/vault.md](docs/vault.md) | The Heimdall client secret from Vault Manager, with no stored credential |
| [docs/configuration.md](docs/configuration.md) | Every setting and environment variable |
| [docs/security.md](docs/security.md) | Sign-in, roles, keys, what is stored |
| [docs/development.md](docs/development.md) | Local runs, tests, kind, PGaas, releasing |
