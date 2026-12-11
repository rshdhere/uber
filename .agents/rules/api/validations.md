# Boundary validation

Scope: `apps/api/v1/src/validations/`

Define Zod schemas for untrusted input and runtime settings. Parse at the boundary before passing values to a service. Apply defaults only where omission has a defined meaning. Test missing and malformed input, and surface actionable errors without echoing sensitive values.
