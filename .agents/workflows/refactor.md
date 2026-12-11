# Refactor

Find callers before moving behavior. Preserve public routes, response shapes and database contracts. Run the affected workspace type check and confirm a representative caller still works.

Apply the [feature module rules](../rules/api/modules.md) before splitting or moving handlers. Check every route that delegates to the moved behavior, including aliases.
