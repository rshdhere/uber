# Runtime configuration

Scope: `apps/api/v1/src/config/`

Read and validate environment values at the configuration boundary. Keep database settings independently loadable so Drizzle commands can run without email credentials. Document new runtime keys in `.env.example` and pass them through the relevant workspace tasks. Test missing, invalid and default values without logging secrets.
