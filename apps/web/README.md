# Web authentication

Run the [Express API](../api/README.md) and start the frontend with `pnpm --filter @repo/web dev`. Open `http://localhost:3000/signup` to register or `/login` to sign in. Follow the verification link sent by email to start a session. The account page at `/` offers sign-out.

The browser calls `/api/auth/*` on its own origin. The web app proxies these requests to Express using `API_ORIGIN` (default `http://localhost:4000`). Set this value before building the frontend when the API is deployed separately.
