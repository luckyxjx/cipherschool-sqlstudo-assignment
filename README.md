# CipherSQLStudio

Small SQL practice app built with React and Express.

It loads assignments from MongoDB, runs student SQL against Postgres, and stores simple progress data per session. The hint endpoint is optional and only works if an OpenAI-compatible key is configured.

## Stack

- React + Vite
- Express
- PostgreSQL
- MongoDB

## Local setup

1. Install dependencies.

```bash
npm install
```

2. Copy the example env files.

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

3. Start the databases.

```bash
docker compose up -d
```

4. Seed the assignment data.

```bash
npm run seed --workspace server
```

5. Start the client and server.

```bash
npm run dev:server
npm run dev:client
```

## Notes

- Frontend env values are in [client/.env.example](/Users/lucky./VISUAL_PROJECTS/chiperschool/client/.env.example).
- Backend env values are in [server/.env.example](/Users/lucky./VISUAL_PROJECTS/chiperschool/server/.env.example).
- Query execution is read-only and limited to one statement.
- If there is no `x-user-id` header, the server creates a session id and reuses it through local storage.

## Request flow

1. `GET /api/assignments` returns the list page data.
2. `GET /api/assignments/:id` returns the selected assignment and saved progress.
3. `POST /api/assignments/:id/execute` validates and runs SQL in the assignment schema.
4. `POST /api/assignments/:id/hint` asks the hint service for a short hint.
