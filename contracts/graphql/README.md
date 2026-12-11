# GraphQL schemas

Place shared schema definitions in `.graphql` files grouped by feature. Keep resolvers and authorization in the API implementation. For example, a web dashboard and mobile summary might request different fields from the same account query.

Add pagination to growing collections, batch related lookups, and bound query cost. Validate existing client operations when changing the schema. Introduce a replacement field and deprecate the old field before removing it after consumers migrate.
