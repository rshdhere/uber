import styles from "./page.module.css";

const authOperations = [
  [
    "POST /api/auth/sign-up/email",
    "Send name, email and password. A 200 returns the user and requests email verification. Check the input on 400 or 422.",
  ],
  [
    "GET /api/auth/verify-email",
    "Follow the link from the email. Its token query parameter is required. A 200 returns the verification result, or a 302 redirects to the callbackURL. An invalid or expired token can return 401.",
  ],
  [
    "POST /api/auth/send-verification-email",
    "Send email and an optional callbackURL to request another link. A 200 acknowledges the request. Invalid input returns 400.",
  ],
  [
    "POST /api/auth/sign-in/email",
    "Send email and password. A 200 returns the user and sets the session cookie. Invalid input returns 400, incorrect credentials return 401, and an unverified email or rejected origin can return 403.",
  ],
  [
    "POST /api/auth/sign-in/social",
    "Send provider (google or github) and an optional callbackURL. On 200, navigate the browser to the returned authorization URL. An unavailable provider can return 404.",
  ],
  [
    "GET /api/auth/callback/{id}",
    "The provider redirects the originating browser here with its state and code or error. Keep the browser cookies throughout the flow. A 302 redirects to the application with a session cookie on success or to the error page on failure.",
  ],
  [
    "GET /api/auth/get-session",
    "Send the browser session cookie. A 200 returns the session and user, or null when signed out.",
  ],
  [
    "POST /api/auth/sign-out",
    "Send the session cookie to end the session. A 200 returns a success flag and clears the cookie.",
  ],
];

export default function Home() {
  return (
    <main className={styles.page}>
      <h1>Launchbase API reference</h1>
      <p>
        The local development gateway is <code>http://localhost:3000</code>. Use
        the paths below relative to that origin.
      </p>
      <section>
        <h2>V1 · Browser authentication</h2>
        <p>
          Send POST bodies as JSON with{" "}
          <code>Content-Type: application/json</code>. Registration and sign-in
          start without a session. The browser manages the session cookie on
          same-origin requests. Any auth operation can return 503 when
          development authentication is unconfigured.
        </p>
        <dl>
          {authOperations.map(([operation, description]) => (
            <div key={operation}>
              <dt>
                <code>{operation}</code>
              </dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
        <p>
          The Express aliases <code>POST /signup</code> and{" "}
          <code>POST /login</code> accept the same requests as email sign-up and
          sign-in. Through the gateway, use <code>/dev-api/signup</code> and{" "}
          <code>/dev-api/login</code> for these aliases.
        </p>
        <a href="http://localhost:3000/swagger/">
          Open the local v1 Swagger reference
        </a>
      </section>
      <section>
        <h2>V2 · System endpoints</h2>
        <p>
          These GET requests require no credentials. The v2 rate limiter can
          return 429.
        </p>
        <dl>
          <div>
            <dt>
              <code>GET /api/v2/status</code>
            </dt>
            <dd>
              Returns JSON with status, timestamp, environment and dependency
              checks. PostgreSQL health determines the HTTP status (200 when
              healthy, 503 when unavailable). When Redis is configured, inspect
              checks.redis.status separately. A failed Redis check can accompany
              HTTP 200.
            </dd>
          </div>
          <div>
            <dt>
              <code>GET /api/v2/docs</code>
            </dt>
            <dd>
              Returns the HTML API reference (200). A server error reading its
              template returns 500.
            </dd>
          </div>
          <div>
            <dt>
              <code>GET /api/v2/static/openapi.json</code>
            </dt>
            <dd>
              Returns the OpenAPI document used by the reference (200). Missing
              static assets return 404.
            </dd>
          </div>
        </dl>
        <pre>
          <code>curl -i http://localhost:3000/api/v2/status</code>
        </pre>
        <a href="http://localhost:3000/api/v2/docs">
          Open the local v2 API reference
        </a>
      </section>
    </main>
  );
}
