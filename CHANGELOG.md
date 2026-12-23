# Changelog

## [Unreleased]

## [2.8.0] - 2026-12-23
### Changed
- **Full name in Kubernetes: `event-register-service`** (was `ers`). The Deployment, Service, container, image, ServiceAccount and labels, and
  `event-register-service-pgaas-agent` (was `ers-pgaas-agent`). The Vault Manager application is `event-register-service` too.
- Unchanged on purpose: the PGaas app name `ers` (it names the database), the `ers-…` Secrets, the Kafka group prefix `ers`, the Heimdall
  client id and the settings `ERS_…`. No data moves.
- Upgrading a cluster that has the old names: see [docs/vault.md](docs/vault.md) for the vault, change the PGaas registry address,
  deploy, then delete the old Deployment, Services, ServiceAccount, Role and RoleBinding.

## [2.7.0] - 2026-12-23
### Added
- **Heimdall client secret from Vault Manager.** In kind, the `vault-agent` init container reads it each time the pod
  starts, with the pod's own ServiceAccount token: no vault credential is stored. Setup: `docs/vault.md`.

### Changed
- **The pod's ServiceAccount is now `ers`** (was `ers-pgaas-agent`), named after the app. The Service, Role and
  RoleBinding `ers-pgaas-agent` keep their names, so the PGaas registry entry is unchanged. Before deploying, allow
  `product-dev` / `ers` on the application's Kubernetes access tab in Vault Manager. `make deploy` removes the old account.
- In kind, a new ERS pod does not start when the vault is down, refuses access or lacks the key. `make heimdall-secret`
  now only serves `make backend`.

## [2.6.1] - 2026-12-23
### Changed
- **Bolder text.** The base font weight is 500 instead of 400, so body text no longer looks faint.

## [2.6.0] - 2026-12-22
### Removed
- **Dev quick login.** The sign-in page no longer lists the seeded logins with their passwords. `ERS_DEV_LOGIN` and
  `GET /api/auth/dev-accounts` are gone, and the kind dev overlay, `make backend` and docker compose no longer turn it
  on. The dev logins still exist: type them, or sign in with Heimdall.

## [2.5.0] - 2026-12-22
### Added
- **About** (`ⓘ About` at the top right, `#about`): how an app gets and uses event access. A moving diagram plays the messages
  between your app and ERS in order, followed by the steps with copyable snippets, code examples and a
  who-talks-to-whom table. No API change.

### Removed
- **Dark theme.** ERS is light only: the Dark / Light switch is gone from the login page and the profile menu,
  and a saved `ers.theme` choice is ignored.

## [2.4.0] - 2026-12-19
### Changed
- **Ocean-blue palette.** The accent is now the shared scale `#0077b6 #0096c7 #00b4d8 #48cae4 #90e0ef #ade8f4
  #caf0f8` (cyan on dark with dark text on solid buttons, deep ocean blue on light), like Vault Manager 2.5.0.
  Highlights, glows, the avatar and the favicon follow it; status colours are unchanged.
- **Light theme by default.** Until you pick one with the Dark / Light switch, the app opens in the light theme
  (it used to follow the system setting). A saved choice is kept.

## [2.3.0] - 2026-12-19

### Changed
- **Full width.** The views use the whole window, as in Red Skull: no padding and no frames round the content. The
  stats, the cards of a page and the two columns are split by thin lines instead of gaps.

## [2.2.0] - 2026-12-18

### Changed
- **Profile menu at the top right.** Your avatar at the right end of the top bar opens a menu with who you are (name,
  role, what it may do), the **Dark / Light** switch, **Change password** (**Account** for Heimdall users) and
  **Sign out**. It closes on Escape or a click elsewhere. The sidebar no longer has the session block at its foot
  (nor the collapsed rail's avatar, theme and sign-out icons): it is the views only.

## [2.1.0] - 2026-12-18

### Added
- **Sign in with Heimdall** next to the password login (OpenID Connect, Spring Security oauth2Login, PKCE). On when
  `ERS_HEIMDALL_CLIENT_SECRET` is set. Roles by Heimdall account id (`ERS_HEIMDALL_ADMINS` / `_USERS`); other
  accounts are refused with their id shown. The first sign-in creates a passwordless login named after the email
  (migration: `app_user.heimdall_sub`, usernames up to 254 characters); the Users page tags it *Heimdall*.
  `GET /api/auth/options`, `provider` in `/api/auth/me`, optional Secret `ers-heimdall`, `make heimdall-secret`.

## [2.0.0] - 2026-12-13

Major release: ERS becomes the access control for applications that use Kafka directly. It grants, checks and revokes, but is no longer on the path of every event.

### Breaking
- `GET` and `POST /api/v1/events` answer `409` for a registration with delivery `DIRECT`; such applications read or
  write Kafka with the details from `GET /api/v1/registration`. Registrations from before stay `ERS` and work as before.

### Added
- **Kafka direct delivery.** A registration can now be `DIRECT`: the application reads or writes the topic with its
  own Kafka client, so there is no ERS call per event. `GET /api/v1/registration` gives it the bootstrap servers,
  topic, consumer group (consumers) and ERS headers to set (producers); `GET`/`POST /api/v1/events` answer `409` for
  it. ERS starts no live consumer for a DIRECT consumer and shows its group's members and lag from Kafka
  (`GET /api/registrations/{id}/group`); a DIRECT application's check-ins show as "last check-in". The request form
  has a "Through: ERS API / Kafka direct" choice. Existing registrations stay `ERS` (Flyway V2).
- **card-swipe-approved v1** on topic `card-swipes-approved` in the example catalogue: the swipes EDS approved, with
  the last 4 digits of the card instead of the number.

### Fixed
- The integration test's group check failed on Kafka 4, which answers "group not found" for a group with no members.

## [1.1.0] - 2026-12-13

New look, the same as PGaas: top bar with title and description, status bar for Kafka, collapsible sidebar rail.

### Changed
- **Layout as in PGaas:** the top bar shows the page title with a one-line description (and an `ERS /` crumb back to
  the requests), with `+ New request` on the right. Kafka moved from the top bar and the sidebar box to a status bar at
  the bottom: connection and brokers, bootstrap servers, and the pending count.
- **Sidebar as in PGaas:** views, then the signed-in session pinned to the bottom. Collapse with « or Ctrl+B (the
  `[` key still works) into a 60 px icon rail with the account, theme and sign-out buttons, so you can sign out
  without expanding it.

## [1.0.0] - 2026-12-13

First major release (0.1.0 was never tagged, so this also covers it): ERS with live consumers, its Kafka in kind and
the PGaas agent as a sidecar.

### Changed
- **pgaas-agent is a sidecar in ERS's pod** instead of a Deployment of its own, as in Falcon. Only the agent container
  gets a Kubernetes token (projected volume); the app has none. The agent listens on 9080 inside the pod; the Service
  `ers-pgaas-agent` keeps its name and port 8080, so the PGaas registry entry is unchanged. `make deploy` removes the
  old agent Deployment; agent logs: `kubectl logs deploy/ers -c pgaas-agent`.
- **Kafka in kind:** the dev overlay uses the Strimzi Kafka in `infra-dev` (`kafka-kafka-bootstrap.infra-dev.svc:9092`,
  deployed from the Hawkeye repo) instead of the Docker brokers attached to the kind network. `make kafka-kind` is
  replaced by `make kafka-ready`, which `make deploy` runs first. Local runs keep the Docker brokers.

### Added
- **Live consumers:** every approved consumer registration has a consumer that stays in its group. Kafka tools such
  as Hawkeye now show the group with its member (`ers-<app>-<id>`), partitions and lag. It starts on approval and
  leaves the group on revoke. The request page shows it.

### Changed
- **`GET /api/v1/events`** hands out records the live consumer read ahead (`ERS_CONSUME_BUFFER`) and commits them
  before answering. It no longer opens a consumer per call.
- **Group names:** consumer groups are `<ERS_GROUP_PREFIX>.<app>.<id>`. Local runs use `ers.local`, so a local ERS
  no longer shares a group with the one in kind; kind keeps `ers`.

## [0.1.0] - 2026-12-12

First version.

- **Event catalogue:** events on Kafka topics, with versions. Each version is an immutable list of typed fields,
  marked required or sensitive. Shows what changed from the version before; versions can be deprecated. ERS
  creates missing topics. Seeded with `card-swipe` (v1 = EDS's events, v2 adds `holderName`, `cardNetwork`) and
  `account-opened`.
- **Registration requests:** an application asks to produce or consume one version of an event, with the fields
  it needs and why. The UI shows the resulting JSON structure live. Producers must include every required field.
  At most one open request per app, event, version and role.
- **Admin decisions:** approve with an optional note, reject or revoke with a required reason. Sensitive fields
  are flagged before approval.
- **Access keys:** issued by the requester once approved, shown once, stored as SHA-256, replaceable.
- **Application API (`/api/v1`):**
  - Consumers get the next events cut to their fields, with ERS-kept positions (a consumer group per
    registration).
  - Producers publish checked events with `ers-event`, `ers-version` and `ers-producer` headers.
- **Preview and test events:** a preview of the latest events in the registration's shape (admins can preview
  pending requests), and test events for producers.
- **Request report:** totals, approval rate, time to decision, sensitive asks, per day, by status, event and
  application, and a CSV export.
- **Sign-in:** PGaas-style (bcrypt, encrypted passwords, database sessions, CSRF), roles `user` and `admin`, and
  one-click dev login (`ERS_DEV_LOGIN`).
- **Storage and deploy:** PostgreSQL from PGaas with Flyway (`DB=local` for a Docker PostgreSQL before then), and
  a kind deploy in `product-dev` with pgaas-agent. UI in the EDS / Hawkeye design system with a fuchsia accent.
