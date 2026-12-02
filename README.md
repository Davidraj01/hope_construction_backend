# Hope Construction API

Small Node.js 20+ API with no third-party dependencies.

## Run

```sh
npm start
```

Set `PORT`, `ALLOWED_ORIGIN`, `NODE_ENV`, and optionally `DATA_FILE` in the environment. The default API origin is `http://localhost:4000` and the frontend reads `VITE_API_URL` (for example `http://localhost:4000`). Set `ALLOWED_ORIGIN` to the exact deployed website origin in production.

## Routes

- `GET /api/health` — readiness check.
- `GET /api/chat/questions` — guided chatbot question templates and page destinations.
- `POST /api/enquiries` — validates and stores an enquiry as one JSON record per line. Required: name, email, phone, message. Optional: subject, service.

Enquiry records are private local data. The API intentionally exposes no endpoint for reading them. Back up and protect the data directory; configure durable storage for a hosted deployment.
