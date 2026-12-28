# SM Residence BD frontend

The public route `/` serves a static Bengali launch notice. Its fonts and original architectural illustration ship with the application.

## Local development

From `frontend/`, use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run lint`, `npm run typecheck`, `npm run format:check`, and `npm run build` before release. After building, run `npm test` to start a temporary production server and check the public route.

## Architecture

The App Router in `src/app` owns document metadata, language, design tokens and page composition. Launch-specific server components live in `src/features/launch/components`. Artwork lives in `public/images`. The homepage needs no backend connection or environment secrets.

## Docker

From this directory run `docker compose up --build -d`. The multi-stage image serves Next.js standalone output as a non-root user on port 3000. To change the local published port, copy `.env.example` to `.env` and edit `FRONTEND_PORT`.

## Dokploy

Create an Application connected to this frontend repository. Select the Dockerfile build type, set Docker File to `Dockerfile` and Docker Context Path to `.`. Deploy and add your domain with container port `3000` and HTTPS enabled. Point the domain's DNS record at the server. [Dokploy build settings](https://docs.dokploy.com/docs/core/applications/build-type)

Commit both `package.json` and `package-lock.json` when changing dependencies. The Docker build uses `npm ci` with development and optional dependencies for TypeScript, Tailwind and platform-specific binaries.
