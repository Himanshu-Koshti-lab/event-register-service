import type { AboutContent } from './About'

export const ABOUT: AboutContent = {
  app: 'ERS',
  tagline: 'Event Register Service',
  intro:
    'Applications ask ERS for access to Kafka events, and an admin decides. A request names the event and version, produce or consume, the fields the app needs and why. Once approved, your app gets an access key: consumers receive each event cut down to exactly their fields, and producers have every event checked against their registration.',
  diagramTitle: 'How your app gets and uses event access',
  nodes: [
    { id: 'admin', col: 1, row: 0, title: 'ERS admin', sub: 'approves or rejects', tone: 'warn' },
    { id: 'you', col: 0, row: 1, title: 'You', sub: 'requester, in ERS', tone: 'violet' },
    { id: 'ers', col: 1, row: 1, title: 'ERS', sub: 'event register', tone: 'accent' },
    { id: 'kafka', col: 2, row: 1, title: 'Kafka', sub: 'the event’s topic', tone: 'sky' },
    { id: 'app', col: 1, row: 2, title: 'Your app', sub: 'with its access key', tone: 'ok' },
  ],
  steps: [
    { from: 'you', to: 'ers', lane: -1, label: 'requests access', detail: 'event v, role, fields, why' },
    { from: 'admin', to: 'ers', label: 'approves', detail: 'sensitive fields flagged' },
    { from: 'ers', to: 'you', lane: 1, label: 'issues the key, once', detail: 'ERS keeps only SHA-256' },
    { from: 'app', to: 'ers', lane: -1, label: 'GET / POST /api/v1/events', detail: 'Authorization: Bearer ers_…' },
    { from: 'ers', to: 'kafka', label: 'reads in your group / writes', detail: 'checked, ers-* headers' },
    { from: 'ers', to: 'app', lane: 1, label: 'only your fields', detail: 'same nesting, null if absent' },
  ],
  stepsTitle: 'Connect your app in four steps',
  cards: [
    {
      title: 'Request access',
      body: 'New request: your application (`fraud-service`), the event and version (`card-swipe` v2), Produce or Consume, the fields, and the purpose. The UI shows the JSON your app will see while you pick.',
      note: 'Producers must include every required field. One open registration per app, event, version and role.',
    },
    {
      title: 'Get it approved',
      body: 'An admin sees the request, with a warning for sensitive fields and a Preview of real events in your shape, and approves or rejects it with a reason.',
    },
    {
      title: 'Issue the access key',
      body: 'Only the requester can issue it, once approved. ERS shows the key once; issuing again replaces it and the old one stops working. Keep it in a Secret.',
      code: 'kubectl create secret generic fraud-service-ers --from-literal=ERS_KEY="ers_…"',
    },
    {
      title: 'Consume or produce',
      body: 'Call `/api/v1` with the key. A missing, replaced or revoked key gets `401`; a consumer key used to publish gets `403`.',
      note: 'For volume choose Kafka direct: your app reads or writes Kafka itself and checks `GET /api/v1/registration` every minute.',
    },
  ],
  codeTitle: 'Use it from your code',
  stacks: [
    {
      name: 'Consume',
      hint: 'The next events after your last call, already committed for you:',
      code: 'curl -s -H "Authorization: Bearer $ERS_KEY" \\\n  "http://localhost:8098/api/v1/events?max=50&waitMs=1000"\n# {"event":"card-swipe","version":2,"count":1,"records":[\n#   {"partition":2,"offset":4707,"producer":"pos-gateway",\n#    "data":{"cardNumber":"4111…","holderName":"Asha Verma"}}]}',
    },
    {
      name: 'Produce',
      hint: 'One event per call; `X-Event-Key` sets the Kafka key. A field outside the registration, a missing required field or a wrong type gets `400` with every problem.',
      code: 'curl -X POST -H "Authorization: Bearer $ERS_KEY" -H "Content-Type: application/json" \\\n  -d \'{"eventId":"e-1","cardNumber":"4111111111111111","amount":99.5,"currency":"INR","merchant":"Cafe Mocha"}\' \\\n  http://localhost:8098/api/v1/events',
    },
    {
      name: 'Kafka direct',
      hint: 'Ask what the key allows, at start-up and every minute; stop on `401`.',
      code: 'curl -s -H "Authorization: Bearer $ERS_KEY" http://localhost:8098/api/v1/registration\n# {"direction":"CONSUMER","delivery":"DIRECT","status":"APPROVED","topic":"card-swipes-approved",\n#  "bootstrapServers":"…","consumerGroup":"ers.fraud-service.12","fields":[…]}',
    },
  ],
  talks: [
    ['You → ERS', 'registration request; issue the key', 'once per app, event, version and role', 'sign-in; you see only your own requests'],
    ['Admin → ERS', 'approve, reject, revoke', 'per request', 'admin role; sensitive fields flagged'],
    ['Your app → ERS', '`GET /api/v1/events` or `POST /api/v1/events`', 'continuously (or every minute for Kafka direct)', '`Authorization: Bearer ers_…`; ERS stores only its SHA-256'],
    ['ERS → Kafka', 'a live consumer in your group; checked writes with `ers-event`, `ers-version`, `ers-producer`', 'from approval until revocation', 'group `<prefix>.<app>.<id>`; commits exactly what it handed out'],
  ],
  foot: 'Versions never change: a new field is the next version, so registrations on the old one keep working. Concepts: `docs/concepts.md` · API: `docs/api.md`.',
}
